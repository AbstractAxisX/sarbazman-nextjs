import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { readDb, writeDb } from "@/lib/db";
import {
  hashPassword,
  setAdminSessionCookie,
  setUserSessionCookie,
} from "@/lib/auth";
import { toEnglishDigits } from "@/lib/jalali";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Admin login mode
    if (body.mode === "admin") {
      const username = String(body.username || "").trim();
      const password = String(body.password || "");
      const db = readDb();

      if (
        username === db.adminCredentials.username &&
        hashPassword(password) === db.adminCredentials.passwordHash
      ) {
        setAdminSessionCookie(username);
        return NextResponse.json({ ok: true, role: "admin" });
      }
      return NextResponse.json(
        { error: "نام کاربری یا رمز عبور ادمین اشتباه است." },
        { status: 401 }
      );
    }

    // User phone login / auto-register
    const rawPhone = toEnglishDigits(String(body.phone || "").trim()).replace(/\s+/g, "");
    const name = String(body.name || "").trim();

    if (!/^09\d{9}$/.test(rawPhone)) {
      return NextResponse.json(
        { error: "شماره موبایل معتبر وارد کنید (مثال: 09123456789)." },
        { status: 400 }
      );
    }

    const db = readDb();
    let user = db.users.find((u) => u.phone === rawPhone);

    if (!user) {
      user = {
        id: `usr_${crypto.randomBytes(5).toString("hex")}`,
        name: name || "سرباز جدید",
        phone: rawPhone,
        role: "user",
        avatarUrl: db.settings.media.userDefaultAvatar,
        dispatchDateJalali: "1405/07/20",
        serviceDurationMonths: 24,
        selectedBranchSlug: "artesh",
        walletBalance: 100000,
        createdAt: new Date().toISOString(),
      };
      db.users.push(user);
      writeDb(db);
    } else if (name && name.length >= 2) {
      user.name = name;
      writeDb(db);
    }

    setUserSessionCookie(user.id);
    return NextResponse.json({ ok: true, user });
  } catch {
    return NextResponse.json({ error: "خطا در پردازش درخواست ورود." }, { status: 400 });
  }
}
