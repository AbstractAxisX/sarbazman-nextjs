import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { readDb, writeDb } from "@/lib/db";
import { isAdminAuthenticated } from "@/lib/auth";
import { getCurrentTehranTimeLabel } from "@/lib/jalali";

export async function POST(request: NextRequest) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const userId = String(body.userId || "");
    const consultantId = String(body.consultantId || "");
    const text = String(body.text || "").trim();

    if (!userId || !consultantId || !text) {
      return NextResponse.json(
        { error: "شناسه کاربر، مشاور و متن پاسخ الزامی است." },
        { status: 400 }
      );
    }

    const db = readDb();
    const reply = {
      id: `msg_${crypto.randomBytes(5).toString("hex")}`,
      userId,
      consultantId,
      sender: "consultant" as const,
      text,
      timeLabel: getCurrentTehranTimeLabel(),
      createdAt: new Date().toISOString(),
      seen: true,
    };

    db.messages.push(reply);
    writeDb(db);

    return NextResponse.json({ ok: true, message: reply });
  } catch {
    return NextResponse.json({ error: "خطا در ارسال پاسخ." }, { status: 400 });
  }
}
