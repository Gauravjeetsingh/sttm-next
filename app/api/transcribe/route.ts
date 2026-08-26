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
    // This proxies a *paid* transcription service, so the origin check is
    // stricter than the softer feedback/ai-translations ones: reject when the
    // Origin/Referer is missing as well as when it isn't allowlisted. Browsers
    // always send Origin on a POST, so genuine in-app voice input is
    // unaffected; this blocks direct server-side / curl calls that would
    // otherwise burn the paid quota.
    const origin =
      request.headers.get('origin') || request.headers.get('referer');
    if (!origin || !allowedOrigins.some((allowed) => origin.startsWith(allowed))) {
      return NextResponse.json(
        { status: 'error', message: 'Access denied' },
        { status: 403 }
      );
    }

    const { audioData } = await request.json();

    if (!audioData) {
      return NextResponse.json(
        { status: 'error', message: 'Audio data is required' },
        { status: 400 }
      );
    }

    // Check audioData size limit (10MB)
    const MAX_AUDIO_SIZE = 10 * 1024 * 1024;
    const audioDataSize = Buffer.byteLength(audioData, 'utf8');

    if (audioDataSize > MAX_AUDIO_SIZE) {
      return NextResponse.json(
        {
          status: 'error',
          message: `Audio data exceeds maximum size of 10MB. Received: ${(audioDataSize / (1024 * 1024)).toFixed(2)}MB`,
        },
        { status: 400 }
      );
    }

    const transcriptionUrl = process.env.AUDIO_TRANSCRIPTION_URL;
    const transcriptionKey = process.env.AUDIO_TRANSCRIPTION_KEY;

    if (!transcriptionUrl || !transcriptionKey) {
      return NextResponse.json(
        { status: 'error', message: 'Transcription service not configured' },
        { status: 500 }
      );
    }

    const response = await fetch(transcriptionUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        audioData,
        apiKey: transcriptionKey,
      }),
    });

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Transcription error:', error);
    return NextResponse.json(
      { status: 'error', message: 'Internal server error' },
      { status: 500 }
    );
  }
}
