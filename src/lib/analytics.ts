// SPDX-License-Identifier: Apache-2.0
/**
 * Google Analytics 4 is off unless a deployment sets GA_MEASUREMENT_ID. No ID ships with the code, so
 * self-hosted copies report nowhere. Read on the server at request time: changing it needs no rebuild.
 */
export function gaMeasurementId(): string {
  const id = process.env.GA_MEASUREMENT_ID?.trim().toUpperCase() ?? '';
  return /^G-[A-Z0-9]+$/.test(id) ? id : '';
}
