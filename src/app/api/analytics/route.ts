import { NextRequest, NextResponse } from "next/server";
import { getSql, toPlainRows } from "@/lib/db";
import { optimizationMetricSchema } from "@/lib/validation";

export async function GET() {
  const sql = getSql();
  const [proposalRows, txRows, rpcRows, optimizationRows] = await Promise.all([
    sql`SELECT COUNT(*)::int AS count FROM proposals`,
    sql`SELECT COUNT(*)::int AS count FROM transactions`,
    sql`SELECT COALESCE(SUM(rpc_calls),0)::int AS count FROM rpc_metrics`,
    sql`SELECT name,before_value,after_value,unit,note FROM optimization_metrics ORDER BY created_at DESC LIMIT 20`
  ]);
  return NextResponse.json({
    proposals: Number(proposalRows[0]?.count || 0),
    transactions: Number(txRows[0]?.count || 0),
    rpcCalls: Number(rpcRows[0]?.count || 0),
    optimizations: toPlainRows(optimizationRows)
  });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const sql = getSql();
  if (body.kind === "rpc") {
    await sql`INSERT INTO rpc_metrics (route,method,rpc_calls,cache_hit,latency_ms) VALUES (${body.route || "/"}, ${body.method || "GET"}, ${Number(body.rpcCalls || 0)}, ${Boolean(body.cacheHit)}, ${Number(body.latencyMs || 0)})`;
    return NextResponse.json({ ok: true });
  }
  const parsed = optimizationMetricSchema.parse(body);
  const rows = await sql`INSERT INTO optimization_metrics (name,before_value,after_value,unit,note) VALUES (${parsed.name},${parsed.beforeValue},${parsed.afterValue},${parsed.unit},${parsed.note || null}) RETURNING *`;
  return NextResponse.json({ metric: toPlainRows(rows)[0] }, { status: 201 });
}
