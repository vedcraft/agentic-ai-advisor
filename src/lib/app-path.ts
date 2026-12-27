// SPDX-License-Identifier: Apache-2.0
/**
 * Keep client-side API requests relative to this standalone application.
 */
export const APP_BASE_PATH = '';

export function appPath(path: `/${string}`): string {
  return `${APP_BASE_PATH}${path}`;
}
