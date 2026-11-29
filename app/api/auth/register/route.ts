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
    const { data, error } = await auth.signUp.email({ ...input, name: input.email.split('@')[0] });
    if (error) return errorResponse(error, 'register');
    const user = publicUser(data?.user ?? null);
    if (!data?.token || !user) return response({ error: 'confirmation_enabled' }, 503);
    return response({ user }, 201);
  } catch { return response({ error: 'unavailable' }, 503); }
}
