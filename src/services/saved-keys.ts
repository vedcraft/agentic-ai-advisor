// SPDX-License-Identifier: Apache-2.0
// Encrypted storage of user API keys, and `withSavedKeys`, the wrapper for routes that use them.
import 'server-only';
import { createCipheriv, createDecipheriv, hkdfSync, randomBytes } from 'node:crypto';
import { neon } from '@neondatabase/serverless';
import { NextRequest, NextResponse } from 'next/server';
import { auth0 } from '@/lib/auth0';
import { scopedId } from '@/lib/scoped-id';
import { runAsDemo } from './demo/context';
import { isDemoSession } from './demo/session';
import { WEB_SEARCH_IDS, type WebSearchProvider } from './web-search';
import { SAVED_KEYS_HEADER, connectionHeaders, destinationFields, enteredSecrets, headerNames, isConnectionId, rowConnection, rowKey, secretFields, settingFields, variantField, type ConnectionId, type ConnectionValues, type SavedKeys } from './connections';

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
const context = (owner: string, id: string) => Buffer.from(JSON.stringify([FORMAT, owner, id]));

function encrypt(owner: string, id: string, values: ConnectionValues): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', userKey(masterKeys()[0], owner), iv).setAAD(context(owner, id));
  const body = Buffer.concat([cipher.update(JSON.stringify(values), 'utf8'), cipher.final()]);
  return `${FORMAT}.${Buffer.concat([iv, cipher.getAuthTag(), body]).toString('base64')}`;
}

