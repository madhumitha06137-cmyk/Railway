// server.ts
import "dotenv/config";
import path2 from "path";
import fs2 from "fs";
import express from "express";
import cors from "cors";
import { createServer as createViteServer } from "vite";

// backend/auth.ts
import crypto from "crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
var JWT_SECRET = process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length >= 16 ? process.env.JWT_SECRET.trim() : crypto.randomBytes(32).toString("hex");
function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    mobile: user.mobile,
    role: user.role,
    active: user.active,
    createdAt: user.createdAt
  };
}
async function hashPassword(plain) {
  return bcrypt.hash(plain, 10);
}
async function verifyPassword(plain, hash) {
  return bcrypt.compare(plain, hash);
}
function signToken(user) {
  const payload = {
    sub: user.id,
    email: user.email,
    role: user.role,
    name: user.name
  };
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "24h" });
}
function authenticate(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    res.status(401).json({ error: "Authentication required. Please sign in." });
    return;
  }
  const token = header.slice("Bearer ".length).trim();
  if (!token) {
    res.status(401).json({ error: "Authentication token is missing." });
    return;
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (!decoded || typeof decoded.sub !== "string" || typeof decoded.role !== "string") {
      res.status(401).json({ error: "Invalid authentication token." });
      return;
    }
    req.auth = decoded;
    next();
  } catch {
    res.status(401).json({ error: "Your session has expired. Please sign in again." });
  }
}
function requireAdmin(req, res, next) {
  if (!req.auth) {
    res.status(401).json({ error: "Authentication required." });
    return;
  }
  if (req.auth.role !== "admin") {
    res.status(403).json({ error: "Administrator access is required for this action." });
    return;
  }
  next();
}

