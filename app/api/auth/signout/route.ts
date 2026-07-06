import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const supabase = await createClient();

  // ตรวจสอบข้อมูลสิทธิ์ของผู้ใช้อยู่ก่อนออกจากระบบ
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    await supabase.auth.signOut();
  }

  const url = new URL(request.url);
  return NextResponse.redirect(`${url.origin}/login`, {
    status: 302,
  });
}