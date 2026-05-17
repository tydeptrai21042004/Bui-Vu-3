import { NextRequest, NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { addressSchema } from "@/lib/validation";
import { buildLoginMessage, randomNonce } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const address = addressSchema.parse(body.address);
  const nonce = randomNonce();
  const sql = getSql();
  await sql`INSERT INTO users (wallet_address, nonce) VALUES (${address}, ${nonce})
    ON CONFLICT (wallet_address) DO UPDATE SET nonce=${nonce}`;
  return NextResponse.json({ address, nonce, message: buildLoginMessage(address, nonce) });
}
