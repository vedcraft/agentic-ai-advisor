import { NextResponse } from 'next/server';
import { auth0 } from '@/lib/auth0';
import { publicProviderConfig, type PublicProviderConfig } from '@/services/provider-config';
import { listSavedKeys, savedKeysAvailable } from '@/services/saved-keys';

export const runtime = 'nodejs';

/** `keys` is left out when saved keys exist in principle but could not be read. */
async function savedKeys(): Promise<PublicProviderConfig['savedKeys']> {
  if (!savedKeysAvailable()) return { available: false, keys: { saved: [], unreadable: [] } };
  try {
    const subject = (await auth0.getSession())?.user.sub;
    return { available: true, keys: subject ? await listSavedKeys(subject) : undefined };
  } catch (error) {
    console.error('Could not list saved keys.', error instanceof Error ? error.message : '');
    return { available: true };
  }
}

export async function GET() {
  return NextResponse.json({ ...publicProviderConfig(process.env), savedKeys: await savedKeys() }, { headers: { 'Cache-Control': 'no-store' } });
}
