import { sql } from "@vercel/postgres";
import { sampleData } from "@/lib/sample-data";
import type { AppData } from "@/lib/types";

const WORKSPACE_ID = process.env.STAYVISIBLE_WORKSPACE_ID || "default";

export function isVercelPostgresConfigured() {
  return Boolean(process.env.POSTGRES_URL || process.env.POSTGRES_URL_NON_POOLING);
}

export async function ensureStayVisibleTable() {
  await sql`
    create table if not exists stayvisible_app_data (
      workspace_id text primary key,
      data jsonb not null,
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now()
    )
  `;
}

export async function getStayVisibleData(): Promise<AppData> {
  await ensureStayVisibleTable();

  const result = await sql<{ data: AppData }>`
    select data
    from stayvisible_app_data
    where workspace_id = ${WORKSPACE_ID}
    limit 1
  `;

  if (result.rows[0]?.data) {
    return result.rows[0].data;
  }

  await saveStayVisibleData(sampleData);
  return sampleData;
}

export async function saveStayVisibleData(data: AppData) {
  await ensureStayVisibleTable();

  await sql`
    insert into stayvisible_app_data (workspace_id, data, updated_at)
    values (${WORKSPACE_ID}, ${JSON.stringify(data)}::jsonb, now())
    on conflict (workspace_id)
    do update set
      data = excluded.data,
      updated_at = now()
  `;
}
