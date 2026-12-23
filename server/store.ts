import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import mongoose from 'mongoose';
import {
  BookingModel,
  ContactMessageModel,
  PaymentModel,
  TrainModel,
  TrainScheduleModel,
  UserModel,
} from './models';
import { COACH_CLASS_LABELS, INITIAL_TRAINS } from './seedData';
import { hashPassword } from './auth';
import type {
  AdminAnalytics,
  BookingRecord,
  BookingStatus,
  CoachClass,
  CoachCode,
  ContactMessageRecord,
  Passenger,
  PaymentRecord,
  ScheduleStop,
  StoreSnapshot,
  TrainRecord,
  TrainScheduleRecord,
  UserRecord,
  UserRole,
} from './types';

const DEFAULT_MONGODB_URI = 'mongodb://127.0.0.1:27017/railreserve';

function buildScheduleRecord(train: TrainRecord): TrainScheduleRecord {
  return {
    id: `sch-${train.id}`,
    trainId: train.id,
    trainNumber: train.trainNumber,
    trainName: train.trainName,
    source: train.source,
    sourceCode: train.sourceCode,
    destination: train.destination,
    destinationCode: train.destinationCode,
    runningDays: train.runningDays || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    stops: train.schedule || [],
    updatedAt: train.updatedAt || new Date().toISOString(),
  };
}

function buildPaymentRecord(booking: BookingRecord): PaymentRecord {
  const now = booking.bookedAt || new Date().toISOString();
  return {
    id: `pay-${crypto.randomUUID().slice(0, 8)}`,
    paymentId: `PAY${booking.pnr.replace(/\D/g, '') || String(Date.now()).slice(-8)}`,
    bookingId: booking.id,
    pnr: booking.pnr,
    userId: booking.userId,
    userName: booking.userName,
    userEmail: booking.userEmail,
    baseAmount: booking.baseAmount,
    serviceCharge: booking.serviceCharge,
    amount: booking.totalFare,
    currency: 'INR',
    method: 'Booking Ledger',
    status: 'Recorded',
    transactionRef: `TXN-${booking.pnr}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
    note: 'Booking fare ledger record (no live payment gateway transfer).',
    createdAt: now,
    updatedAt: now,
  };
}

function resolveMongoUri(): string {
  const configured = cleanText(process.env.MONGODB_URI);
  if (!configured) return DEFAULT_MONGODB_URI;
  // Ensure bare host URIs like mongodb://127.0.0.1:27017/ select the railreserve database
  if (/^mongodb(\+srv)?:\/\/[^/]+\/?$/.test(configured)) {
    return `${configured.replace(/\/$/, '')}/railreserve`;
  }
  return configured;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'railreserve-db.json');

let usingMongo = false;
let initialized = false;
let mutexChain: Promise<unknown> = Promise.resolve();

function runAtomic<T>(fn: () => Promise<T>): Promise<T> {
  const next = mutexChain.then(fn, fn);
  mutexChain = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

function emptySnapshot(): StoreSnapshot {
  const trains = structuredClone(INITIAL_TRAINS);
  return {
    users: [],
    trains,
    schedules: trains.map(buildScheduleRecord),
    bookings: [],
    payments: [],
    messages: [],
    pnrCounter: 48201930,
  };
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readSnapshot(): StoreSnapshot {
  ensureDataDir();
  if (!fs.existsSync(DATA_FILE)) {
    const seeded = emptySnapshot();
    writeSnapshot(seeded);
    return seeded;
  }
  const raw = fs.readFileSync(DATA_FILE, 'utf-8');
  const parsed = JSON.parse(raw) as Partial<StoreSnapshot>;
  const trains =
    Array.isArray(parsed.trains) && parsed.trains.length > 0
      ? parsed.trains
      : structuredClone(INITIAL_TRAINS);
  return {
    users: Array.isArray(parsed.users) ? parsed.users : [],
    trains,
    schedules:
      Array.isArray(parsed.schedules) && parsed.schedules.length > 0
        ? parsed.schedules
        : trains.map(buildScheduleRecord),
    bookings: Array.isArray(parsed.bookings) ? parsed.bookings : [],
    payments: Array.isArray(parsed.payments) ? parsed.payments : [],
    messages: Array.isArray(parsed.messages) ? parsed.messages : [],
    pnrCounter: typeof parsed.pnrCounter === 'number' ? parsed.pnrCounter : 48201930,
  };
}

function writeSnapshot(snapshot: StoreSnapshot): void {
  ensureDataDir();
  const tmpFile = `${DATA_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(snapshot, null, 2), 'utf-8');
  fs.renameSync(tmpFile, DATA_FILE);
}

function cleanText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function normalizeDateStr(value: string): string {
  const trimmed = value.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  return '';
}

function parseMinutesFromTime(t: string): number {
  const [h, m] = t.split(':').map((n) => Number(n));
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return h * 60 + m;
}

function computeBookingStatus(booking: BookingRecord): BookingStatus {
  if (booking.status === 'Cancelled') return 'Cancelled';
  const today = new Date().toISOString().slice(0, 10);
  if (booking.journeyDate < today) return 'Completed';
  return 'Confirmed';
}

function allocateSeatLabels(coachCode: CoachCode, remainingBefore: number, totalSeats: number, count: number): string[] {
  const prefixMap: Record<CoachCode, string> = {
    '1A': 'H1',
    '2A': 'A1',
    '3A': 'B2',
    SL: 'S3',
    '2S': 'D1',
  };
  const prefix = prefixMap[coachCode] || 'C1';
  const startSeat = Math.max(1, totalSeats - remainingBefore + 1);
  const labels: string[] = [];
  for (let i = 0; i < count; i++) {
    const seatNum = ((startSeat + i - 1) % Math.max(1, totalSeats)) + 1;
    labels.push(`${prefix}-${String(seatNum).padStart(2, '0')}`);
  }
  return labels;
}

export function calculateCancellationPolicy(totalFare: number, journeyDate: string): {
  feePct: number;
  cancellationFee: number;
  estimatedRefund: number;
  tierLabel: string;
} {
  const now = Date.now();
  const journeyMs = new Date(`${journeyDate}T00:00:00`).getTime();
  const hoursUntil = (journeyMs - now) / (1000 * 60 * 60);

  let feePct = 10;
  let tierLabel = 'More than 48 hours before departure (10% cancellation fee)';
  if (hoursUntil < 24) {
    feePct = 50;
    tierLabel = 'Within 24 hours of departure (50% cancellation fee)';
  } else if (hoursUntil < 48) {
    feePct = 25;
    tierLabel = '24 to 48 hours before departure (25% cancellation fee)';
  }

  const cancellationFee = Math.round((totalFare * feePct) / 100);
  const estimatedRefund = Math.max(0, totalFare - cancellationFee);
  return { feePct, cancellationFee, estimatedRefund, tierLabel };
}

export function isMongoConnected(): boolean {
  return usingMongo;
}

export async function initDatabase(): Promise<void> {
  if (initialized) return;
  const mongoUri = resolveMongoUri();

  try {
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 2500 });
    usingMongo = true;
    const existingTrainCount = await TrainModel.countDocuments();
    if (existingTrainCount === 0) {
      await TrainModel.insertMany(INITIAL_TRAINS);
    }
    const existingScheduleCount = await TrainScheduleModel.countDocuments();
    if (existingScheduleCount === 0) {
      const trainDocs = await TrainModel.find().lean();
      const plainTrains = trainDocs.map((d) => toPlainTrain(d as Record<string, unknown>));
      if (plainTrains.length > 0) {
        await TrainScheduleModel.insertMany(plainTrains.map(buildScheduleRecord));
      }
    }
    console.log('Connected to MongoDB via Mongoose.');
  } catch {
    usingMongo = false;
    console.log('MongoDB not reachable at configured URI; running on persistent local store fallback.');
  }

  if (!usingMongo) {
    readSnapshot();
  }

  // Optional env-configured administrator bootstrap
  const envAdminEmail = cleanText(process.env.ADMIN_EMAIL).toLowerCase();
  const envAdminPass = cleanText(process.env.ADMIN_PASSWORD);
  if (envAdminEmail && envAdminPass.length >= 6) {
    const existing = await findUserByEmail(envAdminEmail);
    const passwordHash = await hashPassword(envAdminPass);
    if (!existing) {
      await createUserRecord({
        name: 'System Administrator',
        email: envAdminEmail,
        mobile: '+91 90000 00000',
        passwordHash,
        role: 'admin',
      });
    } else if (existing.role !== 'admin') {
      await updateUserRecord(existing.id, { role: 'admin', passwordHash, active: true });
    }
  }

  initialized = true;
}

function toPlainTrain(doc: Record<string, unknown>): TrainRecord {
  const obj = doc as unknown as TrainRecord;
  return {
    id: obj.id,
    trainName: obj.trainName,
    trainNumber: obj.trainNumber,
    source: obj.source,
    sourceCode: obj.sourceCode,
    destination: obj.destination,
    destinationCode: obj.destinationCode,
    departureTime: obj.departureTime,
    arrivalTime: obj.arrivalTime,
    duration: obj.duration,
    distanceKm: obj.distanceKm,
    runningDays: obj.runningDays || [],
    type: obj.type,
    baseFare: obj.baseFare,
    featured: Boolean(obj.featured),
    active: obj.active !== false,
    amenities: obj.amenities || [],
    classes: (obj.classes || []).map((c) => ({
      code: c.code,
      name: c.name,
      fare: c.fare,
      totalSeats: c.totalSeats,
      availableSeats: c.availableSeats,
    })),
    schedule: (obj.schedule || []).map((s) => ({
      station: s.station,
      code: s.code,
      arrivalTime: s.arrivalTime,
      departureTime: s.departureTime,
      day: s.day,
      distanceKm: s.distanceKm,
      platform: s.platform,
    })),
    createdAt: typeof obj.createdAt === 'string' ? obj.createdAt : new Date().toISOString(),
    updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : new Date().toISOString(),
  };
}

function toPlainUser(doc: Record<string, unknown>): UserRecord {
  const obj = doc as unknown as UserRecord;
  return {
    id: obj.id,
    name: obj.name,
    email: obj.email,
    mobile: obj.mobile,
    passwordHash: obj.passwordHash,
    role: obj.role,
    active: obj.active !== false,
    createdAt: typeof obj.createdAt === 'string' ? obj.createdAt : new Date().toISOString(),
  };
}

