import { getVoteCounts } from '@/lib/data.tsx';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const voteCounts = await getVoteCounts();
    return NextResponse.json(voteCounts);
  } catch (error) {
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