// backend/seedData.ts
var COACH_CLASS_LABELS = {
  "1A": "AC First Class (1A)",
  "2A": "AC 2 Tier (2A)",
  "3A": "AC 3 Tier (3A)",
  SL: "Sleeper (SL)",
  "2S": "Second Sitting (2S)"
};
var INITIAL_TRAINS = [
  {
    id: "trn-12952",
    trainName: "Rajdhani Coastal Express",
    trainNumber: "12952",
    source: "New Delhi",
    sourceCode: "NDLS",
    destination: "Mumbai Central",
    destinationCode: "MMCT",
    departureTime: "16:55",
    arrivalTime: "08:35",
    duration: "15h 40m",
    distanceKm: 1384,
    runningDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    type: "Rajdhani Express",
    baseFare: 1180,
    featured: true,
    active: true,
    amenities: ["Onboard Catering", "Wi-Fi Lounge", "Bedding Included", "Power Outlets", "Quiet Car"],
    classes: [
      { code: "1A", name: "AC First Class (1A)", fare: 4820, totalSeats: 24, availableSeats: 14 },
      { code: "2A", name: "AC 2 Tier (2A)", fare: 2940, totalSeats: 48, availableSeats: 26 },
      { code: "3A", name: "AC 3 Tier (3A)", fare: 2050, totalSeats: 64, availableSeats: 38 },
      { code: "SL", name: "Sleeper (SL)", fare: 1180, totalSeats: 72, availableSeats: 44 },
      { code: "2S", name: "Second Sitting (2S)", fare: 640, totalSeats: 96, availableSeats: 62 }
    ],
    schedule: [
      { station: "New Delhi", code: "NDLS", arrivalTime: "Origin", departureTime: "16:55", day: 1, distanceKm: 0, platform: "3" },
      { station: "Kota Junction", code: "KOTA", arrivalTime: "21:35", departureTime: "21:45", day: 1, distanceKm: 465, platform: "1" },
      { station: "Vadodara Junction", code: "BRC", arrivalTime: "03:40", departureTime: "03:50", day: 2, distanceKm: 992, platform: "2" },
      { station: "Surat", code: "ST", arrivalTime: "05:18", departureTime: "05:23", day: 2, distanceKm: 1121, platform: "1" },
      { station: "Mumbai Central", code: "MMCT", arrivalTime: "08:35", departureTime: "Terminus", day: 2, distanceKm: 1384, platform: "4" }
    ],
    createdAt: "2026-01-12T08:00:00.000Z",
    updatedAt: "2026-01-12T08:00:00.000Z"
  },
  {
    id: "trn-20608",
    trainName: "Southern Corridor Vande",
    trainNumber: "20608",
    source: "Bengaluru City",
    sourceCode: "SBC",
    destination: "Chennai Central",
    destinationCode: "MAS",
    departureTime: "06:00",
    arrivalTime: "10:25",
    duration: "4h 25m",
    distanceKm: 362,
    runningDays: ["Mon", "Tue", "Wed", "Fri", "Sat", "Sun"],
    type: "High-Speed Chair",
    baseFare: 540,
    featured: true,
    active: true,
    amenities: ["Executive Pantry", "Reclining Seats", "High-Speed Wi-Fi", "Charging Ports"],
    classes: [
      { code: "1A", name: "AC First Class (1A)", fare: 1980, totalSeats: 32, availableSeats: 19 },
      { code: "2A", name: "AC 2 Tier (2A)", fare: 1290, totalSeats: 52, availableSeats: 34 },
      { code: "3A", name: "AC 3 Tier (3A)", fare: 960, totalSeats: 72, availableSeats: 48 },
      { code: "SL", name: "Sleeper (SL)", fare: 690, totalSeats: 64, availableSeats: 41 },
      { code: "2S", name: "Second Sitting (2S)", fare: 540, totalSeats: 108, availableSeats: 72 }
    ],
    schedule: [
      { station: "Bengaluru City", code: "SBC", arrivalTime: "Origin", departureTime: "06:00", day: 1, distanceKm: 0, platform: "7" },
      { station: "Krishnarajapuram", code: "KJM", arrivalTime: "06:18", departureTime: "06:20", day: 1, distanceKm: 14, platform: "2" },
      { station: "Katpadi Junction", code: "KPD", arrivalTime: "08:38", departureTime: "08:40", day: 1, distanceKm: 232, platform: "1" },
      { station: "Chennai Central", code: "MAS", arrivalTime: "10:25", departureTime: "Terminus", day: 1, distanceKm: 362, platform: "5" }
    ],
    createdAt: "2026-01-14T08:00:00.000Z",
    updatedAt: "2026-01-14T08:00:00.000Z"
  },
  {
    id: "trn-12050",
    trainName: "Konkan Horizon Express",
    trainNumber: "12050",
    source: "Mumbai Central",
    sourceCode: "MMCT",
    destination: "Madgaon Goa",
    destinationCode: "MAO",
    departureTime: "05:25",
    arrivalTime: "13:45",
    duration: "8h 20m",
    distanceKm: 580,
    runningDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    type: "Scenic Express",
    baseFare: 620,
    featured: true,
    active: true,
    amenities: ["Vista Windows", "Coastal Dining Car", "Luggage Racks", "Power Outlets"],
    classes: [
      { code: "1A", name: "AC First Class (1A)", fare: 2740, totalSeats: 20, availableSeats: 11 },
      { code: "2A", name: "AC 2 Tier (2A)", fare: 1680, totalSeats: 44, availableSeats: 23 },
      { code: "3A", name: "AC 3 Tier (3A)", fare: 1190, totalSeats: 64, availableSeats: 36 },
      { code: "SL", name: "Sleeper (SL)", fare: 620, totalSeats: 80, availableSeats: 52 },
      { code: "2S", name: "Second Sitting (2S)", fare: 410, totalSeats: 96, availableSeats: 65 }
    ],
    schedule: [
      { station: "Mumbai Central", code: "MMCT", arrivalTime: "Origin", departureTime: "05:25", day: 1, distanceKm: 0, platform: "2" },
      { station: "Panvel", code: "PNVL", arrivalTime: "06:32", departureTime: "06:35", day: 1, distanceKm: 64, platform: "4" },
      { station: "Ratnagiri", code: "RN", arrivalTime: "10:15", departureTime: "10:20", day: 1, distanceKm: 342, platform: "1" },
      { station: "Kudal", code: "KUDL", arrivalTime: "12:28", departureTime: "12:30", day: 1, distanceKm: 504, platform: "2" },
      { station: "Madgaon Goa", code: "MAO", arrivalTime: "13:45", departureTime: "Terminus", day: 1, distanceKm: 580, platform: "1" }
    ],
    createdAt: "2026-01-16T08:00:00.000Z",
    updatedAt: "2026-01-16T08:00:00.000Z"
  },
  {
    id: "trn-12302",
    trainName: "Howrah Grand Mail",
    trainNumber: "12302",
    source: "New Delhi",
    sourceCode: "NDLS",
    destination: "Kolkata Howrah",
    destinationCode: "HWH",
    departureTime: "17:00",
    arrivalTime: "09:55",
    duration: "16h 55m",
    distanceKm: 1451,
    runningDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    type: "Superfast Express",
    baseFare: 1240,
    featured: true,
    active: true,
    amenities: ["Full Dining Service", "Clean Linen", "Medical Kit", "Power Outlets"],
    classes: [
      { code: "1A", name: "AC First Class (1A)", fare: 5120, totalSeats: 24, availableSeats: 16 },
      { code: "2A", name: "AC 2 Tier (2A)", fare: 3090, totalSeats: 48, availableSeats: 30 },
      { code: "3A", name: "AC 3 Tier (3A)", fare: 2180, totalSeats: 64, availableSeats: 41 },
      { code: "SL", name: "Sleeper (SL)", fare: 1240, totalSeats: 72, availableSeats: 49 },
      { code: "2S", name: "Second Sitting (2S)", fare: 690, totalSeats: 96, availableSeats: 70 }
    ],
    schedule: [
      { station: "New Delhi", code: "NDLS", arrivalTime: "Origin", departureTime: "17:00", day: 1, distanceKm: 0, platform: "1" },
      { station: "Kanpur Central", code: "CNB", arrivalTime: "21:30", departureTime: "21:35", day: 1, distanceKm: 440, platform: "3" },
      { station: "Prayagraj Junction", code: "PRYJ", arrivalTime: "23:43", departureTime: "23:45", day: 1, distanceKm: 634, platform: "1" },
      { station: "Dhanbad Junction", code: "DHN", arrivalTime: "06:30", departureTime: "06:35", day: 2, distanceKm: 1192, platform: "2" },
      { station: "Kolkata Howrah", code: "HWH", arrivalTime: "09:55", departureTime: "Terminus", day: 2, distanceKm: 1451, platform: "9" }
    ],
    createdAt: "2026-01-18T08:00:00.000Z",
    updatedAt: "2026-01-18T08:00:00.000Z"
  },
  {
    id: "trn-12760",
    trainName: "Charminar Deccan Express",
    trainNumber: "12760",
    source: "Hyderabad Deccan",
    sourceCode: "HYB",
    destination: "Chennai Central",
    destinationCode: "MAS",
    departureTime: "18:00",
    arrivalTime: "07:15",
    duration: "13h 15m",
    distanceKm: 715,
    runningDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    type: "Overnight Superfast",
    baseFare: 580,
    featured: false,
    active: true,
    amenities: ["Overnight Bedding", "Reading Lamps", "Pantry Car", "Power Outlets"],
    classes: [
      { code: "1A", name: "AC First Class (1A)", fare: 2980, totalSeats: 18, availableSeats: 10 },
      { code: "2A", name: "AC 2 Tier (2A)", fare: 1790, totalSeats: 44, availableSeats: 28 },
      { code: "3A", name: "AC 3 Tier (3A)", fare: 1240, totalSeats: 64, availableSeats: 42 },
      { code: "SL", name: "Sleeper (SL)", fare: 580, totalSeats: 80, availableSeats: 56 },
      { code: "2S", name: "Second Sitting (2S)", fare: 360, totalSeats: 96, availableSeats: 74 }
    ],
    schedule: [
      { station: "Hyderabad Deccan", code: "HYB", arrivalTime: "Origin", departureTime: "18:00", day: 1, distanceKm: 0, platform: "1" },
      { station: "Secunderabad", code: "SC", arrivalTime: "18:20", departureTime: "18:30", day: 1, distanceKm: 10, platform: "2" },
      { station: "Vijayawada", code: "BZA", arrivalTime: "00:10", departureTime: "00:25", day: 2, distanceKm: 350, platform: "6" },
      { station: "Nellore", code: "NLR", arrivalTime: "03:55", departureTime: "03:57", day: 2, distanceKm: 540, platform: "1" },
      { station: "Chennai Central", code: "MAS", arrivalTime: "07:15", departureTime: "Terminus", day: 2, distanceKm: 715, platform: "3" }
    ],
    createdAt: "2026-01-20T08:00:00.000Z",
    updatedAt: "2026-01-20T08:00:00.000Z"
  },
  {
    id: "trn-12991",
    trainName: "Aravalli Heritage Express",
    trainNumber: "12991",
    source: "Jaipur Junction",
    sourceCode: "JP",
    destination: "Udaipur City",
    destinationCode: "UDZ",
    departureTime: "06:00",
    arrivalTime: "13:15",
    duration: "7h 15m",
    distanceKm: 435,
    runningDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    type: "Intercity Express",
    baseFare: 390,
    featured: false,
    active: true,
    amenities: ["Scenic Route", "Refreshment Service", "Air Conditioned Lounges"],
    classes: [
      { code: "1A", name: "AC First Class (1A)", fare: 1840, totalSeats: 16, availableSeats: 12 },
      { code: "2A", name: "AC 2 Tier (2A)", fare: 1120, totalSeats: 40, availableSeats: 27 },
      { code: "3A", name: "AC 3 Tier (3A)", fare: 790, totalSeats: 64, availableSeats: 46 },
      { code: "SL", name: "Sleeper (SL)", fare: 390, totalSeats: 72, availableSeats: 54 },
      { code: "2S", name: "Second Sitting (2S)", fare: 240, totalSeats: 108, availableSeats: 82 }
    ],
    schedule: [
      { station: "Jaipur Junction", code: "JP", arrivalTime: "Origin", departureTime: "06:00", day: 1, distanceKm: 0, platform: "4" },
      { station: "Ajmer Junction", code: "AII", arrivalTime: "08:00", departureTime: "08:10", day: 1, distanceKm: 135, platform: "1" },
      { station: "Bhilwara", code: "BHL", arrivalTime: "10:15", departureTime: "10:20", day: 1, distanceKm: 268, platform: "2" },
      { station: "Chittorgarh", code: "COR", arrivalTime: "11:25", departureTime: "11:30", day: 1, distanceKm: 322, platform: "1" },
      { station: "Udaipur City", code: "UDZ", arrivalTime: "13:15", departureTime: "Terminus", day: 1, distanceKm: 435, platform: "2" }
    ],
    createdAt: "2026-01-22T08:00:00.000Z",
    updatedAt: "2026-01-22T08:00:00.000Z"
  },
  {
    id: "trn-12010",
    trainName: "Sabarmati Shatabdi",
    trainNumber: "12010",
    source: "Ahmedabad Junction",
    sourceCode: "ADI",
    destination: "Mumbai Central",
    destinationCode: "MMCT",
    departureTime: "14:40",
    arrivalTime: "21:20",
    duration: "6h 40m",
    distanceKm: 493,
    runningDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    type: "Shatabdi Express",
    baseFare: 520,
    featured: false,
    active: true,
    amenities: ["Meal Included", "Wi-Fi", "USB Charging", "Reading Lights"],
    classes: [
      { code: "1A", name: "AC First Class (1A)", fare: 2150, totalSeats: 24, availableSeats: 18 },
      { code: "2A", name: "AC 2 Tier (2A)", fare: 1340, totalSeats: 48, availableSeats: 32 },
      { code: "3A", name: "AC 3 Tier (3A)", fare: 980, totalSeats: 64, availableSeats: 45 },
      { code: "SL", name: "Sleeper (SL)", fare: 520, totalSeats: 64, availableSeats: 40 },
      { code: "2S", name: "Second Sitting (2S)", fare: 340, totalSeats: 108, availableSeats: 76 }
    ],
    schedule: [
      { station: "Ahmedabad Junction", code: "ADI", arrivalTime: "Origin", departureTime: "14:40", day: 1, distanceKm: 0, platform: "1" },
      { station: "Vadodara Junction", code: "BRC", arrivalTime: "16:04", departureTime: "16:09", day: 1, distanceKm: 100, platform: "3" },
      { station: "Surat", code: "ST", arrivalTime: "17:48", departureTime: "17:53", day: 1, distanceKm: 229, platform: "2" },
      { station: "Borivali", code: "BVI", arrivalTime: "20:38", departureTime: "20:41", day: 1, distanceKm: 463, platform: "6" },
      { station: "Mumbai Central", code: "MMCT", arrivalTime: "21:20", departureTime: "Terminus", day: 1, distanceKm: 493, platform: "2" }
    ],
    createdAt: "2026-01-25T08:00:00.000Z",
    updatedAt: "2026-01-25T08:00:00.000Z"
  },
  {
    id: "trn-12014",
    trainName: "Northern Frontier Shatabdi",
    trainNumber: "12014",
    source: "New Delhi",
    sourceCode: "NDLS",
    destination: "Amritsar Junction",
    destinationCode: "ASR",
    departureTime: "16:30",
    arrivalTime: "22:40",
    duration: "6h 10m",
    distanceKm: 448,
    runningDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    type: "Shatabdi Express",
    baseFare: 490,
    featured: false,
    active: true,
    amenities: ["Warm Meals", "Reclining Chairs", "Power Outlets", "Luggage Compartment"],
    classes: [
      { code: "1A", name: "AC First Class (1A)", fare: 1960, totalSeats: 24, availableSeats: 15 },
      { code: "2A", name: "AC 2 Tier (2A)", fare: 1210, totalSeats: 48, availableSeats: 31 },
      { code: "3A", name: "AC 3 Tier (3A)", fare: 890, totalSeats: 64, availableSeats: 47 },
      { code: "SL", name: "Sleeper (SL)", fare: 490, totalSeats: 72, availableSeats: 51 },
      { code: "2S", name: "Second Sitting (2S)", fare: 310, totalSeats: 108, availableSeats: 84 }
    ],
    schedule: [
      { station: "New Delhi", code: "NDLS", arrivalTime: "Origin", departureTime: "16:30", day: 1, distanceKm: 0, platform: "6" },
      { station: "Ambala Cantt", code: "UMB", arrivalTime: "19:03", departureTime: "19:08", day: 1, distanceKm: 199, platform: "1" },
      { station: "Ludhiana Junction", code: "LDH", arrivalTime: "20:32", departureTime: "20:37", day: 1, distanceKm: 312, platform: "2" },
      { station: "Jalandhar City", code: "JUC", arrivalTime: "21:25", departureTime: "21:28", day: 1, distanceKm: 369, platform: "1" },
      { station: "Amritsar Junction", code: "ASR", arrivalTime: "22:40", departureTime: "Terminus", day: 1, distanceKm: 448, platform: "3" }
    ],
    createdAt: "2026-01-27T08:00:00.000Z",
    updatedAt: "2026-01-27T08:00:00.000Z"
  },
  {
    id: "trn-11301",
    trainName: "Udyan Ridge Express",
    trainNumber: "11301",
    source: "Pune Junction",
    sourceCode: "PUNE",
    destination: "Bengaluru City",
    destinationCode: "SBC",
    departureTime: "11:35",
    arrivalTime: "06:00",
    duration: "18h 25m",
    distanceKm: 938,
    runningDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    type: "Long-Distance Express",
    baseFare: 640,
    featured: false,
    active: true,
    amenities: ["Pantry Car", "Sleeper Berths", "Reading Lights", "Drinking Water"],
    classes: [
      { code: "1A", name: "AC First Class (1A)", fare: 3320, totalSeats: 16, availableSeats: 11 },
      { code: "2A", name: "AC 2 Tier (2A)", fare: 2040, totalSeats: 40, availableSeats: 25 },
      { code: "3A", name: "AC 3 Tier (3A)", fare: 1410, totalSeats: 64, availableSeats: 39 },
      { code: "SL", name: "Sleeper (SL)", fare: 640, totalSeats: 84, availableSeats: 58 },
      { code: "2S", name: "Second Sitting (2S)", fare: 410, totalSeats: 96, availableSeats: 71 }
    ],
    schedule: [
      { station: "Pune Junction", code: "PUNE", arrivalTime: "Origin", departureTime: "11:35", day: 1, distanceKm: 0, platform: "1" },
      { station: "Solapur", code: "SUR", arrivalTime: "16:15", departureTime: "16:25", day: 1, distanceKm: 263, platform: "2" },
      { station: "Kalaburagi", code: "KLBG", arrivalTime: "18:20", departureTime: "18:25", day: 1, distanceKm: 376, platform: "1" },
      { station: "Guntakal", code: "GTL", arrivalTime: "22:55", departureTime: "23:05", day: 1, distanceKm: 656, platform: "3" },
      { station: "Bengaluru City", code: "SBC", arrivalTime: "06:00", departureTime: "Terminus", day: 2, distanceKm: 938, platform: "8" }
    ],
    createdAt: "2026-01-29T08:00:00.000Z",
    updatedAt: "2026-01-29T08:00:00.000Z"
  },
  {
    id: "trn-12951",
    trainName: "Western Evening Rajdhani",
    trainNumber: "12951",
    source: "Mumbai Central",
    sourceCode: "MMCT",
    destination: "New Delhi",
    destinationCode: "NDLS",
    departureTime: "17:00",
    arrivalTime: "08:32",
    duration: "15h 32m",
    distanceKm: 1384,
    runningDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    type: "Rajdhani Express",
    baseFare: 1210,
    featured: true,
    active: true,
    amenities: ["Chef-Curated Meals", "Premium Linen", "Quiet Lounge", "Power Outlets"],
    classes: [
      { code: "1A", name: "AC First Class (1A)", fare: 4890, totalSeats: 24, availableSeats: 13 },
      { code: "2A", name: "AC 2 Tier (2A)", fare: 2990, totalSeats: 48, availableSeats: 29 },
      { code: "3A", name: "AC 3 Tier (3A)", fare: 2090, totalSeats: 64, availableSeats: 42 },
      { code: "SL", name: "Sleeper (SL)", fare: 1210, totalSeats: 72, availableSeats: 48 },
      { code: "2S", name: "Second Sitting (2S)", fare: 660, totalSeats: 96, availableSeats: 68 }
    ],
    schedule: [
      { station: "Mumbai Central", code: "MMCT", arrivalTime: "Origin", departureTime: "17:00", day: 1, distanceKm: 0, platform: "1" },
      { station: "Surat", code: "ST", arrivalTime: "19:43", departureTime: "19:48", day: 1, distanceKm: 263, platform: "2" },
      { station: "Vadodara Junction", code: "BRC", arrivalTime: "21:14", departureTime: "21:24", day: 1, distanceKm: 392, platform: "1" },
      { station: "Kota Junction", code: "KOTA", arrivalTime: "03:15", departureTime: "03:25", day: 2, distanceKm: 919, platform: "1" },
      { station: "New Delhi", code: "NDLS", arrivalTime: "08:32", departureTime: "Terminus", day: 2, distanceKm: 1384, platform: "3" }
    ],
    createdAt: "2026-02-01T08:00:00.000Z",
    updatedAt: "2026-02-01T08:00:00.000Z"
  }
];
var POPULAR_STATIONS = [
  "New Delhi",
  "Mumbai Central",
  "Bengaluru City",
  "Chennai Central",
  "Kolkata Howrah",
  "Madgaon Goa",
  "Hyderabad Deccan",
  "Jaipur Junction",
  "Udaipur City",
  "Ahmedabad Junction",
  "Amritsar Junction",
  "Pune Junction",
  "Vadodara Junction",
  "Surat",
  "Kota Junction",
  "Vijayawada"
];

