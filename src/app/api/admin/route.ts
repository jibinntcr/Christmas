import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { getSessionUser, hashPassword } from '@/lib/auth';
import {
  Assignment,
  EventSettings,
  getOrCreateSettings,
  User
} from '@/lib/models';
import { eventSettingsSchema, sanitizeInput } from '@/lib/validation';

function cryptoShuffle<T>(arr: readonly T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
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
    deliveryAddress: 'Flat 305, Jubilee Hills Rd 12, Hyderabad, Telangana 500033',
    wishlist: 'Artisanal green teas, scented candles, authors: Murakami or Sudha Murty'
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

export async function GET() {
  const admin = await getSessionUser();
  if (!admin || admin.role !== 'admin') {
    return NextResponse.json(
      { error: 'Organizer access required.' },
      { status: 403 }
    );
  }

  const [settings, users] = await Promise.all([
    getOrCreateSettings(),
    User.find({ email: { $ne: 'admin' } }).sort({ createdAt: -1 }).lean()
  ]);

  const revealedCount = users.filter((u) => u.hasRevealedFriend).length;
  const statesCount = new Set(
    users.map((u) => u.state.trim().toLowerCase()).filter(Boolean)
  ).size;

  return NextResponse.json({
    stats: {
      totalFaculty: users.length,
      revealedCount,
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
      id: u._id.toString(),
      name: u.name,
      email: u.email,
      city: u.city,
      state: u.state,
      department: u.department,
      hasPhoto: Boolean(u.photoUrl),
      hasWishlist: Boolean(u.wishlist),
      hasRevealedFriend: u.hasRevealedFriend,
      createdAt: u.createdAt
    }))
  });
}

export async function POST(req: Request) {
  const admin = await getSessionUser();
  if (!admin || admin.role !== 'admin') {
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

    settings.welcomeTitle = parsed.data.welcomeTitle;
    settings.welcomeMessage = parsed.data.welcomeMessage;
    settings.budgetNote = parsed.data.budgetNote;
    settings.registrationOpen = parsed.data.registrationOpen;
    await settings.save();

    return NextResponse.json({
      success: true,
      message: 'Custom welcome message and event settings saved!'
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
      const exists = await User.findOne({ email: s.email }).lean();
      if (!exists) {
        await User.create({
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
          ? `Added ${added} sample faculty profiles for testing!`
          : 'Sample faculty profiles are already loaded.'
    });
  }

  if (action === 'import_roster') {
    if (settings.drawGenerated) {
      return NextResponse.json(
        { error: 'Cannot import participants after the Secret Santa draw is locked.' },
        { status: 409 }
      );
    }
    const csvText = typeof raw.csvText === 'string' ? raw.csvText.trim() : '';
    if (!csvText) {
      return NextResponse.json(
        { error: 'Please paste or upload CSV rows (Name, Email, City, State, Delivery Address, Wishlist).' },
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
        { error: 'Include a header row followed by at least one participant row.' },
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
    const idxWish = headers.findIndex((h) => h.includes('wish') || h.includes('pref'));

    if (idxName === -1 || idxEmail === -1) {
      return NextResponse.json(
        { error: 'Header row must include at least Name and Email columns.' },
        { status: 400 }
      );
    }

    let imported = 0;
    let skipped = 0;
    const defaultImportHash = await hashPassword('SecretSanta@2026');

    for (let r = 1; r < lines.length; r++) {
      const cols = splitLine(lines[r]);
      const name = (cols[idxName] || '').trim();
      const email = (cols[idxEmail] || '').trim().toLowerCase();
      if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email === 'admin') {
        skipped++;
        continue;
      }
      const exists = await User.findOne({ email }).lean();
      if (exists) {
        skipped++;
        continue;
      }
      const city = idxCity >= 0 ? cols[idxCity] || '' : '';
      const state = idxState >= 0 ? cols[idxState] || '' : '';
      const department = idxDept >= 0 ? cols[idxDept] || '' : '';
      const deliveryAddress =
        (idxAddr >= 0 ? cols[idxAddr] : '') ||
        [city, state].filter(Boolean).join(', ') ||
        'Address to be updated in My Profile';
      const wishlist = idxWish >= 0 ? cols[idxWish] || '' : '';

      await User.create({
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

    const users = await User.find({ email: { $ne: 'admin' } })
      .select('_id')
      .lean();
    if (users.length < 2) {
      return NextResponse.json(
        {
          error:
            'At least 2 registered participants are needed before generating the Secret Santa draw.'
        },
        { status: 400 }
      );
    }

    // Atomic flag check to prevent concurrent double-draws
    const locked = await EventSettings.findOneAndUpdate(
      { key: 'current', drawGenerated: false },
      { $set: { drawGenerated: true, drawGeneratedAt: new Date() } },
      { returnDocument: 'after' }
    );

    if (!locked) {
      return NextResponse.json(
        { error: 'Draw was already generated.' },
        { status: 409 }
      );
    }

    // Single Hamiltonian cycle guarantees 1-to-1 bijection with 0 self-matches and 0 duplicates
    const shuffled = cryptoShuffle(users);
    const docs = shuffled.map((u, idx) => ({
      giverId: u._id,
      receiverId: shuffled[(idx + 1) % shuffled.length]._id
    }));

    await Assignment.deleteMany({});
    await Assignment.insertMany(docs, { ordered: true });

    return NextResponse.json({
      success: true,
      message: `Secret Santa draw generated and locked for ${docs.length} faculty members!`
    });
  }

  return NextResponse.json({ error: 'Unknown organizer action.' }, { status: 400 });
}
