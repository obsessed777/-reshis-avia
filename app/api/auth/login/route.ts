import { NextRequest } from 'next/server';
import { allowedOrigin, credentials, errorResponse, publicUser, response } from '@/lib/server/auth/core';
import { createAuth } from '@/lib/server/auth/neon';

export async function POST(request: NextRequest) {
  if (!allowedOrigin(request)) return response({ error: 'forbidden' }, 403);
  const input = await credentials(request);
  if (input instanceof Response) return input;
  try {
    const auth = createAuth();
    if (!auth) return response({ error: 'unavailable' }, 503);
    const { data, error } = await auth.signIn.email(input);
    if (error) return errorResponse(error, 'login');
    const user = publicUser(data?.user ?? null);
    return user ? response({ user }, 200) : response({ error: 'unavailable' }, 503);
  } catch { return response({ error: 'unavailable' }, 503); }
}
