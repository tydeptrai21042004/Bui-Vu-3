import { NextRequest, NextResponse } from "next/server";
import { getSql, toPlainRows } from "@/lib/db";
import { z } from "zod";

const patchSchema = z.object({ status: z.enum(["active", "closed", "cancelled"]).optional(), description: z.string().min(10).max(3000).optional() });

export async function GET(_: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const sql = getSql();
  const rows = await sql`SELECT * FROM proposals WHERE contract_proposal_id=${Number(id)} LIMIT 1`;
  if (!rows.length) return NextResponse.json({ error: "Proposal not found" }, { status: 404 });
  return NextResponse.json({ proposal: toPlainRows(rows)[0] });
}

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const parsed = patchSchema.parse(await request.json());
  const sql = getSql();
  const rows = await sql`UPDATE proposals SET status=COALESCE(${parsed.status || null}, status), description=COALESCE(${parsed.description || null}, description), updated_at=NOW() WHERE contract_proposal_id=${Number(id)} RETURNING *`;
  if (!rows.length) return NextResponse.json({ error: "Proposal not found" }, { status: 404 });
  return NextResponse.json({ proposal: toPlainRows(rows)[0] });
}
