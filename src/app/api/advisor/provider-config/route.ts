import { NextResponse } from 'next/server';
import { publicProviderConfig } from '@/services/provider-config';

export const runtime = 'nodejs';

export async function GET() {
  return NextResponse.json(publicProviderConfig(process.env));
}
