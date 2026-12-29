import mongoose, { Schema } from "mongoose";
const UserSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    mobile: { type: String, required: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["customer", "admin"], default: "customer" },
    active: { type: Boolean, default: true }
  },
  { timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" } }
);
const CoachClassSchema = new Schema(
  {
    code: { type: String, enum: ["1A", "2A", "3A", "SL", "2S"], required: true },
    name: { type: String, required: true },
    fare: { type: Number, required: true, min: 0 },
    totalSeats: { type: Number, required: true, min: 0 },
    availableSeats: { type: Number, required: true, min: 0 }
  },
  { _id: false }
);
const ScheduleStopSchema = new Schema(
  {
    station: { type: String, required: true },
    code: { type: String, required: true },
    arrivalTime: { type: String, required: true },
    departureTime: { type: String, required: true },
    day: { type: Number, required: true, min: 1 },
    distanceKm: { type: Number, required: true, min: 0 },
    platform: { type: String, default: "1" }
  },
  { _id: false }
);
const TrainSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    trainName: { type: String, required: true, trim: true },
    trainNumber: { type: String, required: true, unique: true, trim: true },
    source: { type: String, required: true, trim: true },
    sourceCode: { type: String, required: true, uppercase: true, trim: true },
    destination: { type: String, required: true, trim: true },
    destinationCode: { type: String, required: true, uppercase: true, trim: true },
    departureTime: { type: String, required: true },
    arrivalTime: { type: String, required: true },
    duration: { type: String, required: true },
    distanceKm: { type: Number, required: true, min: 1 },
    runningDays: { type: [String], default: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] },
    type: { type: String, default: "Superfast Express" },
    baseFare: { type: Number, required: true, min: 0 },
    featured: { type: Boolean, default: false },
    active: { type: Boolean, default: true },
    amenities: { type: [String], default: [] },
    classes: { type: [CoachClassSchema], required: true },
    schedule: { type: [ScheduleStopSchema], default: [] }
  },
  { timestamps: true }
);
const PassengerSchema = new Schema(
  {
    fullName: { type: String, required: true, trim: true },
    age: { type: Number, required: true, min: 1, max: 120 },
    gender: { type: String, enum: ["Male", "Female", "Other"], required: true },
    berthPreference: {
      type: String,
      enum: ["No Preference", "Lower", "Middle", "Upper", "Side Lower", "Side Upper", "Window"],
      default: "No Preference"
    },
    seatNumber: { type: String, required: true }
  },
  { _id: false }
);
const BookingSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    pnr: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, index: true },
    userName: { type: String, required: true },
    userEmail: { type: String, required: true },
    trainId: { type: String, required: true, index: true },
    trainName: { type: String, required: true },
    trainNumber: { type: String, required: true },
    source: { type: String, required: true },
    sourceCode: { type: String, required: true },
    destination: { type: String, required: true },
    destinationCode: { type: String, required: true },
    departureTime: { type: String, required: true },
    arrivalTime: { type: String, required: true },
    duration: { type: String, required: true },
    journeyDate: { type: String, required: true, index: true },
    coachClass: { type: String, enum: ["1A", "2A", "3A", "SL", "2S"], required: true },
    coachClassName: { type: String, required: true },
    passengers: { type: [PassengerSchema], required: true },
    seatNumbers: { type: [String], required: true },
    farePerPassenger: { type: Number, required: true },
    baseAmount: { type: Number, required: true },
    serviceCharge: { type: Number, required: true },
    totalFare: { type: Number, required: true },
    status: { type: String, enum: ["Confirmed", "Cancelled", "Completed"], default: "Confirmed", index: true },
    bookedAt: { type: String, required: true },
    cancelledAt: { type: String },
    cancellationReason: { type: String },
    cancellationFee: { type: Number },
    estimatedRefund: { type: Number }
  },
  { timestamps: false }
);
const TrainScheduleSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    trainId: { type: String, required: true, unique: true, index: true },
    trainNumber: { type: String, required: true, index: true },
    trainName: { type: String, required: true, trim: true },
    source: { type: String, required: true, trim: true },
    sourceCode: { type: String, required: true, uppercase: true, trim: true },
    destination: { type: String, required: true, trim: true },
    destinationCode: { type: String, required: true, uppercase: true, trim: true },
    runningDays: { type: [String], default: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] },
    stops: { type: [ScheduleStopSchema], default: [] },
    updatedAt: { type: String, required: true }
  },
  { timestamps: false, collection: "trainschedules" }
);
const PaymentSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    paymentId: { type: String, required: true, unique: true, index: true },
    bookingId: { type: String, required: true, index: true },
    pnr: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, index: true },
    userName: { type: String, required: true },
    userEmail: { type: String, required: true },
    baseAmount: { type: Number, required: true, min: 0 },
    serviceCharge: { type: Number, required: true, min: 0 },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, enum: ["INR"], default: "INR" },
    method: { type: String, default: "Booking Ledger" },
    status: {
      type: String,
      enum: ["Recorded", "Refund_Pending_Policy", "Completed"],
      default: "Recorded",
      index: true
    },
    transactionRef: { type: String, required: true, unique: true },
    cancellationFee: { type: Number, min: 0 },
    estimatedRefund: { type: Number, min: 0 },
    note: { type: String, default: "Booking fare ledger record (no live payment gateway transfer)." },
    createdAt: { type: String, required: true },
    updatedAt: { type: String, required: true }
  },
  { timestamps: false, collection: "payments" }
);
const ContactMessageSchema = new Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true },
  subject: { type: String, required: true, trim: true },
  message: { type: String, required: true, trim: true },
  createdAt: { type: String, required: true }
});
const UserModel = mongoose.models.User || mongoose.model("User", UserSchema);
const TrainModel = mongoose.models.Train || mongoose.model("Train", TrainSchema);
const TrainScheduleModel = mongoose.models.TrainSchedule || mongoose.model("TrainSchedule", TrainScheduleSchema);
const BookingModel = mongoose.models.Booking || mongoose.model("Booking", BookingSchema);
const PaymentModel = mongoose.models.Payment || mongoose.model("Payment", PaymentSchema);
const ContactMessageModel = mongoose.models.ContactMessage || mongoose.model("ContactMessage", ContactMessageSchema);
export {
  BookingModel,
  ContactMessageModel,
  PaymentModel,
  TrainModel,
  TrainScheduleModel,
  UserModel
};
