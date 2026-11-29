import type { NextRequest } from 'next/server';
import { getHistory } from '@/lib/server/history/store';
import { response } from '@/lib/server/auth/core';
import { historyItem, historySession } from '@/lib/server/history';

export async function GET(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const session = await historySession();
    if (session instanceof Response) return session;
    const user = session;
    const { id } = await context.params;
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return response({ error: { code: 'NOT_FOUND' } }, 404);
    const row = await getHistory(user.id, id);
    if (!row) return response({ error: { code: 'NOT_FOUND' } }, 404);
    return response(historyItem(row), 200);
  } catch { return response({ error: { code: 'HISTORY_UNAVAILABLE' } }, 503); }
}
