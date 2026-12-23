export type UserRole = 'customer' | 'admin';

export type CoachCode = '1A' | '2A' | '3A' | 'SL' | '2S';

export type BookingStatus = 'Confirmed' | 'Cancelled' | 'Completed';

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  mobile: string;
  passwordHash: string;
  role: UserRole;
  active: boolean;
  createdAt: string;
}

export interface SafeUser {
  id: string;
  name: string;
  email: string;
  mobile: string;
  role: UserRole;
  active: boolean;
  createdAt: string;
}

export interface CoachClass {
  code: CoachCode;
  name: string;
  fare: number;
  totalSeats: number;
  availableSeats: number;
}

export interface ScheduleStop {
  station: string;
  code: string;
  arrivalTime: string;
  departureTime: string;
  day: number;
  distanceKm: number;
  platform: string;
}

export interface TrainRecord {
  id: string;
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
  createdAt: string;
  updatedAt: string;
}

export interface Passenger {
  fullName: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  berthPreference: 'No Preference' | 'Lower' | 'Middle' | 'Upper' | 'Side Lower' | 'Side Upper' | 'Window';
  seatNumber: string;
}

export interface BookingRecord {
  id: string;
  pnr: string;
  userId: string;
  userName: string;
  userEmail: string;
  trainId: string;
  trainName: string;
  trainNumber: string;
  source: string;
  sourceCode: string;
  destination: string;
  destinationCode: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  journeyDate: string;
  coachClass: CoachCode;
  coachClassName: string;
  passengers: Passenger[];
  seatNumbers: string[];
  farePerPassenger: number;
  baseAmount: number;
  serviceCharge: number;
  totalFare: number;
  status: BookingStatus;
  bookedAt: string;
  cancelledAt?: string;
  cancellationReason?: string;
  cancellationFee?: number;
  estimatedRefund?: number;
}

export interface TrainScheduleRecord {
  id: string;
  trainId: string;
  trainNumber: string;
  trainName: string;
  source: string;
  sourceCode: string;
  destination: string;
  destinationCode: string;
  runningDays: string[];
  stops: ScheduleStop[];
  updatedAt: string;
}

export type PaymentStatus = 'Recorded' | 'Refund_Pending_Policy' | 'Completed';

export interface PaymentRecord {
  id: string;
  paymentId: string;
  bookingId: string;
  pnr: string;
  userId: string;
  userName: string;
  userEmail: string;
  baseAmount: number;
  serviceCharge: number;
  amount: number;
  currency: 'INR';
  method: 'Booking Ledger';
  status: PaymentStatus;
  transactionRef: string;
  cancellationFee?: number;
  estimatedRefund?: number;
  note: string;
  createdAt: string;
  updatedAt: string;
}

export interface ContactMessageRecord {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface StoreSnapshot {
  users: UserRecord[];
  trains: TrainRecord[];
  schedules: TrainScheduleRecord[];
  bookings: BookingRecord[];
  payments: PaymentRecord[];
  messages: ContactMessageRecord[];
  pnrCounter: number;
}

export interface AdminAnalytics {
  totalUsers: number;
  totalTrains: number;
  activeTrains: number;
  totalBookings: number;
  confirmedBookings: number;
  cancelledBookings: number;
  completedBookings: number;
  totalAvailableSeats: number;
  totalRevenue: number;
  bookingsByClass: { coachClass: string; count: number; revenue: number }[];
  bookingsByStatus: { status: string; count: number }[];
  popularRoutes: { route: string; bookings: number; revenue: number }[];
  monthlyBookings: { month: string; confirmed: number; cancelled: number }[];
  recentBookings: BookingRecord[];
  trainAvailability: {
    trainNumber: string;
    trainName: string;
    route: string;
    availableSeats: number;
    totalSeats: number;
    occupancyPct: number;
  }[];
}
