import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { readDb, writeDb, getOrCreateUser } from "@/lib/db";
import { getSessionUserId } from "@/lib/auth";
import { getCurrentTehranTimeLabel } from "@/lib/jalali";
import { PaymentMethod } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const consultantId = String(body.consultantId || "con_1");
    const method = body.method as PaymentMethod;

    if (method !== "wallet" && method !== "zarinpal" && method !== "card") {
      return NextResponse.json({ error: "روش پرداخت نامعتبر است." }, { status: 400 });
    }

    const db = readDb();
    const user = getOrCreateUser(db, getSessionUserId());
    const consultant = db.consultants.find((c) => c.id === consultantId) || db.consultants[0];
    const price = db.settings.consultation.priceToman;
    const durationMinutes = db.settings.consultation.durationMinutes;

    if (method === "wallet") {
      if (user.walletBalance < price) {
        return NextResponse.json(
          {
            error: `موجودی کیف پول کافی نیست. لطفاً ابتدا از بخش پروفایل کیف پول را شارژ کنید یا از درگاه پرداخت استفاده نمایید.`,
          },
          { status: 400 }
        );
      }
      user.walletBalance -= price;
    }

    const now = new Date();
    const expiresAt = new Date(now.getTime() + durationMinutes * 60 * 1000);
    const trackingCode = `SBZ-${Math.floor(100000 + Math.random() * 900000)}`;
    const paymentId = `pay_${crypto.randomBytes(5).toString("hex")}`;

    const payment = {
      id: paymentId,
      userId: user.id,
      consultantId: consultant.id,
      amountToman: price,
      method,
      status: "paid" as const,
      trackingCode,
      createdAt: now.toISOString(),
      description: `مشاوره ${durationMinutes} دقیقه‌ای با ${consultant.name}`,
    };
    db.payments.push(payment);

    // Expire any older sessions for this user & consultant
    for (const s of db.sessions) {
      if (s.userId === user.id && s.consultantId === consultant.id && s.status === "active") {
        s.status = "expired";
      }
    }

    const session = {
      id: `ses_${crypto.randomBytes(5).toString("hex")}`,
      userId: user.id,
      consultantId: consultant.id,
      status: "active" as const,
      startedAt: now.toISOString(),
      expiresAt: expiresAt.toISOString(),
      paymentId,
    };
    db.sessions.push(session);

    // Add system welcome message in chat
    db.messages.push({
      id: `msg_${crypto.randomBytes(5).toString("hex")}`,
      userId: user.id,
      consultantId: consultant.id,
      sender: "consultant",
      text: `جلسه مشاوره تخصصی ${durationMinutes} دقیقه‌ای شما با موفقیت فعال شد (کد پیگیری: ${trackingCode}). لطفاً شرایط و سوالات خود را با جزئیات بنویسید تا پاسخ دقیق ارائه دهم.`,
      timeLabel: getCurrentTehranTimeLabel(),
      createdAt: now.toISOString(),
      seen: true,
    });

    // Add notification
    db.notifications.unshift({
      id: `ntf_${crypto.randomBytes(4).toString("hex")}`,
      title: "فعال‌سازی مشاوره آنلاین",
      body: `پرداخت مشاوره ${durationMinutes} دقیقه‌ای با ${consultant.name} با کد پیگیری ${trackingCode} با موفقیت انجام شد.`,
      type: "payment",
      createdAt: now.toISOString(),
      readByUserIds: [],
    });

    writeDb(db);

    return NextResponse.json({
      ok: true,
      payment,
      session,
      walletBalance: user.walletBalance,
    });
  } catch {
    return NextResponse.json({ error: "خطا در پردازش پرداخت." }, { status: 500 });
  }
}
