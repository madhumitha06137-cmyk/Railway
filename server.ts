import 'dotenv/config';
import path from 'path';
import fs from 'fs';
import express from 'express';
import cors from 'cors';
import { createServer as createViteServer } from 'vite';
import {
  authenticate,
  hashPassword,
  requireAdmin,
  sanitizeUser,
  signToken,
  verifyPassword,
  type AuthenticatedRequest,
} from './server/auth';
import { COACH_CLASS_LABELS, POPULAR_STATIONS } from './server/seedData';
import {
  calculateCancellationPolicy,
  cancelBookingAtomic,
  createBookingAtomic,
  createContactMessage,
  createTrainRecord,
  createUserRecord,
  deleteTrainRecord,
  findUserByEmail,
  findUserById,
  getAdminAnalytics,
  getBookingByPnr,
  getPaymentByPnr,
  getScheduleByTrainId,
  getTrainById,
  hasAdminAccount,
  initDatabase,
  isMongoConnected,
  listBookings,
  listPayments,
  listSchedules,
  listTrains,
  listUsers,
  setupFirstAdminAtomically,
  updateTrainRecord,
  updateUserRecord,
} from './server/store';
import type { CoachClass, CoachCode, ScheduleStop } from './server/types';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.disable('x-powered-by');

// Basic security headers for API responses
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Scoped CORS (allow same-origin and configured APP_URL without wildcard credentials)
const allowedOrigins = new Set<string>();
if (process.env.APP_URL) {
  allowedOrigins.add(process.env.APP_URL.replace(/\/$/, ''));
}
app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      if (allowedOrigins.has(origin) || /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json({ limit: '1mb' }));

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidMobile(mobile: string): boolean {
  const digits = mobile.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

function sanitizeCoachClasses(input: unknown): CoachClass[] {
  if (!Array.isArray(input) || input.length === 0) {
    throw new Error('At least one coach class is required.');
  }
  const validCodes: CoachCode[] = ['1A', '2A', '3A', 'SL', '2S'];
  return input.map((item) => {
    const raw = item as Record<string, unknown>;
    const code = String(raw.code || '').toUpperCase() as CoachCode;
    if (!validCodes.includes(code)) {
      throw new Error(`Invalid coach class code: ${code}`);
    }
    const fare = Number(raw.fare);
    const totalSeats = Number(raw.totalSeats);
    const availableSeats = raw.availableSeats !== undefined ? Number(raw.availableSeats) : totalSeats;
    if (!Number.isFinite(fare) || fare < 0) throw new Error(`Invalid fare for class ${code}.`);
    if (!Number.isInteger(totalSeats) || totalSeats < 1) throw new Error(`Invalid total seats for class ${code}.`);
    if (!Number.isInteger(availableSeats) || availableSeats < 0 || availableSeats > totalSeats) {
      throw new Error(`Available seats for class ${code} must be between 0 and ${totalSeats}.`);
    }
    return {
      code,
      name: COACH_CLASS_LABELS[code],
      fare: Math.round(fare),
      totalSeats,
      availableSeats,
    };
  });
}

function sanitizeSchedule(input: unknown): ScheduleStop[] {
  if (!Array.isArray(input)) return [];
  return input
    .map((item, idx) => {
      const raw = item as Record<string, unknown>;
      return {
        station: String(raw.station || '').trim(),
        code: String(raw.code || '').trim().toUpperCase(),
        arrivalTime: String(raw.arrivalTime || (idx === 0 ? 'Origin' : '00:00')).trim(),
        departureTime: String(raw.departureTime || 'Terminus').trim(),
        day: Math.max(1, Math.floor(Number(raw.day) || 1)),
        distanceKm: Math.max(0, Math.round(Number(raw.distanceKm) || 0)),
        platform: String(raw.platform || '1').trim(),
      };
    })
    .filter((s) => s.station.length > 0 && s.code.length > 0);
}

// ==========================================
// SYSTEM & METADATA
// ==========================================
app.get('/api/health', async (_req, res) => {
  res.json({
    ok: true,
    databaseMode: isMongoConnected() ? 'mongodb' : 'persistent-local-store',
    collections: ['users', 'trains', 'trainschedules', 'bookings', 'payments'],
    stations: POPULAR_STATIONS,
  });
});

app.get('/api/stations', (_req, res) => {
  res.json({ stations: POPULAR_STATIONS });
});

// ==========================================
// AUTHENTICATION ROUTES
// ==========================================
app.get('/api/auth/setup-status', async (_req, res) => {
  try {
    const adminConfigured = await hasAdminAccount();
    res.json({ adminConfigured });
  } catch {
    res.status(500).json({ error: 'Unable to verify setup status.' });
  }
});

app.post('/api/auth/setup-admin', async (req, res) => {
  try {
    const body = req.body as Record<string, unknown>;
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const mobile = String(body.mobile || '').trim();
    const password = String(body.password || '');

    if (name.length < 2) {
      res.status(400).json({ error: 'Please enter the administrator full name.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (!isValidMobile(mobile)) {
      res.status(400).json({ error: 'Please enter a valid mobile number.' });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({ error: 'Password must be at least 6 characters long.' });
      return;
    }

    const passwordHash = await hashPassword(password);
    const admin = await setupFirstAdminAtomically({ name, email, mobile, passwordHash });
    const token = signToken(admin);
    res.status(201).json({ user: sanitizeUser(admin), token });
  } catch (err) {
    res.status(409).json({ error: err instanceof Error ? err.message : 'Unable to complete admin setup.' });
  }
});

app.post('/api/auth/register', async (req, res) => {
  try {
    const body = req.body as Record<string, unknown>;
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const mobile = String(body.mobile || '').trim();
    const password = String(body.password || '');
    const confirmPassword = String(body.confirmPassword ?? password);

    if (name.length < 2) {
      res.status(400).json({ error: 'Full name must be at least 2 characters.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (!isValidMobile(mobile)) {
      res.status(400).json({ error: 'Please provide a valid mobile number.' });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({ error: 'Password must be at least 6 characters long.' });
      return;
    }
    if (password !== confirmPassword) {
      res.status(400).json({ error: 'Passwords do not match.' });
      return;
    }

    const passwordHash = await hashPassword(password);
    const user = await createUserRecord({
      name,
      email,
      mobile,
      passwordHash,
      role: 'customer',
    });
    const token = signToken(user);
    res.status(201).json({ user: sanitizeUser(user), token });
  } catch (err) {
    res.status(409).json({ error: err instanceof Error ? err.message : 'Registration failed.' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const body = req.body as Record<string, unknown>;
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');

    if (!isValidEmail(email) || !password) {
      res.status(400).json({ error: 'Please enter both email address and password.' });
      return;
    }

    const user = await findUserByEmail(email);
    if (!user) {
      res.status(401).json({ error: 'Invalid email address or password.' });
      return;
    }
    if (!user.active) {
      res.status(403).json({ error: 'Your account has been suspended. Please contact support.' });
      return;
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      res.status(401).json({ error: 'Invalid email address or password.' });
      return;
    }

    const token = signToken(user);
    res.json({ user: sanitizeUser(user), token });
  } catch {
    res.status(500).json({ error: 'Unable to sign in right now.' });
  }
});

app.get('/api/auth/me', authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    const user = await findUserById(req.auth!.sub);
    if (!user || !user.active) {
      res.status(401).json({ error: 'Account not found or inactive.' });
      return;
    }
    res.json({ user: sanitizeUser(user) });
  } catch {
    res.status(500).json({ error: 'Unable to retrieve user profile.' });
  }
});

app.put('/api/auth/profile', authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    const body = req.body as Record<string, unknown>;
    const name = String(body.name || '').trim();
    const mobile = String(body.mobile || '').trim();
    if (name.length < 2) {
      res.status(400).json({ error: 'Full name must be at least 2 characters.' });
      return;
    }
    if (!isValidMobile(mobile)) {
      res.status(400).json({ error: 'Please provide a valid mobile number.' });
      return;
    }

    const updates: { name: string; mobile: string; passwordHash?: string } = { name, mobile };
    if (body.newPassword && String(body.newPassword).length > 0) {
      const nextPass = String(body.newPassword);
      if (nextPass.length < 6) {
        res.status(400).json({ error: 'New password must be at least 6 characters long.' });
        return;
      }
      updates.passwordHash = await hashPassword(nextPass);
    }

    const updated = await updateUserRecord(req.auth!.sub, updates);
    if (!updated) {
      res.status(404).json({ error: 'User profile not found.' });
      return;
    }
    res.json({ user: sanitizeUser(updated) });
  } catch {
    res.status(500).json({ error: 'Unable to update profile.' });
  }
});

// ==========================================
// PUBLIC TRAIN SEARCH & DETAILS
// ==========================================
app.get('/api/trains', async (req, res) => {
  try {
    const trains = await listTrains({
      source: typeof req.query.source === 'string' ? req.query.source : undefined,
      destination: typeof req.query.destination === 'string' ? req.query.destination : undefined,
      coachClass: typeof req.query.coachClass === 'string' ? req.query.coachClass : undefined,
      sortBy: typeof req.query.sortBy === 'string' ? req.query.sortBy : undefined,
      date: typeof req.query.date === 'string' ? req.query.date : undefined,
      featuredOnly: req.query.featured === 'true',
      includeInactive: false,
    });
    res.json({ trains });
  } catch {
    res.status(500).json({ error: 'Unable to load trains.' });
  }
});

app.get('/api/trains/:id', async (req, res) => {
  try {
    const train = await getTrainById(req.params.id);
    if (!train) {
      res.status(404).json({ error: 'Train not found.' });
      return;
    }
    res.json({ train });
  } catch {
    res.status(500).json({ error: 'Unable to load train details.' });
  }
});

// ==========================================
// TRAIN SCHEDULES
// ==========================================
app.get('/api/schedules', async (req, res) => {
  try {
    const schedules = await listSchedules(
      typeof req.query.trainNumber === 'string' ? req.query.trainNumber : undefined
    );
    res.json({ schedules });
  } catch {
    res.status(500).json({ error: 'Unable to load train schedules.' });
  }
});

app.get('/api/schedules/:trainId', async (req, res) => {
  try {
    const schedule = await getScheduleByTrainId(req.params.trainId);
    if (!schedule) {
      res.status(404).json({ error: 'Train schedule not found.' });
      return;
    }
    res.json({ schedule });
  } catch {
    res.status(500).json({ error: 'Unable to load train schedule.' });
  }
});

// ==========================================
// BOOKINGS & CANCELLATION
// ==========================================
app.post('/api/bookings', authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    const body = req.body as Record<string, unknown>;
    const trainId = String(body.trainId || '').trim();
    const journeyDate = String(body.journeyDate || '').trim();
    const coachClass = String(body.coachClass || '').trim().toUpperCase() as CoachCode;
    const rawPassengers = Array.isArray(body.passengers) ? body.passengers : [];

    if (!trainId) {
      res.status(400).json({ error: 'Please select a train.' });
      return;
    }
    if (!['1A', '2A', '3A', 'SL', '2S'].includes(coachClass)) {
      res.status(400).json({ error: 'Please select a valid coach class.' });
      return;
    }
    const today = new Date().toISOString().slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(journeyDate) || journeyDate < today) {
      res.status(400).json({ error: 'Journey date must be today or a future date.' });
      return;
    }
    if (rawPassengers.length < 1 || rawPassengers.length > 6) {
      res.status(400).json({ error: 'Please add between 1 and 6 passengers.' });
      return;
    }

    const validBerths = [
      'No Preference',
      'Lower',
      'Middle',
      'Upper',
      'Side Lower',
      'Side Upper',
      'Window',
    ] as const;

    const passengers = rawPassengers.map((p, idx) => {
      const rp = p as Record<string, unknown>;
      const fullName = String(rp.fullName || '').trim();
      const age = Math.floor(Number(rp.age));
      const gender = String(rp.gender || '') as 'Male' | 'Female' | 'Other';
      const berth = String(rp.berthPreference || 'No Preference') as (typeof validBerths)[number];

      if (fullName.length < 2) {
        throw new Error(`Passenger ${idx + 1}: Please enter a valid full name.`);
      }
      if (!Number.isInteger(age) || age < 1 || age > 120) {
        throw new Error(`Passenger ${idx + 1}: Age must be between 1 and 120.`);
      }
      if (!['Male', 'Female', 'Other'].includes(gender)) {
        throw new Error(`Passenger ${idx + 1}: Please select a valid gender.`);
      }
      return {
        fullName,
        age,
        gender,
        berthPreference: validBerths.includes(berth) ? berth : 'No Preference',
      };
    });

    const user = await findUserById(req.auth!.sub);
    if (!user) {
      res.status(401).json({ error: 'User session is invalid.' });
      return;
    }

    const booking = await createBookingAtomic({
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      trainId,
      journeyDate,
      coachClass,
      passengers,
    });
    res.status(201).json({ booking });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Booking could not be completed.' });
  }
});

