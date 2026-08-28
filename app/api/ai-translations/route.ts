import { NextRequest, NextResponse } from 'next/server';

const allowedOrigins =
  process.env.NODE_ENV === 'development'
    ? [
        'http://localhost:8081',
        'http://localhost:3000',
        'https://www.sikhitothemax.org',
        'https://sikhitothemax.org',
        'https://dev.sikhitothemax.org',
        'https://www.dev.sikhitothemax.org',
      ]
    : [
        'https://www.sikhitothemax.org',
        'https://sikhitothemax.org',
        'https://dev.sikhitothemax.org',
        'https://www.dev.sikhitothemax.org',
      ];

export async function POST(request: NextRequest) {
  try {
    const origin = request.headers.get('origin') || request.headers.get('referer');
    if (origin && !allowedOrigins.some((allowed) => origin.startsWith(allowed))) {
      return NextResponse.json(
        { status: 'error', message: `Access denied from ${origin}` },
        { status: 403 },
      );
    }

    const { verse_id, bani_type } = await request.json();
    // bani_type value needs to be "shabad" if its a normal shabad
    //"bani" if opened from the sundar gutka 

    if (!verse_id || !bani_type) {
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
      body: JSON.stringify({ verse_ids: verse_id, 
        bani_type,
        translation_types: ['pss', 'pss-padarth', 'pss_simple'], }),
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
