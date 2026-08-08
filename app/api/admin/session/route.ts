import { NextResponse } from "next/server";
import { getAdminSessionFromCookies } from "@/lib/adminAuth";

export async function GET() {
  const session = await getAdminSessionFromCookies();

  if (!session.valid) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  return NextResponse.json({
    authenticated: true,
    user: { username: session.username },
  });
}