app.get('/api/bookings/my', authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    const bookings = await listBookings({
      userId: req.auth!.sub,
      pnr: typeof req.query.pnr === 'string' ? req.query.pnr : undefined,
      status: typeof req.query.status === 'string' ? req.query.status : undefined,
    });
    res.json({ bookings });
  } catch {
    res.status(500).json({ error: 'Unable to load your bookings.' });
  }
});

app.get('/api/bookings/pnr/:pnr', authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    const booking = await getBookingByPnr(req.params.pnr);
    if (!booking) {
      res.status(404).json({ error: 'No booking found matching that PNR number.' });
      return;
    }
    if (req.auth!.role !== 'admin' && booking.userId !== req.auth!.sub) {
      res.status(403).json({ error: 'You do not have permission to view this booking.' });
      return;
    }
    const policy =
      booking.status === 'Confirmed'
        ? calculateCancellationPolicy(booking.totalFare, booking.journeyDate)
        : null;
    res.json({ booking, cancellationPolicy: policy });
  } catch {
    res.status(500).json({ error: 'Unable to lookup PNR.' });
  }
});

app.post('/api/bookings/pnr/:pnr/cancel', authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    const reason = String((req.body as Record<string, unknown>)?.reason || '').trim();
    const booking = await cancelBookingAtomic({
      pnr: req.params.pnr,
      requesterId: req.auth!.sub,
      requesterRole: req.auth!.role,
      reason: reason || 'Passenger requested cancellation',
    });
    res.json({ booking });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Unable to cancel booking.' });
  }
});

// ==========================================
// PAYMENTS (Booking Ledger Records)
// ==========================================
app.get('/api/payments/my', authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    const payments = await listPayments({
      userId: req.auth!.sub,
      pnr: typeof req.query.pnr === 'string' ? req.query.pnr : undefined,
      status: typeof req.query.status === 'string' ? req.query.status : undefined,
    });
    res.json({ payments });
  } catch {
    res.status(500).json({ error: 'Unable to load payment records.' });
  }
});

app.get('/api/payments/pnr/:pnr', authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    const payment = await getPaymentByPnr(req.params.pnr);
    if (!payment) {
      res.status(404).json({ error: 'No payment record found for that PNR number.' });
      return;
    }
    if (req.auth!.role !== 'admin' && payment.userId !== req.auth!.sub) {
      res.status(403).json({ error: 'You do not have permission to view this payment record.' });
      return;
    }
    res.json({ payment });
  } catch {
    res.status(500).json({ error: 'Unable to lookup payment record.' });
  }
});

// ==========================================
// CONTACT FORM
// ==========================================
app.post('/api/contact', async (req, res) => {
  try {
    const body = req.body as Record<string, unknown>;
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim();
    const subject = String(body.subject || '').trim();
    const message = String(body.message || '').trim();

    if (name.length < 2 || !isValidEmail(email) || subject.length < 3 || message.length < 10) {
      res.status(400).json({ error: 'Please complete all fields with a message of at least 10 characters.' });
      return;
    }
    const saved = await createContactMessage({ name, email, subject, message });
    res.status(201).json({ message: saved });
  } catch {
    res.status(500).json({ error: 'Unable to submit your inquiry right now.' });
  }
});

