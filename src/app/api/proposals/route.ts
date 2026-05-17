import { NextRequest, NextResponse } from "next/server";
import { getSql, toPlainRows } from "@/lib/db";
import { proposalInputSchema } from "@/lib/validation";

function normalizeStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map(String);
  }

  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) {
        return parsed.map(String);
      }
    } catch {
      return value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
    }
  }

  return [];
}

function normalizeNumberArray(value: unknown, fallbackLength = 0): number[] {
  if (Array.isArray(value)) {
    return value.map((item) => Number(item) || 0);
  }

  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) {
        return parsed.map((item) => Number(item) || 0);
      }
    } catch {
      return Array.from({ length: fallbackLength }, () => 0);
    }
  }

  return Array.from({ length: fallbackLength }, () => 0);
}

function normalizeProposal(row: any) {
  const options = normalizeStringArray(row.options);
  const voteCounts = normalizeNumberArray(row.vote_counts ?? row.voteCounts ?? row.counts, options.length);

  return {
    ...row,
    contractProposalId: row.contract_proposal_id,
    metadataURI: row.metadata_uri,
    endTime: row.end_time,
    creatorAddress: row.creator_address,
    options,
    voteCounts
  };
}

function apiError(error: any) {
  console.error("[api/proposals]", error);

  if (error?.issues) {
    return NextResponse.json(
      {
        error: error.issues
          .map((i: any) => `${i.path.join(".")}: ${i.message}`)
          .join("; ")
      },
      { status: 400 }
    );
  }

  return NextResponse.json(
    { error: error?.message || "Internal server error" },
    { status: 500 }
  );
}

export async function GET() {
  try {
    const sql = getSql();
    const rows = await sql`SELECT * FROM proposals ORDER BY created_at DESC`;

    return NextResponse.json({
      proposals: toPlainRows(rows).map(normalizeProposal)
    });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const parsed = proposalInputSchema.parse(await request.json());
    const sql = getSql();

    const options = normalizeStringArray(parsed.options);

    const rows = await sql`
      INSERT INTO proposals (
        contract_proposal_id,
        title,
        description,
        category,
        metadata_uri,
        options,
        quorum,
        end_time,
        status,
        creator_address
      ) VALUES (
        ${parsed.contractProposalId ?? null},
        ${parsed.title},
        ${parsed.description},
        ${parsed.category},
        ${parsed.metadataURI || null},
        ${JSON.stringify(options)},
        ${parsed.quorum},
        ${parsed.endTime},
        ${parsed.status},
        ${parsed.creatorAddress || null}
      )
      ON CONFLICT (contract_proposal_id) DO UPDATE SET
        title = ${parsed.title},
        description = ${parsed.description},
        category = ${parsed.category},
        metadata_uri = ${parsed.metadataURI || null},
        options = ${JSON.stringify(options)},
        quorum = ${parsed.quorum},
        end_time = ${parsed.endTime},
        status = ${parsed.status},
        creator_address = ${parsed.creatorAddress || null},
        updated_at = NOW()
      RETURNING *
    `;

    return NextResponse.json(
      { proposal: normalizeProposal(toPlainRows(rows)[0]) },
      { status: 201 }
    );
  } catch (error) {
    return apiError(error);
  }
}