// SPDX-License-Identifier: Apache-2.0
// Each user's edited prompts: stored in the application database and cached until they change.
import 'server-only';
import { revalidateTag, unstable_cache } from 'next/cache';
import { neon } from '@neondatabase/serverless';
import { auth0 } from '@/lib/auth0';
import { scopedId } from '@/lib/scoped-id';
import { isDemo } from './demo/context';
import { readPromptOverrides, type PromptChanges, type PromptId, type PromptOverrides } from './prompts';

export const savedPromptsAvailable = () => Boolean(process.env.DATABASE_URL?.trim());
/** Always the application database, never one supplied by the user. */
const sql = () => neon(process.env.DATABASE_URL!.trim());
const cacheTag = (owner: string) => `user-prompts:${owner}`;

/** The prompts an account changed. The cache is shared by all server instances; a failed read is not cached.
 * Saving clears it. The one-minute limit covers a read that overlaps a save and stores the old text after the clear. */
export async function listSavedPrompts(subject: string): Promise<PromptOverrides> {
  const owner = scopedId('user', subject);
  const load = unstable_cache(async () => {
    const rows = await sql().query('SELECT prompt_id, template FROM user_prompts WHERE user_id=$1::uuid', [owner]);
    return Object.fromEntries(rows.map((row) => [String(row.prompt_id), String(row.template)]));
  }, ['user-prompts', owner], { tags: [cacheTag(owner)], revalidate: 60 });
  return readPromptOverrides(await load());
}

/** The next read goes to the database. */
export function clearPromptCache(subject: string): void {
  revalidateTag(cacheTag(scopedId('user', subject)), { expire: 0 });
}

/** Save the changed prompts, and delete those set back to the default (null). Callers validate first. */
export async function updateSavedPrompts(subject: string, changes: PromptChanges): Promise<void> {
  const owner = scopedId('user', subject);
  const db = sql();
  const entries = Object.entries(changes) as [PromptId, string | null][];
  if (!entries.length) return;
  await db.transaction(entries.map(([id, template]) => template === null
    ? db.query('DELETE FROM user_prompts WHERE user_id=$1::uuid AND prompt_id=$2', [owner, id])
    : db.query('INSERT INTO user_prompts(user_id,prompt_id,template) VALUES ($1::uuid,$2,$3) ON CONFLICT (user_id,prompt_id) DO UPDATE SET template=EXCLUDED.template, updated_at=now()', [owner, id, template])));
  clearPromptCache(subject);
}

/** The signed-in user's prompts for a model request. A storage problem means the defaults, never a failed request. */
export async function currentUserPrompts(): Promise<PromptOverrides> {
  // The demo model reads the default wording, so demo runs keep it.
  if (isDemo() || !savedPromptsAvailable()) return {};
  try {
    const subject = (await auth0.getSession())?.user.sub;
    return subject ? await listSavedPrompts(subject) : {};
  } catch (error) {
    console.error('Could not load saved prompts; using the defaults.', error instanceof Error ? error.message : '');
    return {};
  }
}
