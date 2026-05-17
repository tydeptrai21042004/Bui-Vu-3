import { NextRequest, NextResponse } from "next/server";
import { verifyMessage } from "ethers";
import { getSql } from "@/lib/db";
import { addressSchema } from "@/lib/validation";
import { buildLoginMessage, randomNonce, setSessionCookie, signSession } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const address = addressSchema.parse(body.address);
  const signature = String(body.signature || "");
  const sql = getSql();
  const rows = await sql`SELECT nonce, role FROM users WHERE wallet_address=${address}`;
  const user = rows[0] as { nonce?: string; role?: string } | undefined;
  if (!user?.nonce) return NextResponse.json({ error: "Nonce not found" }, { status: 404 });

  const recovered = verifyMessage(buildLoginMessage(address, user.nonce), signature).toLowerCase();
  if (recovered !== address) return NextResponse.json({ error: "Invalid signature" }, { status: 401 });

  const nextNonce = randomNonce();
  await sql`UPDATE users SET nonce=${nextNonce}, last_login=NOW() WHERE wallet_address=${address}`;
  const token = await signSession(address, user.role || "voter");
  await setSessionCookie(token);
  return NextResponse.json({ ok: true, address, role: user.role || "voter" });
}
