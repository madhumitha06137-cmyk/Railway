export type UserRole = 'customer' | 'admin';

export type CoachCode = '1A' | '2A' | '3A' | 'SL' | '2S';

export type BookingStatus = 'Confirmed' | 'Cancelled' | 'Completed';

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

export interface Train {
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

export interface PassengerInput {
  fullName: string;
  age: string;
  gender: 'Male' | 'Female' | 'Other';
  berthPreference: 'No Preference' | 'Lower' | 'Middle' | 'Upper' | 'Side Lower' | 'Side Upper' | 'Window';
}

export interface Passenger extends Omit<PassengerInput, 'age'> {
  age: number;
  seatNumber: string;
}

export interface Booking {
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

export interface CancellationPolicy {
  feePct: number;
  cancellationFee: number;
  estimatedRefund: number;
  tierLabel: string;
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
  recentBookings: Booking[];
  trainAvailability: {
    trainNumber: string;
    trainName: string;
    route: string;
    availableSeats: number;
    totalSeats: number;
    occupancyPct: number;
  }[];
}
