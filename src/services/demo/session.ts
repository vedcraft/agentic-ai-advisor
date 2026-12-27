// SPDX-License-Identifier: Apache-2.0
// Decides whether the signed-in account is a demo account.
import 'server-only';
import { auth0 } from '@/lib/auth0';

/** Demo accounts are decided by the signed-in email alone; the browser cannot turn demo mode off.
 *  The default applies when the variable is unset, so a missing setting never makes the demo account spend money. */
export async function isDemoSession(): Promise<boolean> {
  const email = (await auth0.getSession())?.user.email?.toLowerCase();
  const demoEmails = (process.env.DEMO_USER_EMAILS?.trim() || 'demo@vedcraft.com').toLowerCase().split(',');
  return Boolean(email) && demoEmails.some((item) => item.trim() === email);
}
