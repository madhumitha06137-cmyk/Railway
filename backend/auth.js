import crypto from "crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
const JWT_SECRET = process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length >= 16 ? process.env.JWT_SECRET.trim() : crypto.randomBytes(32).toString("hex");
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
export {
  authenticate,
  hashPassword,
  requireAdmin,
  sanitizeUser,
  signToken,
  verifyPassword
};
