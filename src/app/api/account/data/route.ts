// SPDX-License-Identifier: Apache-2.0
// /api/account/data: export (POST) or erase (DELETE) everything held for the signed-in account.
import { NextRequest, NextResponse } from 'next/server';
import { auth0 } from '@/lib/auth0';
import { CONSENT_COOKIE } from '@/lib/consent';
import { deleteAccountData, exportAccountData, type DataRequestOptions } from '@/services/account-data';
import { readSavedConnection } from '@/services/saved-keys';

export const runtime = 'nodejs';

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

async function handle(request: NextRequest) {
  const session = await auth0.getSession();
  if (!session) return null;
  const body = await request.json().catch(() => null) as { clientIds?: unknown; confirm?: unknown } | null;
  const options: DataRequestOptions = {
    clientIds: Array.isArray(body?.clientIds) ? body.clientIds.filter((id): id is string => typeof id === 'string' && uuidPattern.test(id)).slice(0, 500) : [],
    databaseUrl: request.headers.get('x-neon-database-url') || undefined,
    mem0ApiKey: request.headers.get('x-mem0-api-key') || (await readSavedConnection(session.user.sub, 'mem0'))?.mem0ApiKey,
  };
  const account = { subject: session.user.sub, email: session.user.email, name: session.user.name };
  return { account, options, confirm: body?.confirm };
}

// POST rather than GET: the export needs the workspace IDs held by the browser.
export async function POST(request: NextRequest) {
  const input = await handle(request);
  if (!input) return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  try {
    return NextResponse.json(await exportAccountData(input.account, input.options), { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'Your data could not be exported. Try again later.' }, { status: 503 });
  }
}

export async function DELETE(request: NextRequest) {
  const input = await handle(request);
  if (!input) return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  if (input.confirm !== 'DELETE') return NextResponse.json({ error: 'Type DELETE to confirm.' }, { status: 400 });
  const outcome = await deleteAccountData(input.account, input.options);
  const response = NextResponse.json(outcome, { status: outcome.complete ? 200 : 502 });
  // Acceptance is revoked with the data, so the cached cookie must not let anything be saved again.
  if (outcome.appDataRemoved) response.cookies.delete(CONSENT_COOKIE);
  return response;
}
