import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { getSql } from './db';

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  deliveryAddress: string;
  wishlist: string;
  photoUrl: string;
  department: string;
  city: string;
  state: string;
  phone: string;
  hobbies: string;
  favoriteColorsOrSizes: string;
  bio: string;
  role: 'participant' | 'admin';
  hasRevealedFriend: boolean;
  revealedAt: Date | null;
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface EventSettingsRecord {
  key: string;
  welcomeTitle: string;
  welcomeMessage: string;
  budgetNote: string;
  registrationOpen: boolean;
  drawGenerated: boolean;
  drawGeneratedAt: Date | null;
}

const DEFAULT_WELCOME_TITLE = 'Welcome to Secret Santa 2026';
const DEFAULT_WELCOME_MESSAGE =
  'Unwrap your Secret Santa match, explore a quick festive game if you like, and keep your delivery address and gift preferences up to date in My Profile.';
const DEFAULT_BUDGET_NOTE =
  'Note: Gifts other than wishlist may also be selected by the respective Secret Santa.';

function toDateOrNull(val: unknown): Date | null {
  if (!val) return null;
  if (val instanceof Date) return val;
  const d = new Date(String(val));
  return Number.isNaN(d.getTime()) ? null : d;
}

function mapUserRow(row: Record<string, unknown>): UserRecord {
  return {
    id: String(row.id),
    name: String(row.name ?? ''),
    email: String(row.email ?? ''),
    passwordHash: String(row.password_hash ?? ''),
    deliveryAddress: String(row.delivery_address ?? ''),
    wishlist: String(row.wishlist ?? ''),
    photoUrl: String(row.photo_url ?? ''),
    department: String(row.department ?? ''),
    city: String(row.city ?? ''),
    state: String(row.state ?? ''),
    phone: String(row.phone ?? ''),
    hobbies: String(row.hobbies ?? ''),
    favoriteColorsOrSizes: String(row.favorite_colors_or_sizes ?? ''),
    bio: String(row.bio ?? ''),
    role: row.role === 'admin' ? 'admin' : 'participant',
    hasRevealedFriend: Boolean(row.has_revealed_friend),
    revealedAt: toDateOrNull(row.revealed_at),
    lastLoginAt: toDateOrNull(row.last_login_at),
    createdAt: toDateOrNull(row.created_at) ?? new Date(),
    updatedAt: toDateOrNull(row.updated_at) ?? new Date()
  };
}

function mapSettingsRow(row: Record<string, unknown>): EventSettingsRecord {
  return {
    key: String(row.key ?? 'current'),
    welcomeTitle: String(row.welcome_title ?? DEFAULT_WELCOME_TITLE),
    welcomeMessage: String(row.welcome_message ?? DEFAULT_WELCOME_MESSAGE),
    budgetNote: String(row.budget_note ?? DEFAULT_BUDGET_NOTE),
    registrationOpen: Boolean(row.registration_open),
    drawGenerated: Boolean(row.draw_generated),
    drawGeneratedAt: toDateOrNull(row.draw_generated_at)
  };
}

export function serializeUserPublic(user: UserRecord) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    deliveryAddress: user.deliveryAddress,
    wishlist: user.wishlist,
    photoUrl: user.photoUrl,
    department: user.department,
    city: user.city,
    state: user.state,
    phone: user.phone,
    hobbies: user.hobbies,
    favoriteColorsOrSizes: user.favoriteColorsOrSizes,
    bio: user.bio,
    role: user.role,
    hasRevealedFriend: user.hasRevealedFriend
  };
}

let initPromise: Promise<void> | null = null;