// ==========================================
// ADMIN ROUTES (Protected: admin role only)
// ==========================================
app.get('/api/admin/analytics', authenticate, requireAdmin, async (_req, res) => {
  try {
    const analytics = await getAdminAnalytics();
    res.json(analytics);
  } catch {
    res.status(500).json({ error: 'Unable to load dashboard analytics.' });
  }
});

app.get('/api/admin/trains', authenticate, requireAdmin, async (_req, res) => {
  try {
    const trains = await listTrains({ includeInactive: true });
    res.json({ trains });
  } catch {
    res.status(500).json({ error: 'Unable to load trains.' });
  }
});

app.post('/api/admin/trains', authenticate, requireAdmin, async (req, res) => {
  try {
    const body = req.body as Record<string, unknown>;
    const trainName = String(body.trainName || '').trim();
    const trainNumber = String(body.trainNumber || '').trim();
    const source = String(body.source || '').trim();
    const sourceCode = String(body.sourceCode || '').trim().toUpperCase();
    const destination = String(body.destination || '').trim();
    const destinationCode = String(body.destinationCode || '').trim().toUpperCase();
    const departureTime = String(body.departureTime || '').trim();
    const arrivalTime = String(body.arrivalTime || '').trim();
    const duration = String(body.duration || '').trim();
    const distanceKm = Math.max(1, Math.round(Number(body.distanceKm) || 100));
    const type = String(body.type || 'Superfast Express').trim();
    const runningDays = Array.isArray(body.runningDays)
      ? body.runningDays.map((d) => String(d)).filter(Boolean)
      : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const amenities = Array.isArray(body.amenities)
      ? body.amenities.map((a) => String(a).trim()).filter(Boolean)
      : [];
    const classes = sanitizeCoachClasses(body.classes);
    const schedule = sanitizeSchedule(body.schedule);

    if (!trainName || !trainNumber || !source || !sourceCode || !destination || !destinationCode || !departureTime || !arrivalTime || !duration) {
      res.status(400).json({ error: 'Please fill in all required train details.' });
      return;
    }

    const baseFare = Math.min(...classes.map((c) => c.fare));
    const created = await createTrainRecord({
      trainName,
      trainNumber,
      source,
      sourceCode,
      destination,
      destinationCode,
      departureTime,
      arrivalTime,
      duration,
      distanceKm,
      runningDays,
      type,
      baseFare,
      featured: Boolean(body.featured),
      active: body.active !== false,
      amenities,
      classes,
      schedule:
        schedule.length >= 2
          ? schedule
          : [
              { station: source, code: sourceCode, arrivalTime: 'Origin', departureTime, day: 1, distanceKm: 0, platform: '1' },
              { station: destination, code: destinationCode, arrivalTime, departureTime: 'Terminus', day: 1, distanceKm, platform: '1' },
            ],
    });
    res.status(201).json({ train: created });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Unable to add train.' });
  }
});