// backend/store.ts
import fs from "fs";
import path from "path";
import crypto2 from "crypto";
import mongoose2 from "mongoose";

// backend/models.ts
import mongoose, { Schema } from "mongoose";
var UserSchema = new Schema(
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
var CoachClassSchema = new Schema(
  {
    code: { type: String, enum: ["1A", "2A", "3A", "SL", "2S"], required: true },
    name: { type: String, required: true },
    fare: { type: Number, required: true, min: 0 },
    totalSeats: { type: Number, required: true, min: 0 },
    availableSeats: { type: Number, required: true, min: 0 }
  },
  { _id: false }
);
var ScheduleStopSchema = new Schema(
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
var TrainSchema = new Schema(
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
var PassengerSchema = new Schema(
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
var BookingSchema = new Schema(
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
var TrainScheduleSchema = new Schema(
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
var PaymentSchema = new Schema(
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
var ContactMessageSchema = new Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true },
  subject: { type: String, required: true, trim: true },
  message: { type: String, required: true, trim: true },
  createdAt: { type: String, required: true }
});
var UserModel = mongoose.models.User || mongoose.model("User", UserSchema);
var TrainModel = mongoose.models.Train || mongoose.model("Train", TrainSchema);
var TrainScheduleModel = mongoose.models.TrainSchedule || mongoose.model("TrainSchedule", TrainScheduleSchema);
var BookingModel = mongoose.models.Booking || mongoose.model("Booking", BookingSchema);
var PaymentModel = mongoose.models.Payment || mongoose.model("Payment", PaymentSchema);
var ContactMessageModel = mongoose.models.ContactMessage || mongoose.model("ContactMessage", ContactMessageSchema);

// backend/store.ts
var DEFAULT_MONGODB_URI = "mongodb://127.0.0.1:27017/railreserve";
function buildScheduleRecord(train) {
  return {
    id: `sch-${train.id}`,
    trainId: train.id,
    trainNumber: train.trainNumber,
    trainName: train.trainName,
    source: train.source,
    sourceCode: train.sourceCode,
    destination: train.destination,
    destinationCode: train.destinationCode,
    runningDays: train.runningDays || ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    stops: train.schedule || [],
    updatedAt: train.updatedAt || (/* @__PURE__ */ new Date()).toISOString()
  };
}
function buildPaymentRecord(booking) {
  const now = booking.bookedAt || (/* @__PURE__ */ new Date()).toISOString();
  return {
    id: `pay-${crypto2.randomUUID().slice(0, 8)}`,
    paymentId: `PAY${booking.pnr.replace(/\D/g, "") || String(Date.now()).slice(-8)}`,
    bookingId: booking.id,
    pnr: booking.pnr,
    userId: booking.userId,
    userName: booking.userName,
    userEmail: booking.userEmail,
    baseAmount: booking.baseAmount,
    serviceCharge: booking.serviceCharge,
    amount: booking.totalFare,
    currency: "INR",
    method: "Booking Ledger",
    status: "Recorded",
    transactionRef: `TXN-${booking.pnr}-${crypto2.randomBytes(2).toString("hex").toUpperCase()}`,
    note: "Booking fare ledger record (no live payment gateway transfer).",
    createdAt: now,
    updatedAt: now
  };
}
function resolveMongoUri() {
  const configured = cleanText(process.env.MONGODB_URI);
  if (!configured) return DEFAULT_MONGODB_URI;
  if (/^mongodb(\+srv)?:\/\/[^/]+\/?$/.test(configured)) {
    return `${configured.replace(/\/$/, "")}/railreserve`;
  }
  return configured;
}
var DATA_DIR = path.resolve(process.cwd(), "data");
var DATA_FILE = path.join(DATA_DIR, "railreserve-db.json");
var usingMongo = false;
var initialized = false;
var mutexChain = Promise.resolve();
function runAtomic(fn) {
  const next = mutexChain.then(fn, fn);
  mutexChain = next.then(
    () => void 0,
    () => void 0
  );
  return next;
}
function emptySnapshot() {
  const trains = structuredClone(INITIAL_TRAINS);
  return {
    users: [],
    trains,
    schedules: trains.map(buildScheduleRecord),
    bookings: [],
    payments: [],
    messages: [],
    pnrCounter: 48201930
  };
}
function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}
function readSnapshot() {
  ensureDataDir();
  if (!fs.existsSync(DATA_FILE)) {
    const seeded = emptySnapshot();
    writeSnapshot(seeded);
    return seeded;
  }
  const raw = fs.readFileSync(DATA_FILE, "utf-8");
  const parsed = JSON.parse(raw);
  const trains = Array.isArray(parsed.trains) && parsed.trains.length > 0 ? parsed.trains : structuredClone(INITIAL_TRAINS);
  return {
    users: Array.isArray(parsed.users) ? parsed.users : [],
    trains,
    schedules: Array.isArray(parsed.schedules) && parsed.schedules.length > 0 ? parsed.schedules : trains.map(buildScheduleRecord),
    bookings: Array.isArray(parsed.bookings) ? parsed.bookings : [],
    payments: Array.isArray(parsed.payments) ? parsed.payments : [],
    messages: Array.isArray(parsed.messages) ? parsed.messages : [],
    pnrCounter: typeof parsed.pnrCounter === "number" ? parsed.pnrCounter : 48201930
  };
}
function writeSnapshot(snapshot) {
  ensureDataDir();
  const tmpFile = `${DATA_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(snapshot, null, 2), "utf-8");
  fs.renameSync(tmpFile, DATA_FILE);
}
function cleanText(value) {
  return typeof value === "string" ? value.trim() : "";
}
function normalizeDateStr(value) {
  const trimmed = value.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  return "";
}
function parseMinutesFromTime(t) {
  const [h, m] = t.split(":").map((n) => Number(n));
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return h * 60 + m;
}
function computeBookingStatus(booking) {
  if (booking.status === "Cancelled") return "Cancelled";
  const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  if (booking.journeyDate < today) return "Completed";
  return "Confirmed";
}
function allocateSeatLabels(coachCode, remainingBefore, totalSeats, count) {
  const prefixMap = {
    "1A": "H1",
    "2A": "A1",
    "3A": "B2",
    SL: "S3",
    "2S": "D1"
  };
  const prefix = prefixMap[coachCode] || "C1";
  const startSeat = Math.max(1, totalSeats - remainingBefore + 1);
  const labels = [];
  for (let i = 0; i < count; i++) {
    const seatNum = (startSeat + i - 1) % Math.max(1, totalSeats) + 1;
    labels.push(`${prefix}-${String(seatNum).padStart(2, "0")}`);
  }
  return labels;
}
function calculateCancellationPolicy(totalFare, journeyDate) {
  const now = Date.now();
  const journeyMs = (/* @__PURE__ */ new Date(`${journeyDate}T00:00:00`)).getTime();
  const hoursUntil = (journeyMs - now) / (1e3 * 60 * 60);
  let feePct = 10;
  let tierLabel = "More than 48 hours before departure (10% cancellation fee)";
  if (hoursUntil < 24) {
    feePct = 50;
    tierLabel = "Within 24 hours of departure (50% cancellation fee)";
  } else if (hoursUntil < 48) {
    feePct = 25;
    tierLabel = "24 to 48 hours before departure (25% cancellation fee)";
  }
  const cancellationFee = Math.round(totalFare * feePct / 100);
  const estimatedRefund = Math.max(0, totalFare - cancellationFee);
  return { feePct, cancellationFee, estimatedRefund, tierLabel };
}
function isMongoConnected() {
  return usingMongo;
}
async function initDatabase() {
  if (initialized) return;
  const mongoUri = resolveMongoUri();
  try {
    await mongoose2.connect(mongoUri, { serverSelectionTimeoutMS: 2500 });
    usingMongo = true;
    const existingTrainCount = await TrainModel.countDocuments();
    if (existingTrainCount === 0) {
      await TrainModel.insertMany(INITIAL_TRAINS);
    }
    const existingScheduleCount = await TrainScheduleModel.countDocuments();
    if (existingScheduleCount === 0) {
      const trainDocs = await TrainModel.find().lean();
      const plainTrains = trainDocs.map((d) => toPlainTrain(d));
      if (plainTrains.length > 0) {
        await TrainScheduleModel.insertMany(plainTrains.map(buildScheduleRecord));
      }
    }
    console.log("Connected to MongoDB via Mongoose.");
  } catch {
    usingMongo = false;
    console.log("MongoDB not reachable at configured URI; running on persistent local store fallback.");
  }
  if (!usingMongo) {
    readSnapshot();
  }
  const envAdminEmail = cleanText(process.env.ADMIN_EMAIL).toLowerCase();
  const envAdminPass = cleanText(process.env.ADMIN_PASSWORD);
  if (envAdminEmail && envAdminPass.length >= 6) {
    const existing = await findUserByEmail(envAdminEmail);
    const passwordHash = await hashPassword(envAdminPass);
    if (!existing) {
      await createUserRecord({
        name: "System Administrator",
        email: envAdminEmail,
        mobile: "+91 90000 00000",
        passwordHash,
        role: "admin"
      });
    } else if (existing.role !== "admin") {
      await updateUserRecord(existing.id, { role: "admin", passwordHash, active: true });
    }
  }
  initialized = true;
}
function toPlainTrain(doc) {
  const obj = doc;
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
      availableSeats: c.availableSeats
    })),
    schedule: (obj.schedule || []).map((s) => ({
      station: s.station,
      code: s.code,
      arrivalTime: s.arrivalTime,
      departureTime: s.departureTime,
      day: s.day,
      distanceKm: s.distanceKm,
      platform: s.platform
    })),
    createdAt: typeof obj.createdAt === "string" ? obj.createdAt : (/* @__PURE__ */ new Date()).toISOString(),
    updatedAt: typeof obj.updatedAt === "string" ? obj.updatedAt : (/* @__PURE__ */ new Date()).toISOString()
  };
}
function toPlainUser(doc) {
  const obj = doc;
  return {
    id: obj.id,
    name: obj.name,
    email: obj.email,
    mobile: obj.mobile,
    passwordHash: obj.passwordHash,
    role: obj.role,
    active: obj.active !== false,
    createdAt: typeof obj.createdAt === "string" ? obj.createdAt : (/* @__PURE__ */ new Date()).toISOString()
  };
}
function toPlainBooking(doc) {
  const obj = doc;
  const plain = {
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
    estimatedRefund: obj.estimatedRefund
  };
  plain.status = computeBookingStatus(plain);
  return plain;
}
async function hasAdminAccount() {
  if (cleanText(process.env.ADMIN_EMAIL) && cleanText(process.env.ADMIN_PASSWORD)) {
    return true;
  }
  if (usingMongo) {
    const count = await UserModel.countDocuments({ role: "admin" });
    return count > 0;
  }
  const snap = readSnapshot();
  return snap.users.some((u) => u.role === "admin");
}
async function findUserByEmail(email) {
  const normalized = cleanText(email).toLowerCase();
  if (!normalized) return null;
  if (usingMongo) {
    const doc = await UserModel.findOne({ email: normalized }).lean();
    return doc ? toPlainUser(doc) : null;
  }
  const snap = readSnapshot();
  return snap.users.find((u) => u.email.toLowerCase() === normalized) || null;
}
async function findUserById(id) {
  const cleanId = cleanText(id);
  if (!cleanId) return null;
  if (usingMongo) {
    const doc = await UserModel.findOne({ id: cleanId }).lean();
    return doc ? toPlainUser(doc) : null;
  }
  const snap = readSnapshot();
  return snap.users.find((u) => u.id === cleanId) || null;
}
async function createUserRecord(input) {
  return runAtomic(async () => {
    const email = input.email.trim().toLowerCase();
    const record = {
      id: `usr-${crypto2.randomUUID().slice(0, 8)}`,
      name: input.name.trim(),
      email,
      mobile: input.mobile.trim(),
      passwordHash: input.passwordHash,
      role: input.role,
      active: true,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    if (usingMongo) {
      const exists = await UserModel.findOne({ email }).lean();
      if (exists) throw new Error("An account with this email already exists.");
      await UserModel.create(record);
      return record;
    }
    const snap = readSnapshot();
    if (snap.users.some((u) => u.email.toLowerCase() === email)) {
      throw new Error("An account with this email already exists.");
    }
    snap.users.push(record);
    writeSnapshot(snap);
    return record;
  });
}
async function setupFirstAdminAtomically(input) {
  return runAtomic(async () => {
    if (cleanText(process.env.ADMIN_EMAIL) && cleanText(process.env.ADMIN_PASSWORD)) {
      throw new Error("Administrator account is already configured via environment settings.");
    }
    const email = input.email.trim().toLowerCase();
    const record = {
      id: `usr-${crypto2.randomUUID().slice(0, 8)}`,
      name: input.name.trim(),
      email,
      mobile: input.mobile.trim(),
      passwordHash: input.passwordHash,
      role: "admin",
      active: true,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    if (usingMongo) {
      const adminExists = await UserModel.countDocuments({ role: "admin" });
      if (adminExists > 0) {
        throw new Error("First-run admin setup has already been completed.");
      }
      const emailExists = await UserModel.findOne({ email }).lean();
      if (emailExists) {
        throw new Error("An account with this email already exists.");
      }
      await UserModel.create(record);
      return record;
    }
    const snap = readSnapshot();
    if (snap.users.some((u) => u.role === "admin")) {
      throw new Error("First-run admin setup has already been completed.");
    }
    if (snap.users.some((u) => u.email.toLowerCase() === email)) {
      throw new Error("An account with this email already exists.");
    }
    snap.users.push(record);
    writeSnapshot(snap);
    return record;
  });
}
async function updateUserRecord(id, updates) {
  return runAtomic(async () => {
    if (usingMongo) {
      const doc = await UserModel.findOneAndUpdate({ id }, { $set: updates }, { new: true }).lean();
      return doc ? toPlainUser(doc) : null;
    }
    const snap = readSnapshot();
    const idx = snap.users.findIndex((u) => u.id === id);
    if (idx === -1) return null;
    snap.users[idx] = { ...snap.users[idx], ...updates };
    writeSnapshot(snap);
    return snap.users[idx];
  });
}
async function listUsers(search) {
  const q = cleanText(search).toLowerCase();
  let users;
  if (usingMongo) {
    const docs = await UserModel.find().sort({ createdAt: -1 }).lean();
    users = docs.map((d) => toPlainUser(d));
  } else {
    users = [...readSnapshot().users].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  if (!q) return users;
  return users.filter(
    (u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.mobile.toLowerCase().includes(q) || u.role.toLowerCase().includes(q)
  );
}
async function listTrains(filters) {
  let trains;
  if (usingMongo) {
    const docs = await TrainModel.find().sort({ trainNumber: 1 }).lean();
    trains = docs.map((d) => toPlainTrain(d));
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
      const matchEndpoints = t.source.toLowerCase().includes(src) || t.sourceCode.toLowerCase().includes(src);
      const matchStops = t.schedule.some(
        (s) => s.station.toLowerCase().includes(src) || s.code.toLowerCase().includes(src)
      );
      return matchEndpoints || matchStops;
    });
  }
  if (dst) {
    trains = trains.filter((t) => {
      const matchEndpoints = t.destination.toLowerCase().includes(dst) || t.destinationCode.toLowerCase().includes(dst);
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
      return (t.source.toLowerCase().includes(src) || t.sourceCode.toLowerCase().includes(src)) && (t.destination.toLowerCase().includes(dst) || t.destinationCode.toLowerCase().includes(dst));
    });
  }
  const coach = cleanText(filters?.coachClass).toUpperCase();
  if (coach && ["1A", "2A", "3A", "SL", "2S"].includes(coach)) {
    trains = trains.filter((t) => t.classes.some((c) => c.code === coach && c.availableSeats > 0));
  }
  const dateStr = normalizeDateStr(cleanText(filters?.date));
  if (dateStr) {
    const weekdayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const dayIdx = (/* @__PURE__ */ new Date(`${dateStr}T00:00:00`)).getDay();
    const targetDay = weekdayNames[dayIdx];
    if (targetDay) {
      trains = trains.filter(
        (t) => !Array.isArray(t.runningDays) || t.runningDays.length === 0 || t.runningDays.includes(targetDay)
      );
    }
  }
  const sortBy = cleanText(filters?.sortBy);
  if (sortBy === "fare-asc") {
    trains.sort((a, b) => a.baseFare - b.baseFare);
  } else if (sortBy === "fare-desc") {
    trains.sort((a, b) => b.baseFare - a.baseFare);
  } else if (sortBy === "departure-asc") {
    trains.sort((a, b) => parseMinutesFromTime(a.departureTime) - parseMinutesFromTime(b.departureTime));
  } else if (sortBy === "departure-desc") {
    trains.sort((a, b) => parseMinutesFromTime(b.departureTime) - parseMinutesFromTime(a.departureTime));
  }
  return trains;
}
async function getTrainById(id) {
  const cleanId = cleanText(id);
  if (!cleanId) return null;
  if (usingMongo) {
    const doc = await TrainModel.findOne({ id: cleanId }).lean();
    return doc ? toPlainTrain(doc) : null;
  }
  const snap = readSnapshot();
  return snap.trains.find((t) => t.id === cleanId) || null;
}
async function createTrainRecord(payload) {
  return runAtomic(async () => {
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const record = {
      id: `trn-${crypto2.randomUUID().slice(0, 8)}`,
      ...payload,
      sourceCode: payload.sourceCode.toUpperCase(),
      destinationCode: payload.destinationCode.toUpperCase(),
      createdAt: now,
      updatedAt: now
    };
    if (usingMongo) {
      const exists = await TrainModel.findOne({ trainNumber: record.trainNumber }).lean();
      if (exists) throw new Error("A train with this train number already exists.");
      await TrainModel.create(record);
      await TrainScheduleModel.create(buildScheduleRecord(record));
      return record;
    }
    const snap = readSnapshot();
    if (snap.trains.some((t) => t.trainNumber === record.trainNumber)) {
      throw new Error("A train with this train number already exists.");
    }
    snap.trains.push(record);
    snap.schedules.push(buildScheduleRecord(record));
    writeSnapshot(snap);
    return record;
  });
}
async function updateTrainRecord(id, updates) {
  return runAtomic(async () => {
    const now = (/* @__PURE__ */ new Date()).toISOString();
    if (usingMongo) {
      const doc = await TrainModel.findOneAndUpdate(
        { id },
        { $set: { ...updates, updatedAt: now } },
        { new: true }
      ).lean();
      if (!doc) return null;
      const plain = toPlainTrain(doc);
      const sched2 = buildScheduleRecord(plain);
      await TrainScheduleModel.findOneAndUpdate(
        { trainId: plain.id },
        { $set: sched2 },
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
async function deleteTrainRecord(id) {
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
async function createBookingAtomic(input) {
  return runAtomic(async () => {
    const journeyDate = normalizeDateStr(input.journeyDate);
    if (!journeyDate) {
      throw new Error("Please provide a valid journey date (YYYY-MM-DD).");
    }
    const passengerCount = input.passengers.length;
    if (passengerCount < 1 || passengerCount > 6) {
      throw new Error("You can book between 1 and 6 passengers per ticket.");
    }
    if (usingMongo) {
      const updatedTrainDoc = await TrainModel.findOneAndUpdate(
        {
          id: input.trainId,
          active: true,
          classes: {
            $elemMatch: {
              code: input.coachClass,
              availableSeats: { $gte: passengerCount }
            }
          }
        },
        { $inc: { "classes.$.availableSeats": -passengerCount } },
        { new: false }
      ).lean();
      if (!updatedTrainDoc) {
        throw new Error("Insufficient seats available in the selected coach class.");
      }
      const trainBefore = toPlainTrain(updatedTrainDoc);
      const cls2 = trainBefore.classes.find((c) => c.code === input.coachClass);
      if (!cls2) {
        throw new Error("Selected coach class is not available on this train.");
      }
      const seatLabels2 = allocateSeatLabels(input.coachClass, cls2.availableSeats, cls2.totalSeats, passengerCount);
      const passengers2 = input.passengers.map((p, idx) => ({
        fullName: p.fullName.trim(),
        age: p.age,
        gender: p.gender,
        berthPreference: p.berthPreference || "No Preference",
        seatNumber: seatLabels2[idx]
      }));
      const farePerPassenger2 = cls2.fare;
      const baseAmount2 = farePerPassenger2 * passengerCount;
      const serviceCharge2 = Math.round(passengerCount * 45 + baseAmount2 * 0.025);
      const totalFare2 = baseAmount2 + serviceCharge2;
      const pnr2 = `RR${String(Math.floor(1e7 + crypto2.randomInt(89999999)))}`;
      const booking2 = {
        id: `bkg-${crypto2.randomUUID().slice(0, 8)}`,
        pnr: pnr2,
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
        passengers: passengers2,
        seatNumbers: seatLabels2,
        farePerPassenger: farePerPassenger2,
        baseAmount: baseAmount2,
        serviceCharge: serviceCharge2,
        totalFare: totalFare2,
        status: "Confirmed",
        bookedAt: (/* @__PURE__ */ new Date()).toISOString()
      };
      await BookingModel.create(booking2);
      await PaymentModel.create(buildPaymentRecord(booking2));
      return booking2;
    }
    const snap = readSnapshot();
    const train = snap.trains.find((t) => t.id === input.trainId && t.active);
    if (!train) {
      throw new Error("Selected train could not be found or is currently inactive.");
    }
    const cls = train.classes.find((c) => c.code === input.coachClass);
    if (!cls) {
      throw new Error("Selected coach class is not offered on this train.");
    }
    if (cls.availableSeats < passengerCount) {
      throw new Error(
        `Only ${cls.availableSeats} seat${cls.availableSeats === 1 ? "" : "s"} remain in ${COACH_CLASS_LABELS[input.coachClass]}.`
      );
    }
    const seatLabels = allocateSeatLabels(input.coachClass, cls.availableSeats, cls.totalSeats, passengerCount);
    cls.availableSeats -= passengerCount;
    train.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
    const passengers = input.passengers.map((p, idx) => ({
      fullName: p.fullName.trim(),
      age: p.age,
      gender: p.gender,
      berthPreference: p.berthPreference || "No Preference",
      seatNumber: seatLabels[idx]
    }));
    const farePerPassenger = cls.fare;
    const baseAmount = farePerPassenger * passengerCount;
    const serviceCharge = Math.round(passengerCount * 45 + baseAmount * 0.025);
    const totalFare = baseAmount + serviceCharge;
    snap.pnrCounter += 1;
    const pnr = `RR${snap.pnrCounter}`;
    const booking = {
      id: `bkg-${crypto2.randomUUID().slice(0, 8)}`,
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
      status: "Confirmed",
      bookedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    snap.bookings.unshift(booking);
    snap.payments.unshift(buildPaymentRecord(booking));
    writeSnapshot(snap);
    return booking;
  });
}
async function listBookings(filters) {
  let bookings;
  if (usingMongo) {
    const docs = await BookingModel.find().sort({ bookedAt: -1 }).lean();
    bookings = docs.map((d) => toPlainBooking(d));
  } else {
    bookings = readSnapshot().bookings.map((b) => ({
      ...b,
      status: computeBookingStatus(b)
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
  if (status && ["Confirmed", "Cancelled", "Completed"].includes(status)) {
    bookings = bookings.filter((b) => b.status === status);
  }
  return bookings;
}
async function getBookingByPnr(pnr) {
  const cleanPnr = cleanText(pnr).toUpperCase();
  if (!cleanPnr) return null;
  if (usingMongo) {
    const doc = await BookingModel.findOne({ pnr: cleanPnr }).lean();
    return doc ? toPlainBooking(doc) : null;
  }
  const snap = readSnapshot();
  const found = snap.bookings.find((b) => b.pnr.toUpperCase() === cleanPnr);
  return found ? { ...found, status: computeBookingStatus(found) } : null;
}
async function cancelBookingAtomic(input) {
  return runAtomic(async () => {
    const cleanPnr = cleanText(input.pnr).toUpperCase();
    const reason = cleanText(input.reason) || "Cancelled by passenger";
    const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    if (usingMongo) {
      const bookingDoc = await BookingModel.findOne({ pnr: cleanPnr }).lean();
      if (!bookingDoc) throw new Error("Booking not found for that PNR.");
      const booking2 = toPlainBooking(bookingDoc);
      if (input.requesterRole !== "admin" && booking2.userId !== input.requesterId) {
        throw new Error("You can only cancel your own bookings.");
      }
      if (booking2.status === "Cancelled") {
        throw new Error("This booking has already been cancelled.");
      }
      if (booking2.journeyDate < today) {
        throw new Error("Completed or past journeys cannot be cancelled.");
      }
      const policy2 = calculateCancellationPolicy(booking2.totalFare, booking2.journeyDate);
      const cancelledAt = (/* @__PURE__ */ new Date()).toISOString();
      const seatCount = booking2.passengers.length;
      const updatedDoc = await BookingModel.findOneAndUpdate(
        { pnr: cleanPnr, status: { $ne: "Cancelled" } },
        {
          $set: {
            status: "Cancelled",
            cancelledAt,
            cancellationReason: reason,
            cancellationFee: policy2.cancellationFee,
            estimatedRefund: policy2.estimatedRefund
          }
        },
        { new: true }
      ).lean();
      if (!updatedDoc) {
        throw new Error("This booking has already been cancelled.");
      }
      await TrainModel.updateOne(
        { id: booking2.trainId, "classes.code": booking2.coachClass },
        { $inc: { "classes.$.availableSeats": seatCount } }
      );
      await PaymentModel.updateOne(
        { pnr: cleanPnr },
        {
          $set: {
            status: "Refund_Pending_Policy",
            cancellationFee: policy2.cancellationFee,
            estimatedRefund: policy2.estimatedRefund,
            note: "Estimated refund recorded per cancellation policy (no live payment gateway transfer).",
            updatedAt: cancelledAt
          }
        }
      );
      return toPlainBooking(updatedDoc);
    }
    const snap = readSnapshot();
    const booking = snap.bookings.find((b) => b.pnr.toUpperCase() === cleanPnr);
    if (!booking) throw new Error("Booking not found for that PNR.");
    if (input.requesterRole !== "admin" && booking.userId !== input.requesterId) {
      throw new Error("You can only cancel your own bookings.");
    }
    if (booking.status === "Cancelled") {
      throw new Error("This booking has already been cancelled.");
    }
    if (booking.journeyDate < today) {
      throw new Error("Completed or past journeys cannot be cancelled.");
    }
    const policy = calculateCancellationPolicy(booking.totalFare, booking.journeyDate);
    booking.status = "Cancelled";
    booking.cancelledAt = (/* @__PURE__ */ new Date()).toISOString();
    booking.cancellationReason = reason;
    booking.cancellationFee = policy.cancellationFee;
    booking.estimatedRefund = policy.estimatedRefund;
    const train = snap.trains.find((t) => t.id === booking.trainId);
    if (train) {
      const cls = train.classes.find((c) => c.code === booking.coachClass);
      if (cls) {
        cls.availableSeats = Math.min(cls.totalSeats, cls.availableSeats + booking.passengers.length);
      }
      train.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
    }
    const payment = snap.payments.find((p) => p.pnr.toUpperCase() === cleanPnr);
    if (payment) {
      payment.status = "Refund_Pending_Policy";
      payment.cancellationFee = policy.cancellationFee;
      payment.estimatedRefund = policy.estimatedRefund;
      payment.note = "Estimated refund recorded per cancellation policy (no live payment gateway transfer).";
      payment.updatedAt = booking.cancelledAt;
    }
    writeSnapshot(snap);
    return { ...booking };
  });
}
async function createContactMessage(input) {
  return runAtomic(async () => {
    const record = {
      id: `msg-${crypto2.randomUUID().slice(0, 8)}`,
      name: input.name.trim(),
      email: input.email.trim(),
      subject: input.subject.trim(),
      message: input.message.trim(),
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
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
async function getAdminAnalytics() {
  const [users, trains, bookings] = await Promise.all([
    listUsers(),
    listTrains({ includeInactive: true }),
    listBookings()
  ]);
  const confirmedBookings = bookings.filter((b) => b.status === "Confirmed").length;
  const cancelledBookings = bookings.filter((b) => b.status === "Cancelled").length;
  const completedBookings = bookings.filter((b) => b.status === "Completed").length;
  const totalAvailableSeats = trains.reduce(
    (sum, t) => sum + t.classes.reduce((cs, c) => cs + c.availableSeats, 0),
    0
  );
  const totalRevenue = bookings.filter((b) => b.status !== "Cancelled").reduce((sum, b) => sum + b.totalFare, 0);
  const classMap = /* @__PURE__ */ new Map();
  ["1A", "2A", "3A", "SL", "2S"].forEach(
    (code) => classMap.set(code, { count: 0, revenue: 0 })
  );
  bookings.forEach((b) => {
    const prev = classMap.get(b.coachClass) || { count: 0, revenue: 0 };
    classMap.set(b.coachClass, {
      count: prev.count + 1,
      revenue: prev.revenue + (b.status !== "Cancelled" ? b.totalFare : 0)
    });
  });
  const routeMap = /* @__PURE__ */ new Map();
  bookings.forEach((b) => {
    const key = `${b.sourceCode} \u2192 ${b.destinationCode}`;
    const prev = routeMap.get(key) || { bookings: 0, revenue: 0 };
    routeMap.set(key, {
      bookings: prev.bookings + 1,
      revenue: prev.revenue + (b.status !== "Cancelled" ? b.totalFare : 0)
    });
  });
  const monthMap = /* @__PURE__ */ new Map();
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  bookings.forEach((b) => {
    const d = new Date(b.bookedAt);
    const key = `${months[d.getMonth()]} ${String(d.getFullYear()).slice(-2)}`;
    const prev = monthMap.get(key) || { confirmed: 0, cancelled: 0 };
    if (b.status === "Cancelled") prev.cancelled += 1;
    else prev.confirmed += 1;
    monthMap.set(key, prev);
  });
  const trainAvailability = trains.map((t) => {
    const avail = t.classes.reduce((s, c) => s + c.availableSeats, 0);
    const total = t.classes.reduce((s, c) => s + c.totalSeats, 0);
    const occupancyPct = total > 0 ? Math.round((total - avail) / total * 100) : 0;
    return {
      trainNumber: t.trainNumber,
      trainName: t.trainName,
      route: `${t.sourceCode} \u2192 ${t.destinationCode}`,
      availableSeats: avail,
      totalSeats: total,
      occupancyPct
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
      revenue: val.revenue
    })),
    bookingsByStatus: [
      { status: "Confirmed", count: confirmedBookings },
      { status: "Completed", count: completedBookings },
      { status: "Cancelled", count: cancelledBookings }
    ],
    popularRoutes: Array.from(routeMap.entries()).map(([route, val]) => ({ route, bookings: val.bookings, revenue: val.revenue })).sort((a, b) => b.bookings - a.bookings).slice(0, 6),
    monthlyBookings: Array.from(monthMap.entries()).map(([month, val]) => ({
      month,
      confirmed: val.confirmed,
      cancelled: val.cancelled
    })),
    recentBookings: bookings.slice(0, 8),
    trainAvailability
  };
}
function toPlainSchedule(doc) {
  const obj = doc;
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
    updatedAt: typeof obj.updatedAt === "string" ? obj.updatedAt : (/* @__PURE__ */ new Date()).toISOString()
  };
}
function toPlainPayment(doc) {
  const obj = doc;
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
    currency: "INR",
    method: "Booking Ledger",
    status: obj.status,
    transactionRef: obj.transactionRef,
    cancellationFee: obj.cancellationFee,
    estimatedRefund: obj.estimatedRefund,
    note: obj.note,
    createdAt: obj.createdAt,
    updatedAt: obj.updatedAt
  };
}
async function listSchedules(trainNumber) {
  const q = cleanText(trainNumber);
  let schedules;
  if (usingMongo) {
    const docs = await TrainScheduleModel.find().sort({ trainNumber: 1 }).lean();
    schedules = docs.map((d) => toPlainSchedule(d));
  } else {
    schedules = [...readSnapshot().schedules].sort((a, b) => a.trainNumber.localeCompare(b.trainNumber));
  }
  if (!q) return schedules;
  return schedules.filter((s) => s.trainNumber === q || s.trainId === q);
}
async function getScheduleByTrainId(trainId) {
  const cleanId = cleanText(trainId);
  if (!cleanId) return null;
  if (usingMongo) {
    const doc = await TrainScheduleModel.findOne({ trainId: cleanId }).lean();
    return doc ? toPlainSchedule(doc) : null;
  }
  return readSnapshot().schedules.find((s) => s.trainId === cleanId) || null;
}
async function listPayments(filters) {
  let payments;
  if (usingMongo) {
    const docs = await PaymentModel.find().sort({ createdAt: -1 }).lean();
    payments = docs.map((d) => toPlainPayment(d));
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
  if (status && ["Recorded", "Refund_Pending_Policy", "Completed"].includes(status)) {
    payments = payments.filter((p) => p.status === status);
  }
  return payments;
}
async function getPaymentByPnr(pnr) {
  const cleanPnr = cleanText(pnr).toUpperCase();
  if (!cleanPnr) return null;
  if (usingMongo) {
    const doc = await PaymentModel.findOne({ pnr: cleanPnr }).lean();
    return doc ? toPlainPayment(doc) : null;
  }
  return readSnapshot().payments.find((p) => p.pnr.toUpperCase() === cleanPnr) || null;
}

// server.ts
var app = express();
var PORT = Number(process.env.PORT) || 3e3;
app.disable("x-powered-by");
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});
var allowedOrigins = /* @__PURE__ */ new Set();
if (process.env.APP_URL) {
  allowedOrigins.add(process.env.APP_URL.replace(/\/$/, ""));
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
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
  })
);
app.use(express.json({ limit: "1mb" }));
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
function isValidMobile(mobile) {
  const digits = mobile.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15;
}
function sanitizeCoachClasses(input) {
  if (!Array.isArray(input) || input.length === 0) {
    throw new Error("At least one coach class is required.");
  }
  const validCodes = ["1A", "2A", "3A", "SL", "2S"];
  return input.map((item) => {
    const raw = item;
    const code = String(raw.code || "").toUpperCase();
    if (!validCodes.includes(code)) {
      throw new Error(`Invalid coach class code: ${code}`);
    }
    const fare = Number(raw.fare);
    const totalSeats = Number(raw.totalSeats);
    const availableSeats = raw.availableSeats !== void 0 ? Number(raw.availableSeats) : totalSeats;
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
      availableSeats
    };
  });
}
function sanitizeSchedule(input) {
  if (!Array.isArray(input)) return [];
  return input.map((item, idx) => {
    const raw = item;
    return {
      station: String(raw.station || "").trim(),
      code: String(raw.code || "").trim().toUpperCase(),
      arrivalTime: String(raw.arrivalTime || (idx === 0 ? "Origin" : "00:00")).trim(),
      departureTime: String(raw.departureTime || "Terminus").trim(),
      day: Math.max(1, Math.floor(Number(raw.day) || 1)),
      distanceKm: Math.max(0, Math.round(Number(raw.distanceKm) || 0)),
      platform: String(raw.platform || "1").trim()
    };
  }).filter((s) => s.station.length > 0 && s.code.length > 0);
}
app.get("/api/health", async (_req, res) => {
  res.json({
    ok: true,
    databaseMode: isMongoConnected() ? "mongodb" : "persistent-local-store",
    collections: ["users", "trains", "trainschedules", "bookings", "payments"],
    stations: POPULAR_STATIONS
  });
});
app.get("/api/stations", (_req, res) => {
  res.json({ stations: POPULAR_STATIONS });
});
app.get("/api/auth/setup-status", async (_req, res) => {
  try {
    const adminConfigured = await hasAdminAccount();
    res.json({ adminConfigured });
  } catch {
    res.status(500).json({ error: "Unable to verify setup status." });
  }
});
app.post("/api/auth/setup-admin", async (req, res) => {
  try {
    const body = req.body;
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const mobile = String(body.mobile || "").trim();
    const password = String(body.password || "");
    if (name.length < 2) {
      res.status(400).json({ error: "Please enter the administrator full name." });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: "Please enter a valid email address." });
      return;
    }
    if (!isValidMobile(mobile)) {
      res.status(400).json({ error: "Please enter a valid mobile number." });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({ error: "Password must be at least 6 characters long." });
      return;
    }
    const passwordHash = await hashPassword(password);
    const admin = await setupFirstAdminAtomically({ name, email, mobile, passwordHash });
    const token = signToken(admin);
    res.status(201).json({ user: sanitizeUser(admin), token });
  } catch (err) {
    res.status(409).json({ error: err instanceof Error ? err.message : "Unable to complete admin setup." });
  }
});
app.post("/api/auth/register", async (req, res) => {
  try {
    const body = req.body;
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const mobile = String(body.mobile || "").trim();
    const password = String(body.password || "");
    const confirmPassword = String(body.confirmPassword ?? password);
    if (name.length < 2) {
      res.status(400).json({ error: "Full name must be at least 2 characters." });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: "Please provide a valid email address." });
      return;
    }
    if (!isValidMobile(mobile)) {
      res.status(400).json({ error: "Please provide a valid mobile number." });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({ error: "Password must be at least 6 characters long." });
      return;
    }
    if (password !== confirmPassword) {
      res.status(400).json({ error: "Passwords do not match." });
      return;
    }
    const passwordHash = await hashPassword(password);
    const user = await createUserRecord({
      name,
      email,
      mobile,
      passwordHash,
      role: "customer"
    });
    const token = signToken(user);
    res.status(201).json({ user: sanitizeUser(user), token });
  } catch (err) {
    res.status(409).json({ error: err instanceof Error ? err.message : "Registration failed." });
  }
});
app.post("/api/auth/login", async (req, res) => {
  try {
    const body = req.body;
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    if (!isValidEmail(email) || !password) {
      res.status(400).json({ error: "Please enter both email address and password." });
      return;
    }
    const user = await findUserByEmail(email);
    if (!user) {
      res.status(401).json({ error: "Invalid email address or password." });
      return;
    }
    if (!user.active) {
      res.status(403).json({ error: "Your account has been suspended. Please contact support." });
      return;
    }
    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      res.status(401).json({ error: "Invalid email address or password." });
      return;
    }
    const token = signToken(user);
    res.json({ user: sanitizeUser(user), token });
  } catch {
    res.status(500).json({ error: "Unable to sign in right now." });
  }
});
app.get("/api/auth/me", authenticate, async (req, res) => {
  try {
    const user = await findUserById(req.auth.sub);
    if (!user || !user.active) {
      res.status(401).json({ error: "Account not found or inactive." });
      return;
    }
    res.json({ user: sanitizeUser(user) });
  } catch {
    res.status(500).json({ error: "Unable to retrieve user profile." });
  }
});
app.put("/api/auth/profile", authenticate, async (req, res) => {
  try {
    const body = req.body;
    const name = String(body.name || "").trim();
    const mobile = String(body.mobile || "").trim();
    if (name.length < 2) {
      res.status(400).json({ error: "Full name must be at least 2 characters." });
      return;
    }
    if (!isValidMobile(mobile)) {
      res.status(400).json({ error: "Please provide a valid mobile number." });
      return;
    }
    const updates = { name, mobile };
    if (body.newPassword && String(body.newPassword).length > 0) {
      const nextPass = String(body.newPassword);
      if (nextPass.length < 6) {
        res.status(400).json({ error: "New password must be at least 6 characters long." });
        return;
      }
      updates.passwordHash = await hashPassword(nextPass);
    }
    const updated = await updateUserRecord(req.auth.sub, updates);
    if (!updated) {
      res.status(404).json({ error: "User profile not found." });
      return;
    }
    res.json({ user: sanitizeUser(updated) });
  } catch {
    res.status(500).json({ error: "Unable to update profile." });
  }
});
app.get("/api/trains", async (req, res) => {
  try {
    const trains = await listTrains({
      source: typeof req.query.source === "string" ? req.query.source : void 0,
      destination: typeof req.query.destination === "string" ? req.query.destination : void 0,
      coachClass: typeof req.query.coachClass === "string" ? req.query.coachClass : void 0,
      sortBy: typeof req.query.sortBy === "string" ? req.query.sortBy : void 0,
      date: typeof req.query.date === "string" ? req.query.date : void 0,
      featuredOnly: req.query.featured === "true",
      includeInactive: false
    });
    res.json({ trains });
  } catch {
    res.status(500).json({ error: "Unable to load trains." });
  }
});
app.get("/api/trains/:id", async (req, res) => {
  try {
    const train = await getTrainById(req.params.id);
    if (!train) {
      res.status(404).json({ error: "Train not found." });
      return;
    }
    res.json({ train });
  } catch {
    res.status(500).json({ error: "Unable to load train details." });
  }
});
app.get("/api/schedules", async (req, res) => {
  try {
    const schedules = await listSchedules(
      typeof req.query.trainNumber === "string" ? req.query.trainNumber : void 0
    );
    res.json({ schedules });
  } catch {
    res.status(500).json({ error: "Unable to load train schedules." });
  }
});
app.get("/api/schedules/:trainId", async (req, res) => {
  try {
    const schedule = await getScheduleByTrainId(req.params.trainId);
    if (!schedule) {
      res.status(404).json({ error: "Train schedule not found." });
      return;
    }
    res.json({ schedule });
  } catch {
    res.status(500).json({ error: "Unable to load train schedule." });
  }
});
app.post("/api/bookings", authenticate, async (req, res) => {
  try {
    const body = req.body;
    const trainId = String(body.trainId || "").trim();
    const journeyDate = String(body.journeyDate || "").trim();
    const coachClass = String(body.coachClass || "").trim().toUpperCase();
    const rawPassengers = Array.isArray(body.passengers) ? body.passengers : [];
    if (!trainId) {
      res.status(400).json({ error: "Please select a train." });
      return;
    }
    if (!["1A", "2A", "3A", "SL", "2S"].includes(coachClass)) {
      res.status(400).json({ error: "Please select a valid coach class." });
      return;
    }
    const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(journeyDate) || journeyDate < today) {
      res.status(400).json({ error: "Journey date must be today or a future date." });
      return;
    }
    if (rawPassengers.length < 1 || rawPassengers.length > 6) {
      res.status(400).json({ error: "Please add between 1 and 6 passengers." });
      return;
    }
    const validBerths = [
      "No Preference",
      "Lower",
      "Middle",
      "Upper",
      "Side Lower",
      "Side Upper",
      "Window"
    ];
    const passengers = rawPassengers.map((p, idx) => {
      const rp = p;
      const fullName = String(rp.fullName || "").trim();
      const age = Math.floor(Number(rp.age));
      const gender = String(rp.gender || "");
      const berth = String(rp.berthPreference || "No Preference");
      if (fullName.length < 2) {
        throw new Error(`Passenger ${idx + 1}: Please enter a valid full name.`);
      }
      if (!Number.isInteger(age) || age < 1 || age > 120) {
        throw new Error(`Passenger ${idx + 1}: Age must be between 1 and 120.`);
      }
      if (!["Male", "Female", "Other"].includes(gender)) {
        throw new Error(`Passenger ${idx + 1}: Please select a valid gender.`);
      }
      return {
        fullName,
        age,
        gender,
        berthPreference: validBerths.includes(berth) ? berth : "No Preference"
      };
    });
    const user = await findUserById(req.auth.sub);
    if (!user) {
      res.status(401).json({ error: "User session is invalid." });
      return;
    }
    const booking = await createBookingAtomic({
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      trainId,
      journeyDate,
      coachClass,
      passengers
    });
    res.status(201).json({ booking });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : "Booking could not be completed." });
  }
});
app.get("/api/bookings/my", authenticate, async (req, res) => {
  try {
    const bookings = await listBookings({
      userId: req.auth.sub,
      pnr: typeof req.query.pnr === "string" ? req.query.pnr : void 0,
      status: typeof req.query.status === "string" ? req.query.status : void 0
    });
    res.json({ bookings });
  } catch {
    res.status(500).json({ error: "Unable to load your bookings." });
  }
});
app.get("/api/bookings/pnr/:pnr", authenticate, async (req, res) => {
  try {
    const booking = await getBookingByPnr(req.params.pnr);
    if (!booking) {
      res.status(404).json({ error: "No booking found matching that PNR number." });
      return;
    }
    if (req.auth.role !== "admin" && booking.userId !== req.auth.sub) {
      res.status(403).json({ error: "You do not have permission to view this booking." });
      return;
    }
    const policy = booking.status === "Confirmed" ? calculateCancellationPolicy(booking.totalFare, booking.journeyDate) : null;
    res.json({ booking, cancellationPolicy: policy });
  } catch {
    res.status(500).json({ error: "Unable to lookup PNR." });
  }
});
app.post("/api/bookings/pnr/:pnr/cancel", authenticate, async (req, res) => {
  try {
    const reason = String(req.body?.reason || "").trim();
    const booking = await cancelBookingAtomic({
      pnr: req.params.pnr,
      requesterId: req.auth.sub,
      requesterRole: req.auth.role,
      reason: reason || "Passenger requested cancellation"
    });
    res.json({ booking });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : "Unable to cancel booking." });
  }
});
app.get("/api/payments/my", authenticate, async (req, res) => {
  try {
    const payments = await listPayments({
      userId: req.auth.sub,
      pnr: typeof req.query.pnr === "string" ? req.query.pnr : void 0,
      status: typeof req.query.status === "string" ? req.query.status : void 0
    });
    res.json({ payments });
  } catch {
    res.status(500).json({ error: "Unable to load payment records." });
  }
});
app.get("/api/payments/pnr/:pnr", authenticate, async (req, res) => {
  try {
    const payment = await getPaymentByPnr(req.params.pnr);
    if (!payment) {
      res.status(404).json({ error: "No payment record found for that PNR number." });
      return;
    }
    if (req.auth.role !== "admin" && payment.userId !== req.auth.sub) {
      res.status(403).json({ error: "You do not have permission to view this payment record." });
      return;
    }
    res.json({ payment });
  } catch {
    res.status(500).json({ error: "Unable to lookup payment record." });
  }
});
app.post("/api/contact", async (req, res) => {
  try {
    const body = req.body;
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim();
    const subject = String(body.subject || "").trim();
    const message = String(body.message || "").trim();
    if (name.length < 2 || !isValidEmail(email) || subject.length < 3 || message.length < 10) {
      res.status(400).json({ error: "Please complete all fields with a message of at least 10 characters." });
      return;
    }
    const saved = await createContactMessage({ name, email, subject, message });
    res.status(201).json({ message: saved });
  } catch {
    res.status(500).json({ error: "Unable to submit your inquiry right now." });
  }
});
app.get("/api/admin/analytics", authenticate, requireAdmin, async (_req, res) => {
  try {
    const analytics = await getAdminAnalytics();
    res.json(analytics);
  } catch {
    res.status(500).json({ error: "Unable to load dashboard analytics." });
  }
});
app.get("/api/admin/trains", authenticate, requireAdmin, async (_req, res) => {
  try {
    const trains = await listTrains({ includeInactive: true });
    res.json({ trains });
  } catch {
    res.status(500).json({ error: "Unable to load trains." });
  }
});
app.post("/api/admin/trains", authenticate, requireAdmin, async (req, res) => {
  try {
    const body = req.body;
    const trainName = String(body.trainName || "").trim();
    const trainNumber = String(body.trainNumber || "").trim();
    const source = String(body.source || "").trim();
    const sourceCode = String(body.sourceCode || "").trim().toUpperCase();
    const destination = String(body.destination || "").trim();
    const destinationCode = String(body.destinationCode || "").trim().toUpperCase();
    const departureTime = String(body.departureTime || "").trim();
    const arrivalTime = String(body.arrivalTime || "").trim();
    const duration = String(body.duration || "").trim();
    const distanceKm = Math.max(1, Math.round(Number(body.distanceKm) || 100));
    const type = String(body.type || "Superfast Express").trim();
    const runningDays = Array.isArray(body.runningDays) ? body.runningDays.map((d) => String(d)).filter(Boolean) : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const amenities = Array.isArray(body.amenities) ? body.amenities.map((a) => String(a).trim()).filter(Boolean) : [];
    const classes = sanitizeCoachClasses(body.classes);
    const schedule = sanitizeSchedule(body.schedule);
    if (!trainName || !trainNumber || !source || !sourceCode || !destination || !destinationCode || !departureTime || !arrivalTime || !duration) {
      res.status(400).json({ error: "Please fill in all required train details." });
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
      schedule: schedule.length >= 2 ? schedule : [
        { station: source, code: sourceCode, arrivalTime: "Origin", departureTime, day: 1, distanceKm: 0, platform: "1" },
        { station: destination, code: destinationCode, arrivalTime, departureTime: "Terminus", day: 1, distanceKm, platform: "1" }
      ]
    });
    res.status(201).json({ train: created });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : "Unable to add train." });
  }
});
app.put("/api/admin/trains/:id", authenticate, requireAdmin, async (req, res) => {
  try {
    const body = req.body;
    const updates = {};
    if (typeof body.trainName === "string" && body.trainName.trim()) updates.trainName = body.trainName.trim();
    if (typeof body.trainNumber === "string" && body.trainNumber.trim()) updates.trainNumber = body.trainNumber.trim();
    if (typeof body.source === "string" && body.source.trim()) updates.source = body.source.trim();
    if (typeof body.sourceCode === "string" && body.sourceCode.trim()) updates.sourceCode = body.sourceCode.trim().toUpperCase();
    if (typeof body.destination === "string" && body.destination.trim()) updates.destination = body.destination.trim();
    if (typeof body.destinationCode === "string" && body.destinationCode.trim()) updates.destinationCode = body.destinationCode.trim().toUpperCase();
    if (typeof body.departureTime === "string" && body.departureTime.trim()) updates.departureTime = body.departureTime.trim();
    if (typeof body.arrivalTime === "string" && body.arrivalTime.trim()) updates.arrivalTime = body.arrivalTime.trim();
    if (typeof body.duration === "string" && body.duration.trim()) updates.duration = body.duration.trim();
    if (typeof body.type === "string" && body.type.trim()) updates.type = body.type.trim();
    if (body.distanceKm !== void 0) updates.distanceKm = Math.max(1, Math.round(Number(body.distanceKm) || 1));
    if (typeof body.featured === "boolean") updates.featured = body.featured;
    if (typeof body.active === "boolean") updates.active = body.active;
    if (Array.isArray(body.runningDays)) updates.runningDays = body.runningDays.map((d) => String(d)).filter(Boolean);
    if (Array.isArray(body.amenities)) updates.amenities = body.amenities.map((a) => String(a).trim()).filter(Boolean);
    if (body.classes !== void 0) {
      const classes = sanitizeCoachClasses(body.classes);
      updates.classes = classes;
      updates.baseFare = Math.min(...classes.map((c) => c.fare));
    }
    if (body.schedule !== void 0) {
      updates.schedule = sanitizeSchedule(body.schedule);
    }
    const updated = await updateTrainRecord(req.params.id, updates);
    if (!updated) {
      res.status(404).json({ error: "Train not found." });
      return;
    }
    res.json({ train: updated });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : "Unable to update train." });
  }
});
app.delete("/api/admin/trains/:id", authenticate, requireAdmin, async (req, res) => {
  try {
    const deleted = await deleteTrainRecord(req.params.id);
    if (!deleted) {
      res.status(404).json({ error: "Train not found." });
      return;
    }
    res.json({ deleted: true });
  } catch {
    res.status(500).json({ error: "Unable to delete train." });
  }
});
app.get("/api/admin/users", authenticate, requireAdmin, async (req, res) => {
  try {
    const users = await listUsers(typeof req.query.search === "string" ? req.query.search : void 0);
    res.json({ users: users.map(sanitizeUser) });
  } catch {
    res.status(500).json({ error: "Unable to load users." });
  }
});
app.patch("/api/admin/users/:id", authenticate, requireAdmin, async (req, res) => {
  try {
    const targetId = req.params.id;
    const body = req.body;
    const updates = {};
    if (typeof body.active === "boolean") {
      if (targetId === req.auth.sub && body.active === false) {
        res.status(400).json({ error: "You cannot deactivate your own administrator account." });
        return;
      }
      updates.active = body.active;
    }
    if (body.role === "customer" || body.role === "admin") {
      if (targetId === req.auth.sub && body.role !== "admin") {
        res.status(400).json({ error: "You cannot remove your own administrator role." });
        return;
      }
      updates.role = body.role;
    }
    const updated = await updateUserRecord(targetId, updates);
    if (!updated) {
      res.status(404).json({ error: "User not found." });
      return;
    }
    res.json({ user: sanitizeUser(updated) });
  } catch {
    res.status(500).json({ error: "Unable to update user account." });
  }
});
app.get("/api/admin/bookings", authenticate, requireAdmin, async (req, res) => {
  try {
    const bookings = await listBookings({
      pnr: typeof req.query.pnr === "string" ? req.query.pnr : void 0,
      date: typeof req.query.date === "string" ? req.query.date : void 0,
      status: typeof req.query.status === "string" ? req.query.status : void 0
    });
    res.json({ bookings });
  } catch {
    res.status(500).json({ error: "Unable to load bookings." });
  }
});
app.get("/api/admin/payments", authenticate, requireAdmin, async (req, res) => {
  try {
    const payments = await listPayments({
      pnr: typeof req.query.pnr === "string" ? req.query.pnr : void 0,
      status: typeof req.query.status === "string" ? req.query.status : void 0
    });
    res.json({ payments });
  } catch {
    res.status(500).json({ error: "Unable to load payment records." });
  }
});
app.use("/api", (_req, res) => {
  res.status(404).json({ error: "API endpoint not found." });
});
async function startServer() {
  await initDatabase();
  const isProd = process.env.NODE_ENV === "production";
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path2.resolve(process.cwd(), "dist");
    if (fs2.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get("*", (_req, res) => {
        res.sendFile(path2.join(distDir, "index.html"));
      });
    }
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`RailReserve server listening on http://localhost:${PORT}`);
  });
}
startServer().catch((err) => {
  console.error("Failed to start RailReserve server:", err);
  process.exit(1);
});
