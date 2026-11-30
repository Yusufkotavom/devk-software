import { Pool } from "pg";

// Single shared pool per server process. The app already talks to Postgres via
// DATABASE_URL (EmDash); we reuse the same database for a tiny page-view table.
let pool: Pool | null = null;
let tableReady = false;

function getPool(): Pool {
	if (!pool) {
		// Prefer the discrete PG* vars — the same credentials EmDash's own pool
		// uses. DATABASE_URL in this deployment can carry a stale password.
		pool = process.env.PGHOST
			? new Pool({
					host: process.env.PGHOST,
					port: process.env.PGPORT ? Number(process.env.PGPORT) : 5432,
					user: process.env.PGUSER,
					password: process.env.PGPASSWORD,
					database: process.env.PGDATABASE,
					max: 4,
				})
			: new Pool({ connectionString: process.env.DATABASE_URL, max: 4 });
	}
	return pool;
}

async function ensureTable(): Promise<void> {
	if (tableReady) return;
	await getPool().query(
		`CREATE TABLE IF NOT EXISTS page_views (
			path text PRIMARY KEY,
			views bigint NOT NULL DEFAULT 0,
			updated_at timestamptz NOT NULL DEFAULT now()
		)`,
	);
	tableReady = true;
}

/** Normalize a request path so reads and writes collide on the same key. */
export function normPath(p: string): string {
	const clean = (p || "/").split("?")[0].split("#")[0].replace(/\/+$/, "");
	return clean === "" ? "/" : clean;
}

/** A cosmetic starting baseline so a fresh page never shows "0". */
function seedBase(): number {
	return 10000 + Math.floor(Math.random() * 20001); // 10.000 – 30.000
}

/** Read the view count, lazily seeding a big baseline for new paths. */
export async function getView(rawPath: string): Promise<number> {
	try {
		const path = normPath(rawPath);
		await ensureTable();
		const r = await getPool().query("SELECT views FROM page_views WHERE path = $1", [path]);
		if (r.rows[0]) return Number(r.rows[0].views);
		const base = seedBase();
		await getPool().query(
			"INSERT INTO page_views (path, views) VALUES ($1, $2) ON CONFLICT (path) DO NOTHING",
			[path, base],
		);
		const r2 = await getPool().query("SELECT views FROM page_views WHERE path = $1", [path]);
		return r2.rows[0] ? Number(r2.rows[0].views) : base;
	} catch {
		return 10000;
	}
}

/** Atomically increment a path's count (seeding a baseline on first hit). */
export async function incView(rawPath: string): Promise<number> {
	try {
		const path = normPath(rawPath);
		await ensureTable();
		const r = await getPool().query(
			`INSERT INTO page_views (path, views) VALUES ($1, $2)
			 ON CONFLICT (path) DO UPDATE SET views = page_views.views + 1, updated_at = now()
			 RETURNING views`,
			[path, seedBase() + 1],
		);
		return r.rows[0] ? Number(r.rows[0].views) : 0;
	} catch {
		return 0;
	}
}
