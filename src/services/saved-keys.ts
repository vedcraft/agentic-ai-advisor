import 'server-only';
import { createCipheriv, createDecipheriv, hkdfSync, randomBytes } from 'node:crypto';
import { neon } from '@neondatabase/serverless';
import { NextRequest, NextResponse } from 'next/server';
import { auth0 } from '@/lib/auth0';
import { scopedId } from '@/lib/scoped-id';
import { SAVED_KEYS_HEADER, connectionHeaders, destinationFields, enteredSecrets, headerNames, isConnectionId, secretFields, settingFields, type ConnectionId, type ConnectionValues, type SavedKeys } from './connections';

const FORMAT = 'v1';

/** A message that is safe to show to the user. */
export class SavedKeyError extends Error {
  constructor(message: string, readonly status: number) { super(message); }
}

/** API_KEY_ENCRYPTION_KEY: base64 of 32 bytes. To rotate, put the new key first and keep the old one after a comma. */
function masterKeys(): Buffer[] {
  const values = (process.env.API_KEY_ENCRYPTION_KEY ?? '').split(',').map((value) => value.trim()).filter(Boolean);
  const keys = values.map((value) => Buffer.from(value, 'base64'));
  if (keys.some((key) => key.length !== 32)) {
    console.error('API_KEY_ENCRYPTION_KEY must be base64 of exactly 32 bytes. Saving keys is off.');
    return [];
  }
  return keys;
}

/** Saving needs the application database and an encryption key. */
export function savedKeysAvailable(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim()) && masterKeys().length > 0;
}

const userKey = (master: Buffer, owner: string) => Buffer.from(hkdfSync('sha256', master, owner, 'user-api-keys', 32));
// Binds a row to its account and connection, so ciphertext copied to another row does not decrypt.
const context = (owner: string, id: ConnectionId) => Buffer.from(JSON.stringify([FORMAT, owner, id]));

function encrypt(owner: string, id: ConnectionId, values: ConnectionValues): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', userKey(masterKeys()[0], owner), iv).setAAD(context(owner, id));
  const body = Buffer.concat([cipher.update(JSON.stringify(values), 'utf8'), cipher.final()]);
  return `${FORMAT}.${Buffer.concat([iv, cipher.getAuthTag(), body]).toString('base64')}`;
}

function decrypt(owner: string, id: ConnectionId, stored: string): ConnectionValues | null {
  const [format, payload] = stored.split('.');
  if (format !== FORMAT || !payload) return null;
  const data = Buffer.from(payload, 'base64');
  for (const master of masterKeys()) {
    try {
      const decipher = createDecipheriv('aes-256-gcm', userKey(master, owner), data.subarray(0, 12), { authTagLength: 16 }).setAAD(context(owner, id)).setAuthTag(data.subarray(12, 28));
      return JSON.parse(Buffer.concat([decipher.update(data.subarray(28)), decipher.final()]).toString('utf8')) as ConnectionValues;
    } catch { /* Try the next key. */ }
  }
  return null;
}

/** Always the application database, never one supplied by the user. */
const sql = () => neon(process.env.DATABASE_URL!.trim());

/** Saved connections by ID; null marks one that can no longer be decrypted. */
async function load(owner: string, ids?: ConnectionId[]): Promise<Map<ConnectionId, ConnectionValues | null>> {
  const rows = ids
    ? await sql().query('SELECT connection, ciphertext FROM user_api_keys WHERE user_id=$1::uuid AND connection=ANY($2::text[])', [owner, ids])
    : await sql().query('SELECT connection, ciphertext FROM user_api_keys WHERE user_id=$1::uuid', [owner]);
  return new Map(rows.filter((row) => isConnectionId(row.connection)).map((row) => [row.connection, decrypt(owner, row.connection, String(row.ciphertext))]));
}

/** Describe what is saved, without any key. */
export async function listSavedKeys(subject: string): Promise<SavedKeys> {
  const result: SavedKeys = { saved: [], unreadable: [] };
  for (const [id, values] of await load(scopedId('user', subject))) {
    if (!values) { result.unreadable.push(id); continue; }
    result.saved.push({
      id, secrets: secretFields(id).filter((field) => values[field]),
      settings: Object.fromEntries(settingFields(id).map((field) => [field, values[field] ?? ''])),
    });
  }
  return result;
}

