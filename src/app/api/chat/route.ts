import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { readDb, writeDb, getOrCreateUser, getActiveSession } from "@/lib/db";
import { getSessionUserId } from "@/lib/auth";
import { getCurrentTehranTimeLabel } from "@/lib/jalali";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const consultantId = request.nextUrl.searchParams.get("consultantId") || "con_1";
  const db = readDb();
  const user = getOrCreateUser(db, getSessionUserId());

  const messages = db.messages
    .filter((m) => m.userId === user.id && m.consultantId === consultantId)
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  const activeSession = getActiveSession(db, user.id, consultantId);

  return NextResponse.json({
    messages,
    activeSession,
    isUnlocked: Boolean(activeSession),
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const consultantId = String(body.consultantId || "con_1");
    const text = String(body.text || "").trim();
    const attachmentUrl = body.attachmentUrl ? String(body.attachmentUrl) : undefined;
    const attachmentName = body.attachmentName ? String(body.attachmentName) : undefined;

    if (!text && !attachmentUrl) {
      return NextResponse.json({ error: "متن پیام یا فایل پیوست الزامی است." }, { status: 400 });
    }

    const db = readDb();
    const user = getOrCreateUser(db, getSessionUserId());
    const consultant = db.consultants.find((c) => c.id === consultantId) || db.consultants[0];
    const activeSession = getActiveSession(db, user.id, consultant.id);

    const userMsg = {
      id: `msg_${crypto.randomBytes(5).toString("hex")}`,
      userId: user.id,
      consultantId: consultant.id,
      sender: "user" as const,
      text: text || "فایل پیوست ارسال شد",
      attachmentUrl,
      attachmentName,
      timeLabel: getCurrentTehranTimeLabel(),
      createdAt: new Date().toISOString(),
      seen: true,
    };

    db.messages.push(userMsg);

    let autoReply = null;
    if (!activeSession) {
      // Friendly preview reply guiding the user to unlock full consultation
      autoReply = {
        id: `msg_${crypto.randomBytes(5).toString("hex")}`,
        userId: user.id,
        consultantId: consultant.id,
        sender: "consultant" as const,
        text: consultant.greetingMessage,
        timeLabel: getCurrentTehranTimeLabel(),
        createdAt: new Date(Date.now() + 500).toISOString(),
        seen: true,
      };
      db.messages.push(autoReply);
    }

    writeDb(db);

    return NextResponse.json({
      ok: true,
      message: userMsg,
      autoReply,
      isUnlocked: Boolean(activeSession),
    });
  } catch {
    return NextResponse.json({ error: "خطا در ارسال پیام." }, { status: 400 });
  }
}
