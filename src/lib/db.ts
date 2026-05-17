import { neon } from "@neondatabase/serverless";

type SQL = ReturnType<typeof neon>;
let sqlClient: SQL | null = null;

export function getSql() {
  if (!process.env.POSTGRES_URL) {
    throw new Error("Missing POSTGRES_URL. Add Neon/Postgres from Vercel Marketplace and set env vars.");
  }
  if (!sqlClient) sqlClient = neon(process.env.POSTGRES_URL);
  return sqlClient;
}

export async function initDatabase() {
  const sql = getSql();
  await sql`CREATE TABLE IF NOT EXISTS users (
    wallet_address TEXT PRIMARY KEY,
    nonce TEXT NOT NULL,
    display_name TEXT,
    role TEXT DEFAULT 'voter',
    last_login TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
  )`;

  await sql`CREATE TABLE IF NOT EXISTS proposals (
    id SERIAL PRIMARY KEY,
    contract_proposal_id BIGINT UNIQUE,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    metadata_uri TEXT,
    options JSONB NOT NULL,
    quorum INTEGER DEFAULT 0,
    end_time BIGINT NOT NULL,
    status TEXT DEFAULT 'active',
    creator_address TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
  )`;

  await sql`CREATE TABLE IF NOT EXISTS transactions (
    hash TEXT PRIMARY KEY,
    contract_proposal_id BIGINT,
    action TEXT NOT NULL,
    wallet_address TEXT NOT NULL,
    status TEXT NOT NULL,
    error_message TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
  )`;

  await sql`CREATE TABLE IF NOT EXISTS rpc_metrics (
    id SERIAL PRIMARY KEY,
    route TEXT NOT NULL,
    method TEXT NOT NULL,
    rpc_calls INTEGER DEFAULT 0,
    cache_hit BOOLEAN DEFAULT FALSE,
    latency_ms INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
  )`;

  await sql`CREATE TABLE IF NOT EXISTS optimization_metrics (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    before_value NUMERIC NOT NULL,
    after_value NUMERIC NOT NULL,
    unit TEXT NOT NULL,
    note TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
  )`;
}

export function toPlainRows<T>(rows: unknown): T[] {
  return JSON.parse(JSON.stringify(rows)) as T[];
}