function toPlainBooking(doc: Record<string, unknown>): BookingRecord {
  const obj = doc as unknown as BookingRecord;
  const plain: BookingRecord = {
    id: obj.id,
    pnr: obj.pnr,
    userId: obj.userId,
    userName: obj.userName,
    userEmail: obj.userEmail,
    trainId: obj.trainId,
    trainName: obj.trainName,
    trainNumber: obj.trainNumber,
    source: obj.source,
    sourceCode: obj.sourceCode,
    destination: obj.destination,
    destinationCode: obj.destinationCode,
    departureTime: obj.departureTime,
    arrivalTime: obj.arrivalTime,
    duration: obj.duration,
    journeyDate: obj.journeyDate,
    coachClass: obj.coachClass,
    coachClassName: obj.coachClassName,
    passengers: obj.passengers || [],
    seatNumbers: obj.seatNumbers || [],
    farePerPassenger: obj.farePerPassenger,
    baseAmount: obj.baseAmount,
    serviceCharge: obj.serviceCharge,
    totalFare: obj.totalFare,
    status: obj.status,
    bookedAt: obj.bookedAt,
    cancelledAt: obj.cancelledAt,
    cancellationReason: obj.cancellationReason,
    cancellationFee: obj.cancellationFee,
    estimatedRefund: obj.estimatedRefund,
  };
  plain.status = computeBookingStatus(plain);
  return plain;
}

export async function hasAdminAccount(): Promise<boolean> {
  if (cleanText(process.env.ADMIN_EMAIL) && cleanText(process.env.ADMIN_PASSWORD)) {
    return true;
  }
  if (usingMongo) {
    const count = await UserModel.countDocuments({ role: 'admin' });
    return count > 0;
  }
  const snap = readSnapshot();
  return snap.users.some((u) => u.role === 'admin');
}

export async function findUserByEmail(email: string): Promise<UserRecord | null> {
  const normalized = cleanText(email).toLowerCase();
  if (!normalized) return null;
  if (usingMongo) {
    const doc = await UserModel.findOne({ email: normalized }).lean();
    return doc ? toPlainUser(doc as Record<string, unknown>) : null;
  }
  const snap = readSnapshot();
  return snap.users.find((u) => u.email.toLowerCase() === normalized) || null;
}

export async function findUserById(id: string): Promise<UserRecord | null> {
  const cleanId = cleanText(id);
  if (!cleanId) return null;
  if (usingMongo) {
    const doc = await UserModel.findOne({ id: cleanId }).lean();
    return doc ? toPlainUser(doc as Record<string, unknown>) : null;
  }
  const snap = readSnapshot();
  return snap.users.find((u) => u.id === cleanId) || null;
}

export async function createUserRecord(input: {
  name: string;
  email: string;
  mobile: string;
  passwordHash: string;
  role: UserRole;
}): Promise<UserRecord> {
  return runAtomic(async () => {
    const email = input.email.trim().toLowerCase();
    const record: UserRecord = {
      id: `usr-${crypto.randomUUID().slice(0, 8)}`,
      name: input.name.trim(),
      email,
      mobile: input.mobile.trim(),
      passwordHash: input.passwordHash,
      role: input.role,
      active: true,
      createdAt: new Date().toISOString(),
    };
    if (usingMongo) {
      const exists = await UserModel.findOne({ email }).lean();
      if (exists) throw new Error('An account with this email already exists.');
      await UserModel.create(record);
      return record;
    }
    const snap = readSnapshot();
    if (snap.users.some((u) => u.email.toLowerCase() === email)) {
      throw new Error('An account with this email already exists.');
    }
    snap.users.push(record);
    writeSnapshot(snap);
    return record;
  });
}

export async function setupFirstAdminAtomically(input: {
  name: string;
  email: string;
  mobile: string;
  passwordHash: string;
}): Promise<UserRecord> {
  return runAtomic(async () => {
    if (cleanText(process.env.ADMIN_EMAIL) && cleanText(process.env.ADMIN_PASSWORD)) {
      throw new Error('Administrator account is already configured via environment settings.');
    }
    const email = input.email.trim().toLowerCase();
    const record: UserRecord = {
      id: `usr-${crypto.randomUUID().slice(0, 8)}`,
      name: input.name.trim(),
      email,
      mobile: input.mobile.trim(),
      passwordHash: input.passwordHash,
      role: 'admin',
      active: true,
      createdAt: new Date().toISOString(),
    };
    if (usingMongo) {
      const adminExists = await UserModel.countDocuments({ role: 'admin' });
      if (adminExists > 0) {
        throw new Error('First-run admin setup has already been completed.');
      }
      const emailExists = await UserModel.findOne({ email }).lean();
      if (emailExists) {
        throw new Error('An account with this email already exists.');
      }
      await UserModel.create(record);
      return record;
    }
    const snap = readSnapshot();
    if (snap.users.some((u) => u.role === 'admin')) {
      throw new Error('First-run admin setup has already been completed.');
    }
    if (snap.users.some((u) => u.email.toLowerCase() === email)) {
      throw new Error('An account with this email already exists.');
    }
    snap.users.push(record);
    writeSnapshot(snap);
    return record;
  });
}

export async function updateUserRecord(
  id: string,
  updates: Partial<Pick<UserRecord, 'name' | 'mobile' | 'role' | 'active' | 'passwordHash'>>
): Promise<UserRecord | null> {
  return runAtomic(async () => {
    if (usingMongo) {
      const doc = await UserModel.findOneAndUpdate({ id }, { $set: updates }, { new: true }).lean();
      return doc ? toPlainUser(doc as Record<string, unknown>) : null;
    }
    const snap = readSnapshot();
    const idx = snap.users.findIndex((u) => u.id === id);
    if (idx === -1) return null;
    snap.users[idx] = { ...snap.users[idx], ...updates };
    writeSnapshot(snap);
    return snap.users[idx];
  });
}

