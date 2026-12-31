// SPDX-License-Identifier: Apache-2.0
// The shared Auth0 client.
import { Auth0Client } from '@auth0/nextjs-auth0/server';

// Plain HTTP is allowed only for a sign-in server on this computer (compose.local.yaml). Everything else needs HTTPS.
const allowInsecureRequests = /^http:\/\/localhost(:\d+)?(\/|$)/.test(process.env.AUTH0_DOMAIN?.trim() ?? '');

export const auth0 = new Auth0Client({ allowInsecureRequests });
