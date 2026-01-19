import { NextResponse } from 'next/server';
import { sampleCodes } from '@/lib/scanner';

export async function GET(_request, { params }) {
  const { sampleType } = params;

  if (sampleCodes[sampleType]) {
    return NextResponse.json({
      success: true,
      code: sampleCodes[sampleType],
    });
  }

  return NextResponse.json({ success: false, error: 'ไม่พบตัวอย่างโค้ดที่ต้องการ' }, { status: 404 });
}
