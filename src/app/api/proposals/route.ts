import { NextRequest, NextResponse } from "next/server";
import { getSql, toPlainRows } from "@/lib/db";
import { proposalInputSchema } from "@/lib/validation";

export async function GET() {
  const sql = getSql();
  const rows = await sql`SELECT * FROM proposals ORDER BY created_at DESC`;
  return NextResponse.json({ proposals: toPlainRows(rows) });
}

export async function POST(request: NextRequest) {
  const parsed = proposalInputSchema.parse(await request.json());
  const sql = getSql();
  const rows = await sql`INSERT INTO proposals (
      contract_proposal_id,title,description,category,metadata_uri,options,quorum,end_time,status,creator_address
    ) VALUES (
      ${parsed.contractProposalId ?? null}, ${parsed.title}, ${parsed.description}, ${parsed.category}, ${parsed.metadataURI || null},
      ${JSON.stringify(parsed.options)}, ${parsed.quorum}, ${parsed.endTime}, ${parsed.status}, ${parsed.creatorAddress || null}
    )
    ON CONFLICT (contract_proposal_id) DO UPDATE SET title=${parsed.title}, description=${parsed.description}, category=${parsed.category}, options=${JSON.stringify(parsed.options)}, updated_at=NOW()
    RETURNING *`;
  return NextResponse.json({ proposal: toPlainRows(rows)[0] }, { status: 201 });
}
