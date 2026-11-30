import { createHash, timingSafeEqual } from "crypto";
import { getPool } from "@/lib/db";

export interface Testimony {
  id: string;
  kind: string;
  name: string;
  contact: string;
  message: string;
  status: string;
  createdAt: string;
}

// Only what is safe to show publicly: never the contact info
export interface PublicTestimony {
  id: string;
  kind: string;
  name: string;
  message: string;
}

interface TestimonyRow {
  id: string;
  kind: string;
  name: string;
  contact: string;
  message: string;
  status: string;
  created_at: string;
}

let ready: Promise<void> | null = null;
async function ensureTable() {
  if (!ready) {
    ready = getPool()
      .query(
        `CREATE TABLE IF NOT EXISTS testimonies (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          kind TEXT NOT NULL,
          name TEXT NOT NULL,
          contact TEXT DEFAULT '',
          message TEXT NOT NULL,
          permission BOOLEAN NOT NULL DEFAULT FALSE,
          status TEXT NOT NULL DEFAULT 'pending',
          created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )`
      )
      .then(() => undefined);
  }
  await ready;
}

function mapRow(r: TestimonyRow): Testimony {
  return { id: r.id, kind: r.kind, name: r.name, contact: r.contact, message: r.message, status: r.status, createdAt: r.created_at };
}

export async function createTestimony(input: { kind: string; name: string; contact: string; message: string }) {
  await ensureTable();
  await getPool().query(
    `INSERT INTO testimonies (kind, name, contact, message, permission, status) VALUES ($1,$2,$3,$4,TRUE,'pending')`,
    [input.kind, input.name, input.contact, input.message]
  );
}

export async function listTestimonies(): Promise<Testimony[]> {
  await ensureTable();
  const { rows } = await getPool().query<TestimonyRow>(
    `SELECT id, kind, name, contact, message, status, created_at FROM testimonies ORDER BY created_at DESC`
  );
  return rows.map(mapRow);
}

// Approved only, newest first. Returns an empty list on any problem so a database
// hiccup can never break the public Opportunity pages.
export async function getApprovedTestimonies(limit = 6): Promise<PublicTestimony[]> {
  try {
    await ensureTable();
    const { rows } = await getPool().query<{ id: string; kind: string; name: string; message: string }>(
      `SELECT id, kind, name, message FROM testimonies WHERE status = 'approved' AND permission = TRUE ORDER BY created_at DESC LIMIT $1`,
      [limit]
    );
    return rows;
  } catch {
    return [];
  }
}

export async function setTestimonyStatus(id: string, status: string): Promise<boolean> {
  await ensureTable();
  const res = await getPool().query(`UPDATE testimonies SET status = $1 WHERE id = $2`, [status, id]);
  return (res.rowCount ?? 0) > 0;
}

export function adminCodeMatches(candidate: unknown): boolean {
  const expected = process.env.ADMIN_CODE;
  if (!expected || typeof candidate !== "string" || candidate.length === 0) return false;
  const a = createHash("sha256").update(candidate).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}
