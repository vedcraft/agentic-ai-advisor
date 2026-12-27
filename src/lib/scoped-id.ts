// SPDX-License-Identifier: Apache-2.0
import { createHash } from 'node:crypto';

// Domain separation keeps user, workspace and memory identifiers independent.
export function scopedId(...parts: string[]) {
  const hex = createHash('sha256').update(JSON.stringify(parts)).digest('hex');
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20, 32)].join('-');
}
