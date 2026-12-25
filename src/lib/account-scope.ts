import 'server-only';
import { createHash } from 'node:crypto';
import { auth0 } from './auth0';

// Domain separation keeps user, workspace and memory identifiers independent.
function scopedId(...parts: string[]) {
  const hex = createHash('sha256').update(JSON.stringify(parts)).digest('hex');
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20, 32)].join('-');
}

export async function accountScope(kind: string, clientId: string) {
  const subject = (await auth0.getSession())?.user.sub;
  if (!subject) throw new Error('Sign in to access workspace data.');
  return { subject, owner: scopedId('user', subject), id: scopedId('resource', subject, kind, clientId) };
}
