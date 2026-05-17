import { NextRequest, NextResponse } from "next/server";
import { initDatabase } from "@/lib/db";

export async function POST(request: NextRequest) {
  const setupSecret = request.headers.get("x-setup-secret");
  if (!process.env.SETUP_SECRET || setupSecret !== process.env.SETUP_SECRET) {
    return NextResponse.json({ error: "Invalid setup secret" }, { status: 401 });
  }
  await initDatabase();
  return NextResponse.json({ ok: true, message: "Database initialized" });
}