/** Save and remove connections in one transaction. A blank key keeps the saved one, but only for the same destination. */
export async function updateSavedKeys(subject: string, save: Partial<Record<ConnectionId, ConnectionValues>>, remove: ConnectionId[]): Promise<void> {
  const owner = scopedId('user', subject);
  const ids = Object.keys(save) as ConnectionId[];
  const existing = ids.length ? await load(owner, ids) : new Map<ConnectionId, ConnectionValues | null>();
  const db = sql();
  const queries = ids.map((id) => {
    const incoming = save[id]!;
    const previous = existing.get(id);
    const values: ConnectionValues = {};
    for (const field of settingFields(id)) values[field] = incoming[field] ?? '';
    const sameDestination = previous && destinationFields(id).every((field) => (previous[field] ?? '') === values[field]);
    for (const field of secretFields(id)) {
      const secret = incoming[field] || (sameDestination ? previous[field] : '');
      if (secret) values[field] = secret;
    }
    if (!enteredSecrets(id, values).length) throw new SavedKeyError('A saved key can only be used where it was saved for. Enter the key again.', 409);
    return db.query('INSERT INTO user_api_keys(user_id,connection,ciphertext) VALUES ($1::uuid,$2,$3) ON CONFLICT (user_id,connection) DO UPDATE SET ciphertext=EXCLUDED.ciphertext, updated_at=now()', [owner, id, encrypt(owner, id, values)]);
  });
  if (remove.length) queries.push(db.query('DELETE FROM user_api_keys WHERE user_id=$1::uuid AND connection=ANY($2::text[])', [owner, remove]));
  if (queries.length) await db.transaction(queries);
}

/** One saved connection for a signed-in account, or undefined if there is none or it cannot be read. */
export async function readSavedConnection(subject: string, id: ConnectionId): Promise<ConnectionValues | undefined> {
  if (!savedKeysAvailable()) return undefined;
  try { return (await load(scopedId('user', subject), [id])).get(id) ?? undefined; } catch { return undefined; }
}

/** The request with its saved connections filled in, each replacing everything the browser sent for that connection. */
async function fillSavedKeys(request: NextRequest, references: string): Promise<NextRequest> {
  const wanted = new Map<ConnectionId, boolean>();
  for (const reference of references.split(',').map((item) => item.trim())) {
    const id = reference.replace(/\?$/, '');
    if (isConnectionId(id)) wanted.set(id, !reference.endsWith('?'));
  }
  const required = [...wanted.values()].includes(true);
  if (!wanted.size || (!required && !savedKeysAvailable())) return request;
  if (!savedKeysAvailable()) throw new SavedKeyError('Saved keys are unavailable. Enter your key in Settings to continue.', 503);
  const subject = (await auth0.getSession())?.user.sub;
  if (!subject) throw new SavedKeyError('Authentication required', 401);
  const found = await load(scopedId('user', subject), [...wanted.keys()]);

  // Never fall back to another key silently: the user would not know which account their data went to.
  for (const [id, isRequired] of wanted) {
    if (found.get(id) === null) throw new SavedKeyError('A saved key can no longer be read. Enter it again in Settings.', 409);
    if (isRequired && !found.has(id)) throw new SavedKeyError('A saved key was removed. Reload the page, or enter it again in Settings.', 409);
  }
  if (!found.size) return request;

  const headers = new Headers(request.headers);
  headers.delete(SAVED_KEYS_HEADER);
  for (const [id, values] of found) {
    headerNames(id).forEach((name) => headers.delete(name));
    Object.entries(connectionHeaders(id, values!)).forEach(([name, value]) => headers.set(name, value));
  }
  if (request.method === 'GET') return new NextRequest(request.url, { headers, signal: request.signal });
  let body = await request.text();
  const model = found.get('model');
  if (model) {
    const parsed = JSON.parse(body) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new SavedKeyError('Invalid request.', 400);
    const execution = { provider: model.provider, modelId: model.modelId, endpoint: model.endpoint, region: model.region, credential: model.credential };
    body = JSON.stringify({ ...parsed, credential: model.credential, execution });
  }
  headers.delete('content-length');
  return new NextRequest(request.url, { method: request.method, headers, body, signal: request.signal });
}

/** Let a route use the caller's saved keys. The handler sees them as if the browser had sent them. */
export function withSavedKeys(handler: (request: NextRequest) => Promise<Response>) {
  return async (request: NextRequest): Promise<Response> => {
    const references = request.headers.get(SAVED_KEYS_HEADER);
    if (!references) return handler(request);
    let filled: NextRequest;
    try {
      filled = await fillSavedKeys(request, references);
    } catch (error) {
      if (error instanceof SyntaxError) return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
      if (!(error instanceof SavedKeyError)) console.error('Could not load saved keys.', error instanceof Error ? error.message : '');
      const known = error instanceof SavedKeyError ? error : new SavedKeyError('Your saved keys could not be loaded. Try again, or enter a key in Settings.', 503);
      return NextResponse.json({ error: known.message }, { status: known.status });
    }
    return handler(filled);
  };
}
