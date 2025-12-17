import { getCandidates } from '@/lib/data.tsx';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const candidates = await getCandidates();
    return NextResponse.json(candidates);
  } catch (error) {
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