app.put('/api/admin/trains/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const body = req.body as Record<string, unknown>;
    const updates: Record<string, unknown> = {};

    if (typeof body.trainName === 'string' && body.trainName.trim()) updates.trainName = body.trainName.trim();
    if (typeof body.trainNumber === 'string' && body.trainNumber.trim()) updates.trainNumber = body.trainNumber.trim();
    if (typeof body.source === 'string' && body.source.trim()) updates.source = body.source.trim();
    if (typeof body.sourceCode === 'string' && body.sourceCode.trim()) updates.sourceCode = body.sourceCode.trim().toUpperCase();
    if (typeof body.destination === 'string' && body.destination.trim()) updates.destination = body.destination.trim();
    if (typeof body.destinationCode === 'string' && body.destinationCode.trim()) updates.destinationCode = body.destinationCode.trim().toUpperCase();
    if (typeof body.departureTime === 'string' && body.departureTime.trim()) updates.departureTime = body.departureTime.trim();
    if (typeof body.arrivalTime === 'string' && body.arrivalTime.trim()) updates.arrivalTime = body.arrivalTime.trim();
    if (typeof body.duration === 'string' && body.duration.trim()) updates.duration = body.duration.trim();
    if (typeof body.type === 'string' && body.type.trim()) updates.type = body.type.trim();
    if (body.distanceKm !== undefined) updates.distanceKm = Math.max(1, Math.round(Number(body.distanceKm) || 1));
    if (typeof body.featured === 'boolean') updates.featured = body.featured;
    if (typeof body.active === 'boolean') updates.active = body.active;
    if (Array.isArray(body.runningDays)) updates.runningDays = body.runningDays.map((d) => String(d)).filter(Boolean);
    if (Array.isArray(body.amenities)) updates.amenities = body.amenities.map((a) => String(a).trim()).filter(Boolean);

    if (body.classes !== undefined) {
      const classes = sanitizeCoachClasses(body.classes);
      updates.classes = classes;
      updates.baseFare = Math.min(...classes.map((c) => c.fare));
    }
    if (body.schedule !== undefined) {
      updates.schedule = sanitizeSchedule(body.schedule);
    }

    const updated = await updateTrainRecord(req.params.id, updates);
    if (!updated) {
      res.status(404).json({ error: 'Train not found.' });
      return;
    }
    res.json({ train: updated });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Unable to update train.' });
  }
});

