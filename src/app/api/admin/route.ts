import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { getSessionUser, hashPassword } from '@/lib/auth';
import {
  adminDeleteParticipant,
  adminResetParticipantPassword,
  adminUpdateParticipant,
  createUser,
  findUserByEmail,
  getOrCreateSettings,
  listParticipantUsers,
  lockAndSaveAssignments,
  setRegistrationOpenState,
  unlockAndResetDraw,
  updateEventSettings,
  type UserRecord
} from '@/lib/models';
import { verifySameOrigin } from '@/lib/security';
import {
  adminCreateParticipantSchema,
  adminUpdateParticipantSchema,
  eventSettingsSchema,
  sanitizeInput
} from '@/lib/validation';

export const dynamic = 'force-dynamic';

function cryptoShuffle<T>(arr: readonly T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildOptimalCrossCityCycle(
  users: readonly UserRecord[]
): Array<{ giverId: string; receiverId: string }> {
  let bestOrder = cryptoShuffle(users);
  let bestScore = -1;
  const attempts = Math.min(24, Math.max(6, users.length * 2));

  for (let attempt = 0; attempt < attempts; attempt++) {
    const candidate = attempt === 0 ? bestOrder : cryptoShuffle(users);
    let score = 0;
    for (let i = 0; i < candidate.length; i++) {
      const giver = candidate[i];
      const receiver = candidate[(i + 1) % candidate.length];
      const gCity = giver.city.trim().toLowerCase();
      const rCity = receiver.city.trim().toLowerCase();
      const gState = giver.state.trim().toLowerCase();
      const rState = receiver.state.trim().toLowerCase();

      if (gCity && rCity && gCity !== rCity) score += 2;
      if (gState && rState && gState !== rState) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      bestOrder = candidate;
    }
  }

  return bestOrder.map((u, idx) => ({
    giverId: u.id,
    receiverId: bestOrder[(idx + 1) % bestOrder.length].id
  }));
}

const SAMPLE_COLLEAGUES = [
  {
    name: 'Dr. Aditi Verma',
    email: 'aditi.verma@example.org',
    city: 'Jaipur',
    state: 'Rajasthan',
    department: 'Computer Science',
    deliveryAddress: 'B-12 Rose Park Enclave, Jaipur, Rajasthan 302001',
    wishlist: 'Hardcover mystery novels, dark roast coffee, navy blue notebooks'
  },
  {
    name: 'Prof. Arjun Menon',
    email: 'arjun.menon@example.org',
    city: 'Kochi',
    state: 'Kerala',
    department: 'Engineering',
    deliveryAddress: '402 Marine Drive Enclave, Kochi, Kerala 682031',
    wishlist: 'Desk plant, fountain pen ink (royal blue), Shirt size L'
  },
  {
    name: 'Dr. Nisha Rao',
    email: 'nisha.rao@example.org',
    city: 'Hyderabad',
    state: 'Telangana',
    department: 'Data Science',
    deliveryAddress:
      'Flat 305, Jubilee Hills Rd 12, Hyderabad, Telangana 500033',
    wishlist:
      'Artisanal green teas, scented candles, authors: Murakami or Sudha Murty'
  },
  {
    name: 'Dr. Meera Patil',
    email: 'meera.patil@example.org',
    city: 'Pune',
    state: 'Maharashtra',
    department: 'Technology',
    deliveryAddress: '18 Baner Residency, Baner, Pune, Maharashtra 411045',
    wishlist: 'Wooden desk organizer, dark chocolates, emerald green scarf'
  },
  {
    name: 'Prof. Kiran Iyer',
    email: 'kiran.iyer@example.org',
    city: 'Bengaluru',
    state: 'Karnataka',
    department: 'Electronics',
    deliveryAddress: '27 Indiranagar 2nd Stage, Bengaluru, Karnataka 560038',
    wishlist: 'Filter coffee brass set, sci-fi books, travel mug'
  }
];

async function requireStrictAdmin() {
  const admin = await getSessionUser();
  if (!admin || admin.role !== 'admin' || admin.email !== 'admin') {
    return null;
  }
  return admin;
}

export async function GET() {
  const admin = await requireStrictAdmin();
  if (!admin) {
    return NextResponse.json(
      { error: 'Organizer access required.' },
      { status: 403 }
    );
  }

  const [settings, users] = await Promise.all([
    getOrCreateSettings(),
    listParticipantUsers()
  ]);

  const revealedCount = users.filter((u) => u.hasRevealedFriend).length;
  const wishlistCount = users.filter((u) => Boolean(u.wishlist.trim())).length;
  const photoCount = users.filter((u) => Boolean(u.photoUrl.trim())).length;
  const citiesCount = new Set(
    users.map((u) => u.city.trim().toLowerCase()).filter(Boolean)
  ).size;
  const statesCount = new Set(
    users.map((u) => u.state.trim().toLowerCase()).filter(Boolean)
  ).size;

  return NextResponse.json(
    {
      stats: {
        totalFaculty: users.length,
        revealedCount,
        pendingRevealCount: Math.max(0, users.length - revealedCount),
        wishlistCount,
        photoCount,
        citiesCount,
        statesCount
      },
      settings: {
        welcomeTitle: settings.welcomeTitle,
        welcomeMessage: settings.welcomeMessage,
        budgetNote: settings.budgetNote,
        registrationOpen: settings.registrationOpen,
        drawGenerated: settings.drawGenerated,
        drawGeneratedAt: settings.drawGeneratedAt
      },
      roster: users.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        phone: u.phone,
        city: u.city,
        state: u.state,
        department: u.department,
        deliveryAddress: u.deliveryAddress,
        wishlist: u.wishlist,
        hasPhoto: Boolean(u.photoUrl),
        hasWishlist: Boolean(u.wishlist.trim()),
        hasRevealedFriend: u.hasRevealedFriend,
        revealedAt: u.revealedAt,
        lastLoginAt: u.lastLoginAt,
        createdAt: u.createdAt
      }))
    },
    {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0'
      }
    }
  );
}

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json(
      { error: 'Cross-origin admin request blocked.' },
      { status: 403 }
    );
  }

  const admin = await requireStrictAdmin();
  if (!admin) {
    return NextResponse.json(
      { error: 'Organizer access required.' },
      { status: 403 }
    );
  }

  const raw = sanitizeInput(await req.json()) as Record<string, unknown>;
  const action = String(raw.action || '');
  const settings = await getOrCreateSettings();

  if (action === 'update_settings') {
    const parsed = eventSettingsSchema.safeParse(raw.settings);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid settings.' },
        { status: 400 }
      );
    }

    await updateEventSettings(parsed.data);

    return NextResponse.json({
      success: true,
      message: 'Welcome message and event configuration saved.'
    });
  }

  if (action === 'toggle_registration') {
    const nextOpen =
      typeof raw.registrationOpen === 'boolean'
        ? raw.registrationOpen
        : !settings.registrationOpen;
    await setRegistrationOpenState(nextOpen);
    return NextResponse.json({
      success: true,
      message: nextOpen
        ? 'Public participant registration is now OPEN.'
        : 'Public participant registration is now PAUSED.'
    });
  }

  if (action === 'create_participant') {
    if (settings.drawGenerated) {
      return NextResponse.json(
        {
          error:
            'Cannot add new participants while the draw is locked. Unlock/reset the draw first if needed.'
        },
        { status: 409 }
      );
    }

    const parsed = adminCreateParticipantSchema.safeParse({
      ...raw,
      password:
        typeof raw.password === 'string' && raw.password.trim() !== ''
          ? raw.password
          : 'SecretSanta@2026'
    });
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid participant data.' },
        { status: 400 }
      );
    }

    const {
      name,
      email,
      password,
      city,
      state,
      department,
      deliveryAddress: rawAddr,
      wishlist
    } = parsed.data;

    if (email === 'admin') {
      return NextResponse.json(
        { error: 'Please provide a valid participant email address.' },
        { status: 400 }
      );
    }

    const deliveryAddress =
      rawAddr ||
      [city, state].filter(Boolean).join(', ') ||
      'Address to be updated in My Profile';

    const exists = await findUserByEmail(email);
    if (exists) {
      return NextResponse.json(
        { error: 'A participant with this email address already exists.' },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);
    await createUser({
      name,
      email,
      passwordHash,
      city,
      state,
      department,
      deliveryAddress,
      wishlist,
      role: 'participant'
    });

    return NextResponse.json({
      success: true,
      message: `Added ${name} (${email}) to the participant roster.`
    });
  }

  if (action === 'update_participant') {
    const parsed = adminUpdateParticipantSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            'Participant name and complete delivery address are required.'
        },
        { status: 400 }
      );
    }

    const updated = await adminUpdateParticipant(parsed.data.id, parsed.data);

    if (!updated) {
      return NextResponse.json(
        { error: 'Participant record not found.' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Updated profile details for ${updated.name}.`
    });
  }

  if (action === 'reset_participant_password') {
    const id = String(raw.id || '').trim().slice(0, 80);
    const newPassword = String(raw.newPassword || '').trim();
    if (!id || newPassword.length < 6 || newPassword.length > 128) {
      return NextResponse.json(
        { error: 'New password must be between 6 and 128 characters.' },
        { status: 400 }
      );
    }
    const passwordHash = await hashPassword(newPassword);
    const ok = await adminResetParticipantPassword(id, passwordHash);
    if (!ok) {
      return NextResponse.json(
        { error: 'Participant record not found.' },
        { status: 404 }
      );
    }
    return NextResponse.json({
      success: true,
      message: 'Participant password has been reset.'
    });
  }

  if (action === 'delete_participant') {
    if (settings.drawGenerated) {
      return NextResponse.json(
        {
          error:
            'Cannot remove participants while the Secret Santa draw is locked.'
        },
        { status: 409 }
      );
    }
    const id = String(raw.id || '').trim().slice(0, 80);
    if (!id) {
      return NextResponse.json(
        { error: 'Participant ID is required.' },
        { status: 400 }
      );
    }
    const deleted = await adminDeleteParticipant(id);
    if (!deleted) {
      return NextResponse.json(
        { error: 'Participant record not found.' },
        { status: 404 }
      );
    }
    return NextResponse.json({
      success: true,
      message: 'Participant removed from the roster.'
    });
  }

  if (action === 'load_sample_faculty') {
    if (settings.drawGenerated) {
      return NextResponse.json(
        { error: 'Cannot add sample colleagues after the draw is locked.' },
        { status: 409 }
      );
    }
    let added = 0;
    const sampleHash = await hashPassword('Welcome@2026');
    for (const s of SAMPLE_COLLEAGUES) {
      const exists = await findUserByEmail(s.email);
      if (!exists) {
        await createUser({
          ...s,
          passwordHash: sampleHash,
          role: 'participant'
        });
        added++;
      }
    }
    return NextResponse.json({
      success: true,
      message:
        added > 0
          ? `Added ${added} sample colleague profiles (Password: Welcome@2026).`
          : 'All 5 sample colleague profiles are already in the roster.'
    });
  }

  if (action === 'import_roster') {
    if (settings.drawGenerated) {
      return NextResponse.json(
        {
          error:
            'Cannot import participants after the Secret Santa draw is locked.'
        },
        { status: 409 }
      );
    }
    const csvText =
      typeof raw.csvText === 'string' ? raw.csvText.trim().slice(0, 250000) : '';
    if (!csvText) {
      return NextResponse.json(
        {
          error:
            'Please paste or upload CSV rows (Name, Email, City, State, Delivery Address, Wishlist).'
        },
        { status: 400 }
      );
    }
    const lines = csvText
      .replace(/\r\n/g, '\n')
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    if (lines.length < 2) {
      return NextResponse.json(
        {
          error:
            'Include a header row followed by at least one participant row.'
        },
        { status: 400 }
      );
    }

    const delim = lines[0].includes('\t') ? '\t' : ',';
    const splitLine = (line: string) => {
      const cells: string[] = [];
      let cur = '';
      let inQ = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') {
          inQ = !inQ;
        } else if (ch === delim && !inQ) {
          cells.push(cur.trim());
          cur = '';
        } else {
          cur += ch;
        }
      }
      cells.push(cur.trim());
      return cells;
    };

    const headers = splitLine(lines[0]).map((h) => h.toLowerCase());
    const idxName = headers.findIndex((h) => h.includes('name'));
    const idxEmail = headers.findIndex((h) => h.includes('mail'));
    const idxCity = headers.findIndex((h) => h.includes('city'));
    const idxState = headers.findIndex((h) => h.includes('state'));
    const idxDept = headers.findIndex((h) => h.includes('dep'));
    const idxAddr = headers.findIndex((h) => h.includes('addr'));
    const idxWish = headers.findIndex(
      (h) => h.includes('wish') || h.includes('pref')
    );

    if (idxName === -1 || idxEmail === -1) {
      return NextResponse.json(
        { error: 'Header row must include at least Name and Email columns.' },
        { status: 400 }
      );
    }

    let imported = 0;
    let skipped = 0;
    const defaultImportHash = await hashPassword('SecretSanta@2026');

    const maxRows = Math.min(lines.length, 501);
    for (let r = 1; r < maxRows; r++) {
      const cols = splitLine(lines[r]);
      const name = (cols[idxName] || '').trim().slice(0, 120);
      const email = (cols[idxEmail] || '').trim().toLowerCase().slice(0, 254);
      if (
        name.length < 2 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        email === 'admin'
      ) {
        skipped++;
        continue;
      }
      const exists = await findUserByEmail(email);
      if (exists) {
        skipped++;
        continue;
      }
      const city = (idxCity >= 0 ? cols[idxCity] || '' : '').slice(0, 80);
      const state = (idxState >= 0 ? cols[idxState] || '' : '').slice(0, 80);
      const department = (idxDept >= 0 ? cols[idxDept] || '' : '').slice(0, 120);
      const deliveryAddress = (
        (idxAddr >= 0 ? cols[idxAddr] : '') ||
        [city, state].filter(Boolean).join(', ') ||
        'Address to be updated in My Profile'
      ).slice(0, 600);
      const wishlist = (idxWish >= 0 ? cols[idxWish] || '' : '').slice(0, 800);

      await createUser({
        name,
        email,
        passwordHash: defaultImportHash,
        city,
        state,
        department,
        deliveryAddress,
        wishlist,
        role: 'participant'
      });
      imported++;
    }

    return NextResponse.json({
      success: true,
      message: `Imported ${imported} participant(s) (${skipped} duplicate or invalid row(s) skipped).`
    });
  }

  if (action === 'generate_draw') {
    if (settings.drawGenerated) {
      return NextResponse.json(
        { error: 'The Secret Santa draw is already generated and locked.' },
        { status: 409 }
      );
    }

    const users = await listParticipantUsers();
    if (users.length < 2) {
      return NextResponse.json(
        {
          error:
            'At least 2 registered participants are needed before generating the Secret Santa draw.'
        },
        { status: 400 }
      );
    }

    const pairs = buildOptimalCrossCityCycle(users);
    const locked = await lockAndSaveAssignments(pairs);
    if (!locked) {
      return NextResponse.json(
        { error: 'Draw was already generated.' },
        { status: 409 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Confidential 1-to-1 Secret Santa draw generated and locked for ${pairs.length} participants.`
    });
  }

  if (action === 'reset_draw') {
    const confirmCode = String(raw.confirmCode || '').trim();
    if (confirmCode !== 'RESET') {
      return NextResponse.json(
        { error: 'Type RESET in uppercase to confirm unlocking the draw.' },
        { status: 400 }
      );
    }
    await unlockAndResetDraw();
    return NextResponse.json({
      success: true,
      message:
        'Draw unlocked and previous pairings cleared. Roster is open for edits.'
    });
  }

  return NextResponse.json(
    { error: 'Unknown organizer action.' },
    { status: 400 }
  );
}
