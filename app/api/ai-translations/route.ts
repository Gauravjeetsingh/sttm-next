import { NextRequest, NextResponse } from 'next/server';

import { isAllowedOrigin } from '../_lib/allowed-origins';

export async function POST(request: NextRequest) {
  try {
    // State-changing route: reject when the Origin/Referer is missing as well as
    // when it isn't allowlisted (a bare `origin && …` check is bypassable by
    // omitting the header). Browsers always send Origin on a POST, so in-app
    // requests are unaffected.
    if (!isAllowedOrigin(request)) {
      return NextResponse.json(
        { status: 'error', message: 'Access denied' },
        { status: 403 },
      );
    }

    const { verse_id } = await request.json();
    if (!verse_id) {
      return NextResponse.json(
        { status: 'error', message: 'Verse ids list is required' },
        { status: 400 },
      );
    }

    const sodhApi = process.env.SODH_API || process.env.SHABAD_REVIEW_API;
    if (!sodhApi) {
      return NextResponse.json(
        { status: 'error', message: 'AI translation service not configured' },
        { status: 500 },
      );
    }

    const response = await fetch(`${sodhApi.replace(/\/$/, '')}/api/verse`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ verse_ids: verse_id }),
    });
    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('AI translation error:', error);
    return NextResponse.json(
      { status: 'error', message: 'Internal server error' },
      { status: 500 },
    );
  }
}