app.delete('/api/admin/trains/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const deleted = await deleteTrainRecord(req.params.id);
    if (!deleted) {
      res.status(404).json({ error: 'Train not found.' });
      return;
    }
    res.json({ deleted: true });
  } catch {
    res.status(500).json({ error: 'Unable to delete train.' });
  }
});

app.get('/api/admin/users', authenticate, requireAdmin, async (req, res) => {
  try {
    const users = await listUsers(typeof req.query.search === 'string' ? req.query.search : undefined);
    res.json({ users: users.map(sanitizeUser) });
  } catch {
    res.status(500).json({ error: 'Unable to load users.' });
  }
});

app.patch('/api/admin/users/:id', authenticate, requireAdmin, async (req: AuthenticatedRequest, res) => {
  try {
    const targetId = req.params.id;
    const body = req.body as Record<string, unknown>;
    const updates: { active?: boolean; role?: 'customer' | 'admin' } = {};

    if (typeof body.active === 'boolean') {
      if (targetId === req.auth!.sub && body.active === false) {
        res.status(400).json({ error: 'You cannot deactivate your own administrator account.' });
        return;
      }
      updates.active = body.active;
    }
    if (body.role === 'customer' || body.role === 'admin') {
      if (targetId === req.auth!.sub && body.role !== 'admin') {
        res.status(400).json({ error: 'You cannot remove your own administrator role.' });
        return;
      }
      updates.role = body.role;
    }

    const updated = await updateUserRecord(targetId, updates);
    if (!updated) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    res.json({ user: sanitizeUser(updated) });
  } catch {
    res.status(500).json({ error: 'Unable to update user account.' });
  }
});

app.get('/api/admin/bookings', authenticate, requireAdmin, async (req, res) => {
  try {
    const bookings = await listBookings({
      pnr: typeof req.query.pnr === 'string' ? req.query.pnr : undefined,
      date: typeof req.query.date === 'string' ? req.query.date : undefined,
      status: typeof req.query.status === 'string' ? req.query.status : undefined,
    });
    res.json({ bookings });
  } catch {
    res.status(500).json({ error: 'Unable to load bookings.' });
  }
});

app.get('/api/admin/payments', authenticate, requireAdmin, async (req, res) => {
  try {
    const payments = await listPayments({
      pnr: typeof req.query.pnr === 'string' ? req.query.pnr : undefined,
      status: typeof req.query.status === 'string' ? req.query.status : undefined,
    });
    res.json({ payments });
  } catch {
    res.status(500).json({ error: 'Unable to load payment records.' });
  }
});

// Unknown API routes return clean JSON 404
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

async function startServer(): Promise<void> {
  await initDatabase();

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RailReserve server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start RailReserve server:', err);
  process.exit(1);
});
