import { errorResponse, publicUser, response } from '@/lib/server/auth/core';
import { createAuth } from '@/lib/server/auth/neon';

export async function GET() {
  try {
    const auth = createAuth();
    if (!auth) return response({ error: 'unavailable' }, 503);
    const { data, error } = await auth.getSession();
    if (error) return errorResponse(error, 'me');
    const user = publicUser(data?.user ?? null);
    return user ? response({ user }, 200) : response({ error: 'unauthenticated' }, 401);
  } catch { return response({ error: 'unavailable' }, 503); }
}
