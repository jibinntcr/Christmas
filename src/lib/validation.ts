import { z } from 'zod';

const cleanText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((s) =>
      s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    );

export const minimalRegisterSchema = z
  .object({
    name: cleanText(120).pipe(z.string().min(2, 'Please enter your full name.')),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email('Please enter a valid official email address.')
      .max(254),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters.')
      .max(128),
    confirmPassword: z
      .string()
      .min(8, 'Please confirm your password (at least 8 characters).')
      .max(128),
    deliveryAddress: cleanText(600).pipe(
      z.string().min(5, 'Please enter your delivery address for the gift.')
    ),
    wishlist: cleanText(800).optional().default(''),
    challengeToken: z
      .string()
      .min(10, 'Security check is missing. Please refresh the question.'),
    challengeAnswer: z
      .union([z.string(), z.number()])
      .transform((v) => String(v).trim())
      .refine((v) => /^-?\d{1,4}$/.test(v), {
        message: 'Please enter your answer for the quick security check.'
      }),
    // Anti-bot honeypot field (must remain empty)
    website: z.string().max(200).optional().default('')
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match. Please confirm your password carefully.',
    path: ['confirmPassword']
  });

export const memberLoginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email('Please enter your official email address.')
    .max(254),
  password: z.string().min(1, 'Please enter your password.').max(128),
  challengeToken: z
    .string()
    .min(10, 'Please complete the quick security check.'),
  challengeAnswer: z
    .union([z.string(), z.number()])
    .transform((v) => String(v).trim())
    .refine((v) => /^-?\d{1,4}$/.test(v), {
      message: 'Please enter your answer for the quick security check.'
    })
});

export const adminLoginSchema = z.object({
  username: z.string().trim().toLowerCase().min(1, 'Enter admin username.').max(64),
  password: z.string().min(1, 'Enter admin password.').max(128)
});

export const adminCreateParticipantSchema = z.object({
  name: cleanText(120).pipe(
    z.string().min(2, 'Participant name must be at least 2 characters.')
  ),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email('Please provide a valid participant email address.')
    .max(254),
  password: z
    .string()
    .min(8, 'Temporary password must be at least 8 characters.')
    .max(128)
    .optional()
    .default('SecretSanta@2026'),
  city: cleanText(80).optional().default(''),
  state: cleanText(80).optional().default(''),
  department: cleanText(120).optional().default(''),
  deliveryAddress: cleanText(600).optional().default(''),
  wishlist: cleanText(800).optional().default('')
});

export const adminUpdateParticipantSchema = z.object({
  id: z.string().trim().min(1).max(80),
  name: cleanText(120).pipe(
    z.string().min(2, 'Participant name must be at least 2 characters.')
  ),
  city: cleanText(80).optional().default(''),
  state: cleanText(80).optional().default(''),
  department: cleanText(120).optional().default(''),
  deliveryAddress: cleanText(600).pipe(
    z.string().min(5, 'Complete delivery address is required.')
  ),
  wishlist: cleanText(800).optional().default('')
});

export const profileUpdateSchema = z.object({
  name: cleanText(120).pipe(z.string().min(2, 'Name is required.')),
  deliveryAddress: cleanText(600).pipe(
    z.string().min(5, 'Delivery address for your gift is required.')
  ),
  wishlist: cleanText(800).optional().default(''),
  photoUrl: z
    .string()
    .trim()
    .max(380000, 'Photo is too large.')
    .refine(
      (v) =>
        v === '' ||
        /^https:\/\/[^\s]+$/i.test(v) ||
        /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/.test(v),
      'Photo must be a PNG, JPEG, or WebP image.'
    )
    .optional()
    .default(''),
  department: cleanText(120).optional().default(''),
  city: cleanText(80).optional().default(''),
  state: cleanText(80).optional().default(''),
  phone: cleanText(30).optional().default(''),
  hobbies: cleanText(350).optional().default(''),
  favoriteColorsOrSizes: cleanText(350).optional().default(''),
  bio: cleanText(500).optional().default('')
});

export const eventSettingsSchema = z.object({
  welcomeTitle: cleanText(160).pipe(z.string().min(2)),
  welcomeMessage: cleanText(1500).pipe(z.string().min(4)),
  budgetNote: cleanText(400).optional().default(''),
  registrationOpen: z.boolean()
});

export function sanitizeInput<T>(val: T): T {
  if (val === null || typeof val !== 'object') return val;
  if (Array.isArray(val)) return val.map(sanitizeInput) as unknown as T;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
    if (
      k === '__proto__' ||
      k === 'constructor' ||
      k === 'prototype' ||
      k.startsWith('$') ||
      k.includes('.')
    ) {
      continue;
    }
    out[k] = sanitizeInput(v);
  }
  return out as T;
}
