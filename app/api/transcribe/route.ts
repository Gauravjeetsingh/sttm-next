import { NextRequest, NextResponse } from 'next/server';

import { isAllowedOrigin } from '../_lib/allowed-origins';

export async function POST(request: NextRequest) {
  try {
    // This proxies a *paid* transcription service, so reject any request whose
    // Origin/Referer isn't allowlisted (a missing header included) — that blocks
    // direct server-side / curl calls that would otherwise burn the paid quota.
    // Browsers always send Origin on a POST, so in-app voice input is unaffected.
    if (!isAllowedOrigin(request)) {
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
