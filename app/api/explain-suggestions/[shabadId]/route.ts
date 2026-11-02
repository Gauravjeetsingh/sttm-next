import { NextRequest, NextResponse } from 'next/server';

// The signed-in reader's open (not yet reviewed) suggestion for a shabad, so
// "Suggest improvements" can open with what they already sent. Sodh verifies
// the forwarded SSO token and only ever returns the caller's own suggestion,
// so unlike the POST there's no Origin check — a same-origin GET may carry no
// Origin header, and the token is what guards the data.
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ shabadId: string }> },
) {
  try {
    const { shabadId } = await params;
    // Digits only, so nothing but a shabad id reaches the upstream path.
    if (!/^\d+$/.test(shabadId)) {
      return NextResponse.json(
        { status: 'error', message: 'Invalid shabad id' },
        { status: 400 },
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

    const response = await fetch(
      `${sodhApi.replace(/\/$/, '')}/api/sttm-explain-suggestions/${shabadId}`,
      { headers: { Authorization: authorization }, cache: 'no-store' },
    );
    const data = await response.json().catch(() => null);
    return NextResponse.json(
      data ?? { status: 'error', message: 'Unexpected response from the suggestion service' },
      { status: data ? response.status : 502, headers: { 'cache-control': 'no-store' } },
    );
  } catch (error) {
    console.error('Explain suggestion error:', error);
    return NextResponse.json(
      { status: 'error', message: 'Internal server error' },
      { status: 500 },
    );
  }
}
