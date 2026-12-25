import type { NextRequest } from 'next/server';

function sessionKey(request: NextRequest, header: string, fallback?: string) {
  const supplied = request.headers.get(header)?.trim();
  return supplied || fallback?.trim() || undefined;
}

export function getTavilyApiKey(request: NextRequest) { return sessionKey(request, 'x-tavily-api-key', process.env.TAVILY_API_KEY); }
