import { NextResponse } from 'next/server';
import { getHotData } from '@/lib/data';

export async function GET() {
  try {
    const data = await getHotData();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error in /api/hot:', error);
    return NextResponse.json(
      { error: 'Failed to fetch data' },
      { status: 500 }
    );
  }
}
