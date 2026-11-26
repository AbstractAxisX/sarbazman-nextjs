import { NextRequest, NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db";
import { isAdminAuthenticated } from "@/lib/auth";

export async function PATCH(request: NextRequest) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const db = readDb();
    const user = db.users.find((u) => u.id === body.userId);
    if (!user) {
      return NextResponse.json({ error: "کاربر یافت نشد." }, { status: 404 });
    }

    if (typeof body.walletBalance === "number" && body.walletBalance >= 0) {
      user.walletBalance = Math.round(body.walletBalance);
    }
    if (typeof body.name === "string" && body.name.trim()) {
      user.name = body.name.trim();
    }
    if (typeof body.dispatchDateJalali === "string" && body.dispatchDateJalali.trim()) {
      user.dispatchDateJalali = body.dispatchDateJalali.trim();
    }

    writeDb(db);
    return NextResponse.json({ ok: true, user });
  } catch {
    return NextResponse.json({ error: "خطا در ویرایش کاربر." }, { status: 400 });
  }
}
