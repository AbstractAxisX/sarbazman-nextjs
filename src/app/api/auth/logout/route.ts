import { NextRequest, NextResponse } from "next/server";
import { clearAdminSessionCookie, clearUserSessionCookie } from "@/lib/auth";

export async function POST(request: NextRequest) {
  let scope = "user";
  try {
    const body = await request.json();
    if (body?.scope === "admin") scope = "admin";
  } catch {
    // default user logout
  }

  if (scope === "admin") {
    clearAdminSessionCookie();
  } else {
    clearUserSessionCookie();
  }

  return NextResponse.json({ ok: true });
}
