// SPDX-License-Identifier: Apache-2.0
// Derives database IDs from the signed-in Auth0 subject. Never take an owner ID from the client.
import 'server-only';
import { auth0 } from './auth0';
import { scopedId } from './scoped-id';

export async function accountScope(kind: string, clientId: string) {
  const subject = (await auth0.getSession())?.user.sub;
  if (!subject) throw new Error('Sign in to access workspace data.');
  return { subject, owner: scopedId('user', subject), id: scopedId('resource', subject, kind, clientId) };
}
