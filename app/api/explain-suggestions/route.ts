import { NextRequest, NextResponse } from 'next/server';

import { isAllowedOrigin } from '../_lib/allowed-origins';

// Saves a reader's suggested improvement to a shabad explanation in the Sodh
// API. Sodh identifies the reader by verifying their SSO token itself, so the
// Authorization header is forwarded as is and no user id is ever sent.
export async function POST(request: NextRequest) {
  try {
    // State-changing route: reject when the Origin/Referer is missing as well as
    // when it isn't allowlisted.
    if (!isAllowedOrigin(request)) {
      return NextResponse.json(
        { status: 'error', message: 'Access denied' },
        { status: 403 },
      );
    }

    const authorization = request.headers.get('authorization');
    if (!authorization) {
      return NextResponse.json(
        { status: 'error', message: 'Please sign in to suggest improvements.' },
        { status: 401 },
      );
    }

    const sodhApi = process.env.SODH_API;
    if (!sodhApi) {
      return NextResponse.json(
        { status: 'error', message: 'Suggestion service not configured' },
        { status: 500 },
      );
    }

    // Sodh validates the body; it's passed through unparsed.
    const response = await fetch(`${sodhApi.replace(/\/$/, '')}/api/sttm-explain-suggestions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: authorization },
      body: await request.text(),
    });
    const data = await response.json().catch(() => null);
    return NextResponse.json(
      data ?? { status: 'error', message: 'Unexpected response from the suggestion service' },
      { status: data ? response.status : 502 },
    );
  } catch (error) {
    console.error('Explain suggestion error:', error);
    return NextResponse.json(
      { status: 'error', message: 'Internal server error' },
      { status: 500 },
    );
  }
}
