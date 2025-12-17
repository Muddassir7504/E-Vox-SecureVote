import { getLedger } from '@/lib/data.tsx';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const ledger = await getLedger();
    return NextResponse.json(ledger);
  } catch (error) {
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
