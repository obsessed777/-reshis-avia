import { NextRequest } from 'next/server';
import { allowedOrigin, empty, response } from '@/lib/server/auth/core';
import { createAuth } from '@/lib/server/auth/neon';

export async function POST(request: NextRequest) {
  if (!allowedOrigin(request)) return response({ error: 'forbidden' }, 403);
  try {
    const auth = createAuth();
    if (!auth) return response({ error: 'unavailable' }, 503);
    const { error } = await auth.signOut();
    if (error && ![400, 401, 403].includes(error.status)) return response({ error: 'unavailable' }, 503);
    return empty(204);
  } catch { return response({ error: 'unavailable' }, 503); }
}
