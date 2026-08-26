import { NextRequest, NextResponse } from 'next/server';

const allowedOrigins =
  process.env.NODE_ENV === 'development'
    ? [
        'http://localhost:8081',
        'http://localhost:3000',
        'https://www.sikhitothemax.org',
        'https://sikhitothemax.org',
        'https://next.sikhitothemax.org',
        'https://dev.sikhitothemax.org',
        'https://www.dev.sikhitothemax.org',
      ]
    : [
        'https://www.sikhitothemax.org',
        'https://sikhitothemax.org',
        'https://next.sikhitothemax.org',
        'https://dev.sikhitothemax.org',
        'https://www.dev.sikhitothemax.org',
      ];

export async function POST(request: NextRequest) {
  try {
    // State-changing route: reject when the Origin/Referer is missing as well
    // as when it isn't allowlisted (a bare `origin && …` check is bypassable by
    // simply omitting the header). Browsers always send Origin on a POST, so
    // in-app submissions are unaffected.
    const origin = request.headers.get('origin') || request.headers.get('referer');
    if (!origin || !allowedOrigins.some((allowed) => origin.startsWith(allowed))) {
      return NextResponse.json(
        { status: 'error', message: 'Access denied' },
        { status: 403 },
      );
    }

    const { email, shabadId, rating, overallFeedback, verses } = await request.json();
    if (!shabadId || !rating) {
      return NextResponse.json(
        { status: 'error', message: 'Missing required fields' },
        { status: 400 },
      );
    }

    const sodhApi = process.env.SODH_API || process.env.SHABAD_REVIEW_API;
    if (!sodhApi) {
      return NextResponse.json(
        { status: 'error', message: 'Feedback service not configured' },
        { status: 500 },
      );
    }

    const response = await fetch(`${sodhApi}/api/sttm-shabad-feedback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email,
        shabadId,
        starRatings: rating,
        feedbackText: overallFeedback,
        verses,
      }),
    });
    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Feedback error:', error);
    return NextResponse.json(
      { status: 'error', message: 'Internal server error' },
      { status: 500 },
    );
  }
}