export async function listUsers(search?: string): Promise<UserRecord[]> {
  const q = cleanText(search).toLowerCase();
  let users: UserRecord[];
  if (usingMongo) {
    const docs = await UserModel.find().sort({ createdAt: -1 }).lean();
    users = docs.map((d) => toPlainUser(d as Record<string, unknown>));
  } else {
    users = [...readSnapshot().users].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  if (!q) return users;
  return users.filter(
    (u) =>
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.mobile.toLowerCase().includes(q) ||
      u.role.toLowerCase().includes(q)
  );
}

export async function listTrains(filters?: {
  source?: string;
  destination?: string;
  coachClass?: string;
  sortBy?: string;
  date?: string;
  featuredOnly?: boolean;
  includeInactive?: boolean;
}): Promise<TrainRecord[]> {
  let trains: TrainRecord[];
  if (usingMongo) {
    const docs = await TrainModel.find().sort({ trainNumber: 1 }).lean();
    trains = docs.map((d) => toPlainTrain(d as Record<string, unknown>));
  } else {
    trains = [...readSnapshot().trains].sort((a, b) => a.trainNumber.localeCompare(b.trainNumber));
  }

  if (!filters?.includeInactive) {
    trains = trains.filter((t) => t.active);
  }
  if (filters?.featuredOnly) {
    trains = trains.filter((t) => t.featured);
  }

  const src = cleanText(filters?.source).toLowerCase();
  const dst = cleanText(filters?.destination).toLowerCase();
  if (src) {
    trains = trains.filter((t) => {
      const matchEndpoints =
        t.source.toLowerCase().includes(src) || t.sourceCode.toLowerCase().includes(src);
      const matchStops = t.schedule.some(
        (s) => s.station.toLowerCase().includes(src) || s.code.toLowerCase().includes(src)
      );
      return matchEndpoints || matchStops;
    });
  }
  if (dst) {
    trains = trains.filter((t) => {
      const matchEndpoints =
        t.destination.toLowerCase().includes(dst) || t.destinationCode.toLowerCase().includes(dst);
      const matchStops = t.schedule.some(
        (s) => s.station.toLowerCase().includes(dst) || s.code.toLowerCase().includes(dst)
      );
      return matchEndpoints || matchStops;
    });
  }
  if (src && dst) {
    trains = trains.filter((t) => {
      const sIdx = t.schedule.findIndex(
        (s) => s.station.toLowerCase().includes(src) || s.code.toLowerCase().includes(src)
      );
      const dIdx = t.schedule.findIndex(
        (s) => s.station.toLowerCase().includes(dst) || s.code.toLowerCase().includes(dst)
      );
      if (sIdx !== -1 && dIdx !== -1) return sIdx < dIdx;
      return (
        (t.source.toLowerCase().includes(src) || t.sourceCode.toLowerCase().includes(src)) &&
        (t.destination.toLowerCase().includes(dst) || t.destinationCode.toLowerCase().includes(dst))
      );
    });
  }

  const coach = cleanText(filters?.coachClass).toUpperCase();
  if (coach && ['1A', '2A', '3A', 'SL', '2S'].includes(coach)) {
    trains = trains.filter((t) => t.classes.some((c) => c.code === coach && c.availableSeats > 0));
  }

  const dateStr = normalizeDateStr(cleanText(filters?.date));
  if (dateStr) {
    const weekdayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const dayIdx = new Date(`${dateStr}T00:00:00`).getDay();
    const targetDay = weekdayNames[dayIdx];
    if (targetDay) {
      trains = trains.filter(
        (t) => !Array.isArray(t.runningDays) || t.runningDays.length === 0 || t.runningDays.includes(targetDay)
      );
    }
  }

  const sortBy = cleanText(filters?.sortBy);
  if (sortBy === 'fare-asc') {
    trains.sort((a, b) => a.baseFare - b.baseFare);
  } else if (sortBy === 'fare-desc') {
    trains.sort((a, b) => b.baseFare - a.baseFare);
  } else if (sortBy === 'departure-asc') {
    trains.sort((a, b) => parseMinutesFromTime(a.departureTime) - parseMinutesFromTime(b.departureTime));
  } else if (sortBy === 'departure-desc') {
    trains.sort((a, b) => parseMinutesFromTime(b.departureTime) - parseMinutesFromTime(a.departureTime));
  }

  return trains;
}

export async function getTrainById(id: string): Promise<TrainRecord | null> {
  const cleanId = cleanText(id);
  if (!cleanId) return null;
  if (usingMongo) {
    const doc = await TrainModel.findOne({ id: cleanId }).lean();
    return doc ? toPlainTrain(doc as Record<string, unknown>) : null;
  }
  const snap = readSnapshot();
  return snap.trains.find((t) => t.id === cleanId) || null;
}

export async function createTrainRecord(payload: {
  trainName: string;
  trainNumber: string;
  source: string;
  sourceCode: string;
  destination: string;
  destinationCode: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  distanceKm: number;
  runningDays: string[];
  type: string;
  baseFare: number;
  featured: boolean;
  active: boolean;
  amenities: string[];
  classes: CoachClass[];
  schedule: ScheduleStop[];
}): Promise<TrainRecord> {
  return runAtomic(async () => {
    const now = new Date().toISOString();
    const record: TrainRecord = {
      id: `trn-${crypto.randomUUID().slice(0, 8)}`,
      ...payload,
      sourceCode: payload.sourceCode.toUpperCase(),
      destinationCode: payload.destinationCode.toUpperCase(),
      createdAt: now,
      updatedAt: now,
    };
    if (usingMongo) {
      const exists = await TrainModel.findOne({ trainNumber: record.trainNumber }).lean();
      if (exists) throw new Error('A train with this train number already exists.');
      await TrainModel.create(record);
      await TrainScheduleModel.create(buildScheduleRecord(record));
      return record;
    }
    const snap = readSnapshot();
    if (snap.trains.some((t) => t.trainNumber === record.trainNumber)) {
      throw new Error('A train with this train number already exists.');
    }
    snap.trains.push(record);
    snap.schedules.push(buildScheduleRecord(record));
    writeSnapshot(snap);
    return record;
  });
}

export async function updateTrainRecord(
  id: string,
  updates: Partial<Omit<TrainRecord, 'id' | 'createdAt'>>
): Promise<TrainRecord | null> {
  return runAtomic(async () => {
    const now = new Date().toISOString();
    if (usingMongo) {
      const doc = await TrainModel.findOneAndUpdate(
        { id },
        { $set: { ...updates, updatedAt: now } },
        { new: true }
      ).lean();
      if (!doc) return null;
      const plain = toPlainTrain(doc as Record<string, unknown>);
      const sched = buildScheduleRecord(plain);
      await TrainScheduleModel.findOneAndUpdate(
        { trainId: plain.id },
        { $set: sched },
        { upsert: true }
      );
      return plain;
    }
    const snap = readSnapshot();
    const idx = snap.trains.findIndex((t) => t.id === id);
    if (idx === -1) return null;
    snap.trains[idx] = { ...snap.trains[idx], ...updates, updatedAt: now };
    const sched = buildScheduleRecord(snap.trains[idx]);
    const sIdx = snap.schedules.findIndex((s) => s.trainId === id);
    if (sIdx === -1) snap.schedules.push(sched);
    else snap.schedules[sIdx] = sched;
    writeSnapshot(snap);
    return snap.trains[idx];
  });
}

export async function deleteTrainRecord(id: string): Promise<boolean> {
  return runAtomic(async () => {
    if (usingMongo) {
      const res = await TrainModel.deleteOne({ id });
      await TrainScheduleModel.deleteOne({ trainId: id });
      return res.deletedCount > 0;
    }
    const snap = readSnapshot();
    const before = snap.trains.length;
    snap.trains = snap.trains.filter((t) => t.id !== id);
    snap.schedules = snap.schedules.filter((s) => s.trainId !== id);
    if (snap.trains.length === before) return false;
    writeSnapshot(snap);
    return true;
  });
}

export async function createBookingAtomic(input: {
  userId: string;
  userName: string;
  userEmail: string;
  trainId: string;
  journeyDate: string;
  coachClass: CoachCode;
  passengers: Array<{
    fullName: string;
    age: number;
    gender: 'Male' | 'Female' | 'Other';
    berthPreference: Passenger['berthPreference'];
  }>;
}): Promise<BookingRecord> {
  return runAtomic(async () => {
    const journeyDate = normalizeDateStr(input.journeyDate);
    if (!journeyDate) {
      throw new Error('Please provide a valid journey date (YYYY-MM-DD).');
    }
    const passengerCount = input.passengers.length;
    if (passengerCount < 1 || passengerCount > 6) {
      throw new Error('You can book between 1 and 6 passengers per ticket.');
    }

    if (usingMongo) {
      const updatedTrainDoc = await TrainModel.findOneAndUpdate(
        {
          id: input.trainId,
          active: true,
          classes: {
            $elemMatch: {
              code: input.coachClass,
              availableSeats: { $gte: passengerCount },
            },
          },
        },
        { $inc: { 'classes.$.availableSeats': -passengerCount } },
        { new: false }
      ).lean();

      if (!updatedTrainDoc) {
        throw new Error('Insufficient seats available in the selected coach class.');
      }

      const trainBefore = toPlainTrain(updatedTrainDoc as Record<string, unknown>);
      const cls = trainBefore.classes.find((c) => c.code === input.coachClass);
      if (!cls) {
        throw new Error('Selected coach class is not available on this train.');
      }

      const seatLabels = allocateSeatLabels(input.coachClass, cls.availableSeats, cls.totalSeats, passengerCount);
      const passengers: Passenger[] = input.passengers.map((p, idx) => ({
        fullName: p.fullName.trim(),
        age: p.age,
        gender: p.gender,
        berthPreference: p.berthPreference || 'No Preference',
        seatNumber: seatLabels[idx],
      }));

      const farePerPassenger = cls.fare;
      const baseAmount = farePerPassenger * passengerCount;
      const serviceCharge = Math.round(passengerCount * 45 + baseAmount * 0.025);
      const totalFare = baseAmount + serviceCharge;
      const pnr = `RR${String(Math.floor(10000000 + crypto.randomInt(89999999)))}`;

      const booking: BookingRecord = {
        id: `bkg-${crypto.randomUUID().slice(0, 8)}`,
        pnr,
        userId: input.userId,
        userName: input.userName,
        userEmail: input.userEmail,
        trainId: trainBefore.id,
        trainName: trainBefore.trainName,
        trainNumber: trainBefore.trainNumber,
        source: trainBefore.source,
        sourceCode: trainBefore.sourceCode,
        destination: trainBefore.destination,
        destinationCode: trainBefore.destinationCode,
        departureTime: trainBefore.departureTime,
        arrivalTime: trainBefore.arrivalTime,
        duration: trainBefore.duration,
        journeyDate,
        coachClass: input.coachClass,
        coachClassName: COACH_CLASS_LABELS[input.coachClass],
        passengers,
        seatNumbers: seatLabels,
        farePerPassenger,
        baseAmount,
        serviceCharge,
        totalFare,
        status: 'Confirmed',
        bookedAt: new Date().toISOString(),
      };

      await BookingModel.create(booking);
      await PaymentModel.create(buildPaymentRecord(booking));
      return booking;
    }

    const snap = readSnapshot();
    const train = snap.trains.find((t) => t.id === input.trainId && t.active);
    if (!train) {
      throw new Error('Selected train could not be found or is currently inactive.');
    }
    const cls = train.classes.find((c) => c.code === input.coachClass);
    if (!cls) {
      throw new Error('Selected coach class is not offered on this train.');
    }
    if (cls.availableSeats < passengerCount) {
      throw new Error(
        `Only ${cls.availableSeats} seat${cls.availableSeats === 1 ? '' : 's'} remain in ${COACH_CLASS_LABELS[input.coachClass]}.`
      );
    }

    const seatLabels = allocateSeatLabels(input.coachClass, cls.availableSeats, cls.totalSeats, passengerCount);
    cls.availableSeats -= passengerCount;
    train.updatedAt = new Date().toISOString();

    const passengers: Passenger[] = input.passengers.map((p, idx) => ({
      fullName: p.fullName.trim(),
      age: p.age,
      gender: p.gender,
      berthPreference: p.berthPreference || 'No Preference',
      seatNumber: seatLabels[idx],
    }));

    const farePerPassenger = cls.fare;
    const baseAmount = farePerPassenger * passengerCount;
    const serviceCharge = Math.round(passengerCount * 45 + baseAmount * 0.025);
    const totalFare = baseAmount + serviceCharge;

    snap.pnrCounter += 1;
    const pnr = `RR${snap.pnrCounter}`;

    const booking: BookingRecord = {
      id: `bkg-${crypto.randomUUID().slice(0, 8)}`,
      pnr,
      userId: input.userId,
      userName: input.userName,
      userEmail: input.userEmail,
      trainId: train.id,
      trainName: train.trainName,
      trainNumber: train.trainNumber,
      source: train.source,
      sourceCode: train.sourceCode,
      destination: train.destination,
      destinationCode: train.destinationCode,
      departureTime: train.departureTime,
      arrivalTime: train.arrivalTime,
      duration: train.duration,
      journeyDate,
      coachClass: input.coachClass,
      coachClassName: COACH_CLASS_LABELS[input.coachClass],
      passengers,
      seatNumbers: seatLabels,
      farePerPassenger,
      baseAmount,
      serviceCharge,
      totalFare,
      status: 'Confirmed',
      bookedAt: new Date().toISOString(),
    };

    snap.bookings.unshift(booking);
    snap.payments.unshift(buildPaymentRecord(booking));
    writeSnapshot(snap);
    return booking;
  });
}

export async function listBookings(filters?: {
  userId?: string;
  pnr?: string;
  date?: string;
  status?: string;
}): Promise<BookingRecord[]> {
  let bookings: BookingRecord[];
  if (usingMongo) {
    const docs = await BookingModel.find().sort({ bookedAt: -1 }).lean();
    bookings = docs.map((d) => toPlainBooking(d as Record<string, unknown>));
  } else {
    bookings = readSnapshot().bookings.map((b) => ({
      ...b,
      status: computeBookingStatus(b),
    }));
  }

  if (filters?.userId) {
    bookings = bookings.filter((b) => b.userId === filters.userId);
  }
  const pnr = cleanText(filters?.pnr).toUpperCase();
  if (pnr) {
    bookings = bookings.filter((b) => b.pnr.toUpperCase().includes(pnr));
  }
  const date = cleanText(filters?.date);
  if (date) {
    bookings = bookings.filter((b) => b.journeyDate === date);
  }
  const status = cleanText(filters?.status);
  if (status && ['Confirmed', 'Cancelled', 'Completed'].includes(status)) {
    bookings = bookings.filter((b) => b.status === status);
  }

  return bookings;
}

export async function getBookingByPnr(pnr: string): Promise<BookingRecord | null> {
  const cleanPnr = cleanText(pnr).toUpperCase();
  if (!cleanPnr) return null;
  if (usingMongo) {
    const doc = await BookingModel.findOne({ pnr: cleanPnr }).lean();
    return doc ? toPlainBooking(doc as Record<string, unknown>) : null;
  }
  const snap = readSnapshot();
  const found = snap.bookings.find((b) => b.pnr.toUpperCase() === cleanPnr);
  return found ? { ...found, status: computeBookingStatus(found) } : null;
}

export async function cancelBookingAtomic(input: {
  pnr: string;
  requesterId: string;
  requesterRole: UserRole;
  reason: string;
}): Promise<BookingRecord> {
  return runAtomic(async () => {
    const cleanPnr = cleanText(input.pnr).toUpperCase();
    const reason = cleanText(input.reason) || 'Cancelled by passenger';
    const today = new Date().toISOString().slice(0, 10);

    if (usingMongo) {
      const bookingDoc = await BookingModel.findOne({ pnr: cleanPnr }).lean();
      if (!bookingDoc) throw new Error('Booking not found for that PNR.');
      const booking = toPlainBooking(bookingDoc as Record<string, unknown>);
      if (input.requesterRole !== 'admin' && booking.userId !== input.requesterId) {
        throw new Error('You can only cancel your own bookings.');
      }
      if (booking.status === 'Cancelled') {
        throw new Error('This booking has already been cancelled.');
      }
      if (booking.journeyDate < today) {
        throw new Error('Completed or past journeys cannot be cancelled.');
      }

      const policy = calculateCancellationPolicy(booking.totalFare, booking.journeyDate);
      const cancelledAt = new Date().toISOString();
      const seatCount = booking.passengers.length;

      const updatedDoc = await BookingModel.findOneAndUpdate(
        { pnr: cleanPnr, status: { $ne: 'Cancelled' } },
        {
          $set: {
            status: 'Cancelled',
            cancelledAt,
            cancellationReason: reason,
            cancellationFee: policy.cancellationFee,
            estimatedRefund: policy.estimatedRefund,
          },
        },
        { new: true }
      ).lean();

      if (!updatedDoc) {
        throw new Error('This booking has already been cancelled.');
      }

      await TrainModel.updateOne(
        { id: booking.trainId, 'classes.code': booking.coachClass },
        { $inc: { 'classes.$.availableSeats': seatCount } }
      );

      await PaymentModel.updateOne(
        { pnr: cleanPnr },
        {
          $set: {
            status: 'Refund_Pending_Policy',
            cancellationFee: policy.cancellationFee,
            estimatedRefund: policy.estimatedRefund,
            note: 'Estimated refund recorded per cancellation policy (no live payment gateway transfer).',
            updatedAt: cancelledAt,
          },
        }
      );

      return toPlainBooking(updatedDoc as Record<string, unknown>);
    }

    const snap = readSnapshot();
    const booking = snap.bookings.find((b) => b.pnr.toUpperCase() === cleanPnr);
    if (!booking) throw new Error('Booking not found for that PNR.');
    if (input.requesterRole !== 'admin' && booking.userId !== input.requesterId) {
      throw new Error('You can only cancel your own bookings.');
    }
    if (booking.status === 'Cancelled') {
      throw new Error('This booking has already been cancelled.');
    }
    if (booking.journeyDate < today) {
      throw new Error('Completed or past journeys cannot be cancelled.');
    }

    const policy = calculateCancellationPolicy(booking.totalFare, booking.journeyDate);
    booking.status = 'Cancelled';
    booking.cancelledAt = new Date().toISOString();
    booking.cancellationReason = reason;
    booking.cancellationFee = policy.cancellationFee;
    booking.estimatedRefund = policy.estimatedRefund;

    const train = snap.trains.find((t) => t.id === booking.trainId);
    if (train) {
      const cls = train.classes.find((c) => c.code === booking.coachClass);
      if (cls) {
        cls.availableSeats = Math.min(cls.totalSeats, cls.availableSeats + booking.passengers.length);
      }
      train.updatedAt = new Date().toISOString();
    }

    const payment = snap.payments.find((p) => p.pnr.toUpperCase() === cleanPnr);
    if (payment) {
      payment.status = 'Refund_Pending_Policy';
      payment.cancellationFee = policy.cancellationFee;
      payment.estimatedRefund = policy.estimatedRefund;
      payment.note = 'Estimated refund recorded per cancellation policy (no live payment gateway transfer).';
      payment.updatedAt = booking.cancelledAt;
    }

    writeSnapshot(snap);
    return { ...booking };
  });
}

export async function createContactMessage(input: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<ContactMessageRecord> {
  return runAtomic(async () => {
    const record: ContactMessageRecord = {
      id: `msg-${crypto.randomUUID().slice(0, 8)}`,
      name: input.name.trim(),
      email: input.email.trim(),
      subject: input.subject.trim(),
      message: input.message.trim(),
      createdAt: new Date().toISOString(),
    };
    if (usingMongo) {
      await ContactMessageModel.create(record);
      return record;
    }
    const snap = readSnapshot();
    snap.messages.unshift(record);
    writeSnapshot(snap);
    return record;
  });
}

export async function getAdminAnalytics(): Promise<AdminAnalytics> {
  const [users, trains, bookings] = await Promise.all([
    listUsers(),
    listTrains({ includeInactive: true }),
    listBookings(),
  ]);

  const confirmedBookings = bookings.filter((b) => b.status === 'Confirmed').length;
  const cancelledBookings = bookings.filter((b) => b.status === 'Cancelled').length;
  const completedBookings = bookings.filter((b) => b.status === 'Completed').length;
  const totalAvailableSeats = trains.reduce(
    (sum, t) => sum + t.classes.reduce((cs, c) => cs + c.availableSeats, 0),
    0
  );
  const totalRevenue = bookings
    .filter((b) => b.status !== 'Cancelled')
    .reduce((sum, b) => sum + b.totalFare, 0);

  const classMap = new Map<string, { count: number; revenue: number }>();
  (['1A', '2A', '3A', 'SL', '2S'] as CoachCode[]).forEach((code) =>
    classMap.set(code, { count: 0, revenue: 0 })
  );
  bookings.forEach((b) => {
    const prev = classMap.get(b.coachClass) || { count: 0, revenue: 0 };
    classMap.set(b.coachClass, {
      count: prev.count + 1,
      revenue: prev.revenue + (b.status !== 'Cancelled' ? b.totalFare : 0),
    });
  });

  const routeMap = new Map<string, { bookings: number; revenue: number }>();
  bookings.forEach((b) => {
    const key = `${b.sourceCode} → ${b.destinationCode}`;
    const prev = routeMap.get(key) || { bookings: 0, revenue: 0 };
    routeMap.set(key, {
      bookings: prev.bookings + 1,
      revenue: prev.revenue + (b.status !== 'Cancelled' ? b.totalFare : 0),
    });
  });

  const monthMap = new Map<string, { confirmed: number; cancelled: number }>();
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  bookings.forEach((b) => {
    const d = new Date(b.bookedAt);
    const key = `${months[d.getMonth()]} ${String(d.getFullYear()).slice(-2)}`;
    const prev = monthMap.get(key) || { confirmed: 0, cancelled: 0 };
    if (b.status === 'Cancelled') prev.cancelled += 1;
    else prev.confirmed += 1;
    monthMap.set(key, prev);
  });

  const trainAvailability = trains.map((t) => {
    const avail = t.classes.reduce((s, c) => s + c.availableSeats, 0);
    const total = t.classes.reduce((s, c) => s + c.totalSeats, 0);
    const occupancyPct = total > 0 ? Math.round(((total - avail) / total) * 100) : 0;
    return {
      trainNumber: t.trainNumber,
      trainName: t.trainName,
      route: `${t.sourceCode} → ${t.destinationCode}`,
      availableSeats: avail,
      totalSeats: total,
      occupancyPct,
    };
  });

  return {
    totalUsers: users.length,
    totalTrains: trains.length,
    activeTrains: trains.filter((t) => t.active).length,
    totalBookings: bookings.length,
    confirmedBookings,
    cancelledBookings,
    completedBookings,
    totalAvailableSeats,
    totalRevenue,
    bookingsByClass: Array.from(classMap.entries()).map(([coachClass, val]) => ({
      coachClass,
      count: val.count,
      revenue: val.revenue,
    })),
    bookingsByStatus: [
      { status: 'Confirmed', count: confirmedBookings },
      { status: 'Completed', count: completedBookings },
      { status: 'Cancelled', count: cancelledBookings },
    ],
    popularRoutes: Array.from(routeMap.entries())
      .map(([route, val]) => ({ route, bookings: val.bookings, revenue: val.revenue }))
      .sort((a, b) => b.bookings - a.bookings)
      .slice(0, 6),
    monthlyBookings: Array.from(monthMap.entries()).map(([month, val]) => ({
      month,
      confirmed: val.confirmed,
      cancelled: val.cancelled,
    })),
    recentBookings: bookings.slice(0, 8),
    trainAvailability,
  };
}

function toPlainSchedule(doc: Record<string, unknown>): TrainScheduleRecord {
  const obj = doc as unknown as TrainScheduleRecord;
  return {
    id: obj.id,
    trainId: obj.trainId,
    trainNumber: obj.trainNumber,
    trainName: obj.trainName,
    source: obj.source,
    sourceCode: obj.sourceCode,
    destination: obj.destination,
    destinationCode: obj.destinationCode,
    runningDays: obj.runningDays || [],
    stops: obj.stops || [],
    updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : new Date().toISOString(),
  };
}

function toPlainPayment(doc: Record<string, unknown>): PaymentRecord {
  const obj = doc as unknown as PaymentRecord;
  return {
    id: obj.id,
    paymentId: obj.paymentId,
    bookingId: obj.bookingId,
    pnr: obj.pnr,
    userId: obj.userId,
    userName: obj.userName,
    userEmail: obj.userEmail,
    baseAmount: obj.baseAmount,
    serviceCharge: obj.serviceCharge,
    amount: obj.amount,
    currency: 'INR',
    method: 'Booking Ledger',
    status: obj.status,
    transactionRef: obj.transactionRef,
    cancellationFee: obj.cancellationFee,
    estimatedRefund: obj.estimatedRefund,
    note: obj.note,
    createdAt: obj.createdAt,
    updatedAt: obj.updatedAt,
  };
}

export async function listSchedules(trainNumber?: string): Promise<TrainScheduleRecord[]> {
  const q = cleanText(trainNumber);
  let schedules: TrainScheduleRecord[];
  if (usingMongo) {
    const docs = await TrainScheduleModel.find().sort({ trainNumber: 1 }).lean();
    schedules = docs.map((d) => toPlainSchedule(d as Record<string, unknown>));
  } else {
    schedules = [...readSnapshot().schedules].sort((a, b) => a.trainNumber.localeCompare(b.trainNumber));
  }
  if (!q) return schedules;
  return schedules.filter((s) => s.trainNumber === q || s.trainId === q);
}

export async function getScheduleByTrainId(trainId: string): Promise<TrainScheduleRecord | null> {
  const cleanId = cleanText(trainId);
  if (!cleanId) return null;
  if (usingMongo) {
    const doc = await TrainScheduleModel.findOne({ trainId: cleanId }).lean();
    return doc ? toPlainSchedule(doc as Record<string, unknown>) : null;
  }
  return readSnapshot().schedules.find((s) => s.trainId === cleanId) || null;
}

export async function listPayments(filters?: {
  userId?: string;
  pnr?: string;
  status?: string;
}): Promise<PaymentRecord[]> {
  let payments: PaymentRecord[];
  if (usingMongo) {
    const docs = await PaymentModel.find().sort({ createdAt: -1 }).lean();
    payments = docs.map((d) => toPlainPayment(d as Record<string, unknown>));
  } else {
    payments = [...readSnapshot().payments];
  }
  if (filters?.userId) {
    payments = payments.filter((p) => p.userId === filters.userId);
  }
  const pnr = cleanText(filters?.pnr).toUpperCase();
  if (pnr) {
    payments = payments.filter((p) => p.pnr.toUpperCase().includes(pnr));
  }
  const status = cleanText(filters?.status);
  if (status && ['Recorded', 'Refund_Pending_Policy', 'Completed'].includes(status)) {
    payments = payments.filter((p) => p.status === status);
  }
  return payments;
}

export async function getPaymentByPnr(pnr: string): Promise<PaymentRecord | null> {
  const cleanPnr = cleanText(pnr).toUpperCase();
  if (!cleanPnr) return null;
  if (usingMongo) {
    const doc = await PaymentModel.findOne({ pnr: cleanPnr }).lean();
    return doc ? toPlainPayment(doc as Record<string, unknown>) : null;
  }
  return readSnapshot().payments.find((p) => p.pnr.toUpperCase() === cleanPnr) || null;
}