export async function ensureDatabaseReady(): Promise<void> {
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const sql = getSql();

    await sql.transaction([
      sql`
        CREATE TABLE IF NOT EXISTS users (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          email TEXT UNIQUE NOT NULL,
          password_hash TEXT NOT NULL,
          delivery_address TEXT NOT NULL,
          wishlist TEXT NOT NULL DEFAULT '',
          photo_url TEXT NOT NULL DEFAULT '',
          department TEXT NOT NULL DEFAULT '',
          city TEXT NOT NULL DEFAULT '',
          state TEXT NOT NULL DEFAULT '',
          phone TEXT NOT NULL DEFAULT '',
          hobbies TEXT NOT NULL DEFAULT '',
          favorite_colors_or_sizes TEXT NOT NULL DEFAULT '',
          bio TEXT NOT NULL DEFAULT '',
          role TEXT NOT NULL DEFAULT 'participant',
          has_revealed_friend BOOLEAN NOT NULL DEFAULT FALSE,
          revealed_at TIMESTAMPTZ,
          last_login_at TIMESTAMPTZ,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `,
      sql`
        CREATE TABLE IF NOT EXISTS event_settings (
          key TEXT PRIMARY KEY,
          welcome_title TEXT NOT NULL,
          welcome_message TEXT NOT NULL,
          budget_note TEXT NOT NULL,
          registration_open BOOLEAN NOT NULL DEFAULT TRUE,
          draw_generated BOOLEAN NOT NULL DEFAULT FALSE,
          draw_generated_at TIMESTAMPTZ,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `,
      sql`
        CREATE TABLE IF NOT EXISTS assignments (
          giver_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
          receiver_id TEXT UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          CONSTRAINT assignments_no_self_match CHECK (giver_id <> receiver_id)
        )
      `,
      sql`
        INSERT INTO event_settings (
          key,
          welcome_title,
          welcome_message,
          budget_note,
          registration_open,
          draw_generated
        )
        VALUES (
          'current',
          ${DEFAULT_WELCOME_TITLE},
          ${DEFAULT_WELCOME_MESSAGE},
          ${DEFAULT_BUDGET_NOTE},
          TRUE,
          FALSE
        )
        ON CONFLICT (key) DO NOTHING
      `
    ]);

    // Ensure default organizer admin account ('admin' / 'admin123') and temporary demo member exist
    const adminTargetPassword = process.env.ADMIN_PASSWORD?.trim() || 'admin123';
    const existingSeeds = await sql`
      SELECT id, email, password_hash
      FROM users
      WHERE email IN ('admin', 'demo@secretsanta.com')
    `;

    const existingAdmin = existingSeeds.find((r) => r.email === 'admin');
    if (!existingAdmin) {
      const adminHash = await bcrypt.hash(adminTargetPassword, 10);
      await sql`
        INSERT INTO users (
          id,
          name,
          email,
          password_hash,
          delivery_address,
          wishlist,
          role
        )
        VALUES (
          ${crypto.randomUUID()},
          'Event Organizer',
          'admin',
          ${adminHash},
          'Organizer Console',
          '',
          'admin'
        )
        ON CONFLICT (email) DO NOTHING
      `;
    } else {
      const matches = await bcrypt.compare(
        adminTargetPassword,
        String(existingAdmin.password_hash)
      );
      if (!matches) {
        const syncedHash = await bcrypt.hash(adminTargetPassword, 10);
        await sql`
          UPDATE users
          SET password_hash = ${syncedHash}, role = 'admin', updated_at = NOW()
          WHERE email = 'admin'
        `;
      }
    }

    const existingDemo = existingSeeds.find(
      (r) => r.email === 'demo@secretsanta.com'
    );
    if (!existingDemo) {
      const demoHash = await bcrypt.hash('demo123', 10);
      await sql`
        INSERT INTO users (
          id,
          name,
          email,
          password_hash,
          delivery_address,
          wishlist,
          city,
          state,
          department,
          role
        )
        VALUES (
          ${crypto.randomUUID()},
          'Demo Member',
          'demo@secretsanta.com',
          ${demoHash},
          '12 Park Avenue, Indiranagar, Bengaluru, Karnataka 560038',
          'Coffee mug, hardcover fiction books, dark chocolates',
          'Bengaluru',
          'Karnataka',
          'Faculty Celebration',
          'participant'
        )
        ON CONFLICT (email) DO NOTHING
      `;
    }
  })().catch((err) => {
    initPromise = null;
    throw err;
  });

  return initPromise;
}

export async function getOrCreateSettings(): Promise<EventSettingsRecord> {
  await ensureDatabaseReady();
  const sql = getSql();
  const rows = await sql`
    SELECT *
    FROM event_settings
    WHERE key = 'current'
    LIMIT 1
  `;
  if (rows.length > 0) {
    return mapSettingsRow(rows[0] as Record<string, unknown>);
  }

  const inserted = await sql`
    INSERT INTO event_settings (
      key,
      welcome_title,
      welcome_message,
      budget_note,
      registration_open,
      draw_generated
    )
    VALUES (
      'current',
      ${DEFAULT_WELCOME_TITLE},
      ${DEFAULT_WELCOME_MESSAGE},
      ${DEFAULT_BUDGET_NOTE},
      TRUE,
      FALSE
    )
    ON CONFLICT (key) DO UPDATE SET key = EXCLUDED.key
    RETURNING *
  `;
  return mapSettingsRow(inserted[0] as Record<string, unknown>);
}

