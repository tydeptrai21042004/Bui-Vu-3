import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import crypto from "node:crypto";

const COOKIE_NAME = "votechain_session";

function secret() {
  const value = process.env.JWT_SECRET;
  if (!value || value.length < 32) throw new Error("JWT_SECRET must be at least 32 characters");
  return new TextEncoder().encode(value);
}

export function randomNonce() {
  return crypto.randomBytes(16).toString("hex");
}

export function buildLoginMessage(address: string, nonce: string) {
  return [
    "VoteChain wallet login",
    "",
    `Wallet: ${address.toLowerCase()}`,
    `Nonce: ${nonce}`,
    "Network: Ethereum Sepolia",
    "Purpose: authenticate without sharing a private key."
  ].join("\n");
}

export async function signSession(address: string, role = "voter") {
  return new SignJWT({ address: address.toLowerCase(), role })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret());
}

export async function readSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return payload as { address: string; role?: string };
  } catch {
    return null;
  }
}

export async function setSessionCookie(token: string) {
  const jar = await cookies();
  jar.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7
  });
}

export async function clearSessionCookie() {
  const jar = await cookies();
  jar.delete(COOKIE_NAME);
}
