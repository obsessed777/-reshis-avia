import 'server-only';
import { neon } from '@neondatabase/serverless';
import type { Forecast } from '@/lib/contracts/forecast';

type HistoryRow = { id: string; created_at: string; snapshot: unknown };

function database() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('History database unavailable');
  return neon(url);
}

export async function listHistory(userId: string, offset: number): Promise<HistoryRow[]> {
  return await database()`
    select id, to_char(created_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') as created_at, snapshot
    from app_private.forecast_history
    where user_id = ${userId}
    order by created_at desc, id desc
    limit 21 offset ${offset}
  ` as HistoryRow[];
}

export async function getHistory(userId: string, id: string): Promise<HistoryRow | undefined> {
  const rows = await database()`
    select id, to_char(created_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') as created_at, snapshot
    from app_private.forecast_history
    where user_id = ${userId} and id = ${id}::uuid
  ` as HistoryRow[];
  return rows[0];
}

export async function saveHistory(userId: string, forecast: Forecast): Promise<HistoryRow> {
  const rows = await database()`
    insert into app_private.forecast_history (user_id, snapshot)
    values (${userId}, ${JSON.stringify(forecast)}::jsonb)
    returning id, to_char(created_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') as created_at, snapshot
  ` as HistoryRow[];
  return rows[0];
}
