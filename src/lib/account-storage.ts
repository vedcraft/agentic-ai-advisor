// SPDX-License-Identifier: Apache-2.0
// The server layout sets this account on the document before client effects run.
/** Prefix a browser storage key with the current signed-in account. */
export function accountStorageKey(key: string) {
  const account = document.documentElement.dataset.account;
  if (!account) throw new Error('Sign in to use workspace storage.');
  return 'account:' + encodeURIComponent(account) + ':' + key;
}
