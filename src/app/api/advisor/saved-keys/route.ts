// SPDX-License-Identifier: Apache-2.0
// /api/advisor/saved-keys: stores or removes the user's encrypted API keys. Never returns a key.
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { auth0 } from '@/lib/auth0';
import { CONNECTION_IDS, isConnectionId, rowConnection, secretFields, settingFields, type ConnectionId, type ConnectionValues } from '@/services/connections';
import { isDemoSession } from '@/services/demo/session';
import { SavedKeyError, listSavedKeys, savedKeysAvailable, updateSavedKeys } from '@/services/saved-keys';

export const runtime = 'nodejs';

// Values are sent as HTTP headers later, so only printable ASCII is usable.
const value = (max: number) => z.string().trim().max(max).regex(/^[\x20-\x7E]*$/).optional();
const connection = (id: ConnectionId) => z.strictObject(Object.fromEntries([
  ...secretFields(id).map((field) => [field, value(1000)]), ...settingFields(id).map((field) => [field, value(500)]),
])).optional();
const requestSchema = z.strictObject({
  save: z.strictObject(Object.fromEntries(CONNECTION_IDS.map((id) => [id, connection(id)]))),
  remove: z.array(z.string().max(64).refine((row) => isConnectionId(rowConnection(row)))).max(60),
});

/** Save or remove the caller's keys. The response lists what is saved, never a key. */
export async function PUT(request: NextRequest) {
  const session = await auth0.getSession();
  if (!session) return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  if (!savedKeysAvailable()) return NextResponse.json({ error: 'Saving keys is not available on this deployment.' }, { status: 503 });
  const parsed = requestSchema.safeParse(await request.json().catch(() => null));
  // The validation details could repeat a key, so they are not returned.
  if (!parsed.success) return NextResponse.json({ error: 'A key or setting is too long or has unsupported characters.' }, { status: 400 });
  // Removing stays possible, so a key saved before demo mode is not stuck.
  if (Object.values(parsed.data.save).some(Boolean) && await isDemoSession()) return NextResponse.json({ error: 'Saving keys is off in demo mode.' }, { status: 403 });
  try {
    await updateSavedKeys(session.user.sub, parsed.data.save as Partial<Record<ConnectionId, ConnectionValues>>, parsed.data.remove);
    return NextResponse.json(await listSavedKeys(session.user.sub), { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    if (error instanceof SavedKeyError) return NextResponse.json({ error: error.message }, { status: error.status });
    console.error('Could not save keys.', error instanceof Error ? error.message : '');
    return NextResponse.json({ error: 'Your keys could not be saved. Nothing was changed.' }, { status: 503 });
  }
}
