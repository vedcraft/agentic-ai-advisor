// SPDX-License-Identifier: Apache-2.0
// /api/software-ai-factory/org-context: lists, saves and deletes the account's software delivery context in Mem0.
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { addOrgContext, deleteOrgContext, listOrgContext } from '@/services/advisor-memory';
import { withSavedKeys } from '@/services/saved-keys';

const keys = (request: NextRequest) => [request.headers.get('x-mem0-api-key') || undefined, request.headers.get('x-mem0-project-id') || undefined] as const;

async function getRequest(request: NextRequest) {
  return NextResponse.json(await listOrgContext(...keys(request)));
}
async function postRequest(request: NextRequest) {
  const body = z.object({ text: z.string().trim().min(5).max(1000) }).safeParse(await request.json().catch(() => null));
  if (!body.success) return NextResponse.json({ error: 'Enter 5 to 1,000 characters.' }, { status: 400 });
  return await addOrgContext(body.data.text, ...keys(request)) ? NextResponse.json({ saved: true }) : NextResponse.json({ error: 'Mem0 did not save the entry.' }, { status: 502 });
}
async function deleteRequest(request: NextRequest) {
  const id = request.nextUrl.searchParams.get('id') || '';
  return await deleteOrgContext(id, ...keys(request)) ? NextResponse.json({ deleted: true }) : NextResponse.json({ error: 'The entry was not deleted.' }, { status: 404 });
}

export const GET = withSavedKeys(getRequest);
export const POST = withSavedKeys(postRequest);
export const DELETE = withSavedKeys(deleteRequest);
