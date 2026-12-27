// SPDX-License-Identifier: Apache-2.0
import { AsyncLocalStorage } from 'node:async_hooks';

// Marks the current request as a demo account's. Every paid call checks this and returns simulated data.
const demo = new AsyncLocalStorage<true>();

export const isDemo = () => demo.getStore() === true;
export const runAsDemo = <T>(run: () => T): T => demo.run(true, run);