export async function updateEventSettings(input: {
  welcomeTitle: string;
  welcomeMessage: string;
  budgetNote: string;
  registrationOpen: boolean;
}): Promise<EventSettingsRecord> {
  await ensureDatabaseReady();
  const sql = getSql();
  const rows = await sql`
    UPDATE event_settings
    SET
      welcome_title = ${input.welcomeTitle},
      welcome_message = ${input.welcomeMessage},
      budget_note = ${input.budgetNote},
      registration_open = ${input.registrationOpen},
      updated_at = NOW()
    WHERE key = 'current'
    RETURNING *
  `;
  return mapSettingsRow(rows[0] as Record<string, unknown>);
}

export async function findUserById(id: string): Promise<UserRecord | null> {
  await ensureDatabaseReady();
  const sql = getSql();
  const rows = await sql`
    SELECT *
    FROM users
    WHERE id = ${id}
    LIMIT 1
  `;
  return rows[0] ? mapUserRow(rows[0] as Record<string, unknown>) : null;
}

export async function findUserByEmail(
  email: string
): Promise<UserRecord | null> {
  await ensureDatabaseReady();
  const sql = getSql();
  const normalized = email.trim().toLowerCase();
  const rows = await sql`
    SELECT *
    FROM users
    WHERE email = ${normalized}
    LIMIT 1
  `;
  return rows[0] ? mapUserRow(rows[0] as Record<string, unknown>) : null;
}

export async function createUser(input: {
  name: string;
  email: string;
  passwordHash: string;
  deliveryAddress: string;
  wishlist?: string;
  city?: string;
  state?: string;
  department?: string;
  role?: 'participant' | 'admin';
  lastLoginAt?: Date | null;
}): Promise<UserRecord> {
  await ensureDatabaseReady();
  const sql = getSql();
  const id = crypto.randomUUID();
  const normalizedEmail = input.email.trim().toLowerCase();
  const rows = await sql`
    INSERT INTO users (
      id,
      name,
      email,
      password_hash,
      delivery_address,
      wishlist,
      city,
      state,
      department,
      role,
      last_login_at
    )
    VALUES (
      ${id},
      ${input.name},
      ${normalizedEmail},
      ${input.passwordHash},
      ${input.deliveryAddress},
      ${input.wishlist ?? ''},
      ${input.city ?? ''},
      ${input.state ?? ''},
      ${input.department ?? ''},
      ${input.role ?? 'participant'},
      ${input.lastLoginAt ? input.lastLoginAt.toISOString() : null}
    )
    RETURNING *
  `;
  return mapUserRow(rows[0] as Record<string, unknown>);
}

export async function touchUserLastLogin(id: string): Promise<void> {
  await ensureDatabaseReady();
  const sql = getSql();
  await sql`
    UPDATE users
    SET last_login_at = NOW(), updated_at = NOW()
    WHERE id = ${id}
  `;
}

export async function updateUserProfile(
  id: string,
  input: {
    name: string;
    deliveryAddress: string;
    wishlist: string;
    photoUrl: string;
    department: string;
    city: string;
    state: string;
    phone: string;
    hobbies: string;
    favoriteColorsOrSizes: string;
    bio: string;
  }
): Promise<UserRecord | null> {
  await ensureDatabaseReady();
  const sql = getSql();
  const rows = await sql`
    UPDATE users
    SET
      name = ${input.name},
      delivery_address = ${input.deliveryAddress},
      wishlist = ${input.wishlist},
      photo_url = ${input.photoUrl},
      department = ${input.department},
      city = ${input.city},
      state = ${input.state},
      phone = ${input.phone},
      hobbies = ${input.hobbies},
      favorite_colors_or_sizes = ${input.favoriteColorsOrSizes},
      bio = ${input.bio},
      updated_at = NOW()
    WHERE id = ${id}
    RETURNING *
  `;
  return rows[0] ? mapUserRow(rows[0] as Record<string, unknown>) : null;
}

export async function listParticipantUsers(): Promise<UserRecord[]> {
  await ensureDatabaseReady();
  const sql = getSql();
  const rows = await sql`
    SELECT *
    FROM users
    WHERE email <> 'admin'
    ORDER BY created_at DESC
  `;
  return rows.map((r) => mapUserRow(r as Record<string, unknown>));
}

