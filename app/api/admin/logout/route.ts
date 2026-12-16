import { NextResponse } from 'next/server';
import { ADMIN_COOKIE } from '@/lib/adminAuth';

export async function POST(req: Request) {
  const res = NextResponse.redirect(new URL('/admin/login/?out=1', req.url), 303);
  res.cookies.set(ADMIN_COOKIE, '', { httpOnly: true, path: '/', maxAge: 0 });
  res.headers.set('cache-control', 'no-store');
  return res;
}
