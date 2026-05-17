import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ ok: true, service: "votechain-vercel-pro", time: new Date().toISOString() });
}
