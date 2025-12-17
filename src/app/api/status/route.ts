import { getSystemState } from '@/lib/data.tsx';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const systemState = await getSystemState();
    return NextResponse.json(systemState);
  } catch (error) {
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
