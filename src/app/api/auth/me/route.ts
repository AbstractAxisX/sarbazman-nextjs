import { NextRequest, NextResponse } from "next/server";
import { readDb, writeDb, getOrCreateUser } from "@/lib/db";
import { getSessionUserId } from "@/lib/auth";
import {
  calculateRemainingDays,
  isValidJalaliDateString,
  toEnglishDigits,
} from "@/lib/jalali";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = readDb();
  const user = getOrCreateUser(db, getSessionUserId());
  return NextResponse.json({
    user,
    remainingDays: calculateRemainingDays(user.dispatchDateJalali),
  });
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const db = readDb();
    const user = getOrCreateUser(db, getSessionUserId());

    if (typeof body.name === "string" && body.name.trim().length >= 2) {
      user.name = body.name.trim();
    }

    if (typeof body.dispatchDateJalali === "string") {
      const normalized = toEnglishDigits(body.dispatchDateJalali.trim());
      if (!isValidJalaliDateString(normalized)) {
        return NextResponse.json(
          { error: "فرمت تاریخ شمسی نامعتبر است (مثال صحیح: 1405/07/20)." },
          { status: 400 }
        );
      }
      user.dispatchDateJalali = normalized;
    }

    if (typeof body.serviceDurationMonths === "number") {
      const months = Math.round(body.serviceDurationMonths);
      if (months >= 1 && months <= 36) {
        user.serviceDurationMonths = months;
      }
    }

    if (
      body.selectedBranchSlug === "sepah" ||
      body.selectedBranchSlug === "artesh" ||
      body.selectedBranchSlug === "faraja" ||
      body.selectedBranchSlug === "other"
    ) {
      user.selectedBranchSlug = body.selectedBranchSlug;
    }

    if (typeof body.topUpAmount === "number" && body.topUpAmount > 0) {
      const amount = Math.min(5000000, Math.round(body.topUpAmount));
      user.walletBalance += amount;
      db.payments.push({
        id: `pay_${Date.now()}`,
        userId: user.id,
        consultantId: "wallet_topup",
        amountToman: amount,
        method: "card",
        status: "paid",
        trackingCode: `TRK-${Math.floor(100000 + Math.random() * 900000)}`,
        createdAt: new Date().toISOString(),
        description: "شارژ کیف پول حساب کاربری",
      });
    }

    writeDb(db);

    return NextResponse.json({
      ok: true,
      user,
      remainingDays: calculateRemainingDays(user.dispatchDateJalali),
    });
  } catch {
    return NextResponse.json({ error: "خطا در بروزرسانی پروفایل." }, { status: 400 });
  }
}