function decrypt(owner: string, id: string, stored: string): ConnectionValues | null {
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

type Row = { name: string; id: ConnectionId; key: string; values: ConnectionValues | null };

/**
 * An account's saved connections, oldest first. A row is named by its key, such as "model:openai";
 * rows saved before keys were kept per provider are named "model", and their values say which provider.
 */
async function load(owner: string): Promise<Row[]> {
  const rows = await sql().query('SELECT connection, ciphertext FROM user_api_keys WHERE user_id=$1::uuid ORDER BY updated_at', [owner]);
  return rows.flatMap((row): Row[] => {
    const name = String(row.connection);
    const id = rowConnection(name);
    if (!isConnectionId(id)) return [];
    const values = decrypt(owner, name, String(row.ciphertext));
    return [{ name, id, key: values ? rowKey(id, values) : name, values }];
  });
}

/** The row for a key, or the newest of a connection when no provider is named. */
function pick(rows: Row[], id: ConnectionId, key?: string): Row | undefined {
  const own = rows.filter((row) => row.id === id);
  if (!key) return own.at(-1);
  return own.findLast((row) => row.name === key) ?? own.findLast((row) => row.key === key);
}

/** Describe what is saved, without any key. */
export async function listSavedKeys(subject: string): Promise<SavedKeys> {
  const result: SavedKeys = { saved: [], unreadable: [] };
  for (const { name, id, key, values } of await load(scopedId('user', subject))) {
    if (!values) { result.unreadable.push(name); continue; }
    result.saved = [...result.saved.filter((item) => item.row !== key), {
      id, row: key, secrets: secretFields(id).filter((field) => values[field]),
      settings: Object.fromEntries(settingFields(id).map((field) => [field, values[field] ?? ''])),
    }];
  }
  return result;
}

/** Save and remove keys in one transaction. A blank key keeps the saved one, but only for the same destination. */
export async function updateSavedKeys(subject: string, save: Partial<Record<ConnectionId, ConnectionValues>>, remove: string[]): Promise<void> {
  const owner = scopedId('user', subject);
  const ids = Object.keys(save) as ConnectionId[];
  const existing = ids.length || remove.length ? await load(owner) : [];
  const db = sql();
  const drop = new Set<string>(remove);
  // An older, unnamed row for the same provider would otherwise bring a removed key back.
  for (const row of existing) if (drop.has(row.key)) drop.add(row.name);
  const queries = ids.map((id) => {
    const incoming = save[id]!;
    const field = variantField(id);
    // The provider becomes part of the row name, so it has to be a short identifier.
    if (field && !/^[a-z0-9-]{1,40}$/.test(incoming[field] ?? '')) throw new SavedKeyError('Choose a provider before saving its key.', 400);
    const key = rowKey(id, incoming);
    const previous = pick(existing, id, field ? key : undefined)?.values;
    const values: ConnectionValues = {};
    for (const name of settingFields(id)) values[name] = incoming[name] ?? '';
    const sameDestination = previous && destinationFields(id).every((name) => (previous[name] ?? '') === values[name]);
    for (const name of secretFields(id)) {
      const secret = incoming[name] || (sameDestination ? previous[name] : '');
      if (secret) values[name] = secret;
    }
    if (!enteredSecrets(id, values).length) throw new SavedKeyError('A saved key can only be used where it was saved for. Enter the key again.', 409);
    drop.delete(key);
    for (const row of existing) if (row.key === key && row.name !== key) drop.add(row.name);
    return db.query('INSERT INTO user_api_keys(user_id,connection,ciphertext) VALUES ($1::uuid,$2,$3) ON CONFLICT (user_id,connection) DO UPDATE SET ciphertext=EXCLUDED.ciphertext, updated_at=now()', [owner, key, encrypt(owner, key, values)]);
  });
  if (drop.size) queries.push(db.query('DELETE FROM user_api_keys WHERE user_id=$1::uuid AND connection=ANY($2::text[])', [owner, [...drop]]));
  if (queries.length) await db.transaction(queries);
}

/** One saved connection for a signed-in account, or undefined if there is none or it cannot be read. */
export async function readSavedConnection(subject: string, id: ConnectionId): Promise<ConnectionValues | undefined> {
  if (!savedKeysAvailable()) return undefined;
  try { return pick(await load(scopedId('user', subject)), id)?.values ?? undefined; } catch { return undefined; }
}

/** The request with its saved connections filled in, each replacing everything the browser sent for that connection. */
async function fillSavedKeys(request: NextRequest, references: string): Promise<NextRequest> {
  // A reference is a connection, optionally its provider, and "?" if it may be missing: "model:openai?".
  const wanted = new Map<ConnectionId, { required: boolean; key?: string }>();
  for (const reference of references.split(',').map((item) => item.trim())) {
    const name = reference.replace(/\?$/, '');
    const id = rowConnection(name);
    if (isConnectionId(id)) wanted.set(id, { required: !reference.endsWith('?'), key: name === id ? undefined : name });
  }
  const required = [...wanted.values()].some((item) => item.required);
  if (!wanted.size || (!required && !savedKeysAvailable())) return request;
  if (!savedKeysAvailable()) throw new SavedKeyError('Saved keys are unavailable. Enter your key in Settings to continue.', 503);
  const subject = (await auth0.getSession())?.user.sub;
  if (!subject) throw new SavedKeyError('Authentication required', 401);
  const rows = await load(scopedId('user', subject));
  const found = new Map<ConnectionId, ConnectionValues>();

  // Never fall back to another key silently: the user would not know which account their data went to.
  for (const [id, { required: isRequired, key }] of wanted) {
    const row = pick(rows, id, key);
    if (row?.values) { found.set(id, row.values); continue; }
    // An unreadable search key only turns that search off.
    if (row && (isRequired || !WEB_SEARCH_IDS.includes(id as WebSearchProvider))) throw new SavedKeyError('A saved key can no longer be read. Enter it again in Settings.', 409);
    if (!row && isRequired) throw new SavedKeyError('A saved key was removed. Reload the page, or enter it again in Settings.', 409);
  }
  if (!found.size) return request;

  const headers = new Headers(request.headers);
  headers.delete(SAVED_KEYS_HEADER);
  for (const [id, values] of found) {
    headerNames(id).forEach((name) => headers.delete(name));
    Object.entries(connectionHeaders(id, values)).forEach(([name, value]) => headers.set(name, value));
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

/** The request without any key, endpoint or tracing header the browser sent. */
async function withoutKeys(request: NextRequest): Promise<NextRequest> {
  const headers = new Headers(request.headers);
  for (const name of [...headers.keys()]) if (name.startsWith('x-') && !name.startsWith('x-forwarded')) headers.delete(name);
  headers.set('x-observability-provider', 'none');
  headers.delete('content-length');
  const body = request.method === 'GET' ? undefined : await request.text();
  return new NextRequest(request.url, { method: request.method, headers, body, signal: request.signal });
}

/** Let a route use the caller's saved keys. The handler sees them as if the browser had sent them. */
export function withSavedKeys(handler: (request: NextRequest) => Promise<Response>) {
  return async (request: NextRequest): Promise<Response> => {
    // Every AI route passes through here. A demo account's keys are dropped and paid calls are simulated.
    if (await isDemoSession()) return runAsDemo(async () => handler(await withoutKeys(request)));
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
