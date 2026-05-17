import { NextRequest, NextResponse } from "next/server";
import { getSql, toPlainRows } from "@/lib/db";
import { transactionSchema } from "@/lib/validation";

export async function GET() {
  const sql = getSql();
  const rows = await sql`SELECT * FROM transactions ORDER BY created_at DESC LIMIT 50`;
  return NextResponse.json({ transactions: toPlainRows(rows) });
}

export async function POST(request: NextRequest) {
  const parsed = transactionSchema.parse(await request.json());
  const sql = getSql();
  const rows = await sql`INSERT INTO transactions (hash,contract_proposal_id,action,wallet_address,status,error_message)
    VALUES (${parsed.hash}, ${parsed.contractProposalId ?? null}, ${parsed.action}, ${parsed.walletAddress}, ${parsed.status}, ${parsed.errorMessage || null})
    ON CONFLICT (hash) DO UPDATE SET status=${parsed.status}, error_message=${parsed.errorMessage || null}
    RETURNING *`;
  return NextResponse.json({ transaction: toPlainRows(rows)[0] }, { status: 201 });
}
