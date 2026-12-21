import mongoose, { Schema, type Document, type Model } from 'mongoose';
import { connectDB } from './db';

export interface IUser extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  passwordHash: string;
  deliveryAddress: string;
  wishlist: string;
  // Optional extended profile fields editable in Profile Dashboard
  photoUrl: string;
  department: string;
  city: string;
  state: string;
  phone: string;
  hobbies: string;
  favoriteColorsOrSizes: string;
  bio: string;
  // System fields
  role: 'participant' | 'admin';
  hasRevealedFriend: boolean;
  revealedAt: Date | null;
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254
    },
    passwordHash: { type: String, required: true, select: false },
    deliveryAddress: { type: String, required: true, trim: true, maxlength: 600 },
    wishlist: { type: String, default: '', trim: true, maxlength: 800 },
    photoUrl: { type: String, default: '', maxlength: 380000 },
    department: { type: String, default: '', trim: true, maxlength: 120 },
    city: { type: String, default: '', trim: true, maxlength: 80 },
    state: { type: String, default: '', trim: true, maxlength: 80 },
    phone: { type: String, default: '', trim: true, maxlength: 30 },
    hobbies: { type: String, default: '', trim: true, maxlength: 350 },
    favoriteColorsOrSizes: {
      type: String,
      default: '',
      trim: true,
      maxlength: 350
    },
    bio: { type: String, default: '', trim: true, maxlength: 500 },
    role: {
      type: String,
      enum: ['participant', 'admin'],
      default: 'participant'
    },
    hasRevealedFriend: { type: Boolean, default: false },
    revealedAt: { type: Date, default: null },
    lastLoginAt: { type: Date, default: null }
  },
  { timestamps: true }
);

export const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>('User', UserSchema);

export interface IEventSettings extends Document {
  _id: mongoose.Types.ObjectId;
  key: string;
  welcomeTitle: string;
  welcomeMessage: string;
  budgetNote: string;
  registrationOpen: boolean;
  drawGenerated: boolean;
  drawGeneratedAt: Date | null;
}

const EventSettingsSchema = new Schema<IEventSettings>(
  {
    key: { type: String, required: true, unique: true, default: 'current' },
    welcomeTitle: {
      type: String,
      default: 'Welcome to Secret Santa 2026'
    },
    welcomeMessage: {
      type: String,
      default:
        'Unwrap your Secret Santa match, explore a quick festive game if you like, and keep your delivery address and gift preferences up to date in My Profile.'
    },
    budgetNote: {
      type: String,
      default:
        'Note: Gifts other than wishlist may also be selected by the respective Secret Santa.'
    },
    registrationOpen: { type: Boolean, default: true },
    drawGenerated: { type: Boolean, default: false },
    drawGeneratedAt: { type: Date, default: null }
  },
  { timestamps: true }
);

export const EventSettings: Model<IEventSettings> =
  mongoose.models.EventSettings ||
  mongoose.model<IEventSettings>('EventSettings', EventSettingsSchema);

export interface IAssignment extends Document {
  _id: mongoose.Types.ObjectId;
  giverId: mongoose.Types.ObjectId;
  receiverId: mongoose.Types.ObjectId;
  createdAt: Date;
}

const AssignmentSchema = new Schema<IAssignment>(
  {
    giverId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    receiverId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    }
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

AssignmentSchema.pre('validate', function () {
  if (this.giverId && this.receiverId && this.giverId.equals(this.receiverId)) {
    throw new Error('Self-matching is prohibited.');
  }
});

export const Assignment: Model<IAssignment> =
  mongoose.models.Assignment ||
  mongoose.model<IAssignment>('Assignment', AssignmentSchema);

export async function getOrCreateSettings(): Promise<IEventSettings> {
  await connectDB();
  const existing = await EventSettings.findOne({ key: 'current' });
  if (existing) return existing;

  const created = await EventSettings.findOneAndUpdate(
    { key: 'current' },
    { $setOnInsert: { key: 'current' } },
    { upsert: true, returnDocument: 'after' }
  );
  return created!;
}