export async function findAssignedFriendForGiver(
  giverId: string
): Promise<UserRecord | null> {
  await ensureDatabaseReady();
  const sql = getSql();
  const rows = await sql`
    SELECT u.*
    FROM assignments a
    INNER JOIN users u ON u.id = a.receiver_id
    WHERE a.giver_id = ${giverId}
    LIMIT 1
  `;
  return rows[0] ? mapUserRow(rows[0] as Record<string, unknown>) : null;
}

export async function markUserFriendRevealed(id: string): Promise<void> {
  await ensureDatabaseReady();
  const sql = getSql();
  await sql`
    UPDATE users
    SET
      has_revealed_friend = TRUE,
      revealed_at = COALESCE(revealed_at, NOW()),
      updated_at = NOW()
    WHERE id = ${id}
  `;
}

export async function lockAndSaveAssignments(
  pairs: ReadonlyArray<{ giverId: string; receiverId: string }>
): Promise<boolean> {
  await ensureDatabaseReady();
  const sql = getSql();

  const locked = await sql`
    UPDATE event_settings
    SET
      draw_generated = TRUE,
      draw_generated_at = NOW(),
      updated_at = NOW()
    WHERE key = 'current' AND draw_generated = FALSE
    RETURNING key
  `;

  if (locked.length === 0) {
    return false;
  }

  try {
    await sql.transaction([
      sql`DELETE FROM assignments`,
      ...pairs.map(
        (p) => sql`
          INSERT INTO assignments (giver_id, receiver_id)
          VALUES (${p.giverId}, ${p.receiverId})
        `
      )
    ]);
    return true;
  } catch (err) {
    // Roll back lock flag if assignment insert fails unexpectedly
    await sql`
      UPDATE event_settings
      SET draw_generated = FALSE, draw_generated_at = NULL, updated_at = NOW()
      WHERE key = 'current'
    `;
    throw err;
  }
}


export async function setRegistrationOpenState(
  registrationOpen: boolean
): Promise<EventSettingsRecord> {
  await ensureDatabaseReady();
  const sql = getSql();
  const rows = await sql`
    UPDATE event_settings
    SET
      registration_open = ${registrationOpen},
      updated_at = NOW()
    WHERE key = 'current'
    RETURNING *
  `;
  return mapSettingsRow(rows[0] as Record<string, unknown>);
}

export async function adminUpdateParticipant(
  id: string,
  input: {
    name: string;
    city: string;
    state: string;
    department: string;
    deliveryAddress: string;
    wishlist: string;
  }
): Promise<UserRecord | null> {
  await ensureDatabaseReady();
  const sql = getSql();
  const rows = await sql`
    UPDATE users
    SET
      name = ${input.name},
      city = ${input.city},
      state = ${input.state},
      department = ${input.department},
      delivery_address = ${input.deliveryAddress},
      wishlist = ${input.wishlist},
      updated_at = NOW()
    WHERE id = ${id} AND email <> 'admin'
    RETURNING *
  `;
  return rows[0] ? mapUserRow(rows[0] as Record<string, unknown>) : null;
}

export async function adminResetParticipantPassword(
  id: string,
  passwordHash: string
): Promise<boolean> {
  await ensureDatabaseReady();
  const sql = getSql();
  const rows = await sql`
    UPDATE users
    SET password_hash = ${passwordHash}, updated_at = NOW()
    WHERE id = ${id} AND email <> 'admin'
    RETURNING id
  `;
  return rows.length > 0;
}

export async function adminDeleteParticipant(id: string): Promise<boolean> {
  await ensureDatabaseReady();
  const sql = getSql();
  const rows = await sql`
    DELETE FROM users
    WHERE id = ${id} AND email <> 'admin'
    RETURNING id
  `;
  return rows.length > 0;
}

export async function unlockAndResetDraw(): Promise<void> {
  await ensureDatabaseReady();
  const sql = getSql();
  await sql.transaction([
    sql`DELETE FROM assignments`,
    sql`
      UPDATE users
      SET has_revealed_friend = FALSE, revealed_at = NULL, updated_at = NOW()
      WHERE email <> 'admin'
    `,
    sql`
      UPDATE event_settings
      SET draw_generated = FALSE, draw_generated_at = NULL, updated_at = NOW()
      WHERE key = 'current'
    `
  ]);
}
