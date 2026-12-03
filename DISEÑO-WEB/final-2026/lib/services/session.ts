import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import {
  randomBytes,
  randomUUID,
  scrypt as scryptCallback,
  timingSafeEqual,
} from "node:crypto";
import {
  findUserByEmail,
  findUserById,
  isEmailUniqueConstraintError,
  upsertUser,
} from "@/lib/repositories/reservations";

function deriveKey(password: string, salt: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scryptCallback(password, salt, 64, (error, key) => {
      if (error) reject(error);
      else resolve(key as Buffer);
    });
  });
}
const SESSION_COOKIE = "cineclub-session";
const sessionSecret = () => {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32)
    throw new Error("SESSION_SECRET must contain at least 32 characters");
  return new TextEncoder().encode(secret);
};

export type UserRole = "alumno" | "admin";
export type SessionUser = { id: string; email: string; role: UserRole };

export function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  return deriveKey(password, salt).then(
    (key) => `${salt}:${key.toString("hex")}`,
  );
}

export async function verifyPassword(
  password: string,
  stored: string,
): Promise<boolean> {
  const [salt, expectedHex] = stored.split(":");
  if (!salt || !expectedHex) return false;
  const actual = await deriveKey(password, salt);
  const expected = Buffer.from(expectedHex, "hex");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export async function registerUser(
  email: string,
  password: string,
): Promise<SessionUser> {
  const normalizedEmail = email.trim().toLowerCase();
  if (await findUserByEmail(normalizedEmail))
    throw new Error("EMAIL_ALREADY_REGISTERED");
  const id = randomUUID();
  const passwordHash = await hashPassword(password);
  try {
    await upsertUser(id, normalizedEmail, passwordHash, "alumno", new Date());
  } catch (error) {
    if (isEmailUniqueConstraintError(error))
      throw new Error("EMAIL_ALREADY_REGISTERED");
    throw error;
  }
  return { id, email: normalizedEmail, role: "alumno" };
}

export async function loginUser(
  email: string,
  password: string,
): Promise<SessionUser> {
  const user = await findUserByEmail(email.trim().toLowerCase());
  if (!user || !(await verifyPassword(password, user.password_hash)))
    throw new Error("INVALID_CREDENTIALS");
  return { id: user.id, email: user.email, role: user.role };
}

export async function createSession(user: SessionUser): Promise<void> {
  const token = await new SignJWT({ email: user.email, role: user.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(sessionSecret());
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSession(): Promise<void> {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  let payload;
  try {
    ({ payload } = await jwtVerify(token, sessionSecret()));
  } catch {
    return null;
  }
  if (typeof payload.sub !== "string") return null;
  const user = await findUserById(payload.sub);
  if (!user || user.role !== payload.role || user.email !== payload.email)
    return null;
  return user;
}
