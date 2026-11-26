import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { readDb, writeDb } from "@/lib/db";
import { isAdminAuthenticated } from "@/lib/auth";

export async function POST(request: NextRequest) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const title = String(body.title || "").trim();
    const text = String(body.body || "").trim();
    if (!title || !text) {
      return NextResponse.json({ error: "عنوان و متن اعلان الزامی است." }, { status: 400 });
    }

    const db = readDb();
    const item = {
      id: `ntf_${crypto.randomBytes(4).toString("hex")}`,
      title,
      body: text,
      type: (body.type || "announcement") as "announcement" | "payment" | "consultation" | "system",
      createdAt: new Date().toISOString(),
      readByUserIds: [],
    };

    db.notifications.unshift(item);
    writeDb(db);
    return NextResponse.json({ ok: true, notification: item });
  } catch {
    return NextResponse.json({ error: "خطا در ارسال اعلان." }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
  }

  const id = request.nextUrl.searchParams.get("id");
  const db = readDb();
  db.notifications = db.notifications.filter((n) => n.id !== id);
  writeDb(db);
  return NextResponse.json({ ok: true });
}
