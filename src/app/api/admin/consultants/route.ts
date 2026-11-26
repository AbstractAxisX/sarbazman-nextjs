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
    const name = String(body.name || "").trim();
    if (!name) {
      return NextResponse.json({ error: "نام مشاور الزامی است." }, { status: 400 });
    }

    const db = readDb();
    const newConsultant = {
      id: `con_${crypto.randomBytes(4).toString("hex")}`,
      name,
      title: String(body.title || "مشاور تخصصی نظام وظیفه"),
      rating: Math.min(5, Math.max(1, Number(body.rating ?? 5.0))),
      reviewCount: Number(body.reviewCount ?? 100),
      isOnline: body.isOnline !== false,
      avatarUrl: String(body.avatarUrl || "/uploads/defaults/consultant-1.jpg"),
      bio: String(body.bio || "مشاور تخصصی امور سربازی، معافیت و کسری خدمت."),
      greetingMessage: String(
        body.greetingMessage ||
          "برای بررسی دقیق شرایط شما، می‌توانید با مشاور تخصصی سربازی گفت‌وگو کنید."
      ),
    };

    db.consultants.push(newConsultant);
    writeDb(db);
    return NextResponse.json({ ok: true, consultant: newConsultant });
  } catch {
    return NextResponse.json({ error: "خطا در افزودن مشاور." }, { status: 400 });
  }
}

export async function PATCH(request: NextRequest) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const db = readDb();
    const consultant = db.consultants.find((c) => c.id === body.id);
    if (!consultant) {
      return NextResponse.json({ error: "مشاور یافت نشد." }, { status: 404 });
    }

    if (body.name !== undefined) consultant.name = String(body.name);
    if (body.title !== undefined) consultant.title = String(body.title);
    if (body.rating !== undefined)
      consultant.rating = Math.min(5, Math.max(1, Number(body.rating)));
    if (body.isOnline !== undefined) consultant.isOnline = Boolean(body.isOnline);
    if (body.bio !== undefined) consultant.bio = String(body.bio);
    if (body.greetingMessage !== undefined)
      consultant.greetingMessage = String(body.greetingMessage);
    if (body.avatarUrl !== undefined) consultant.avatarUrl = String(body.avatarUrl);

    writeDb(db);
    return NextResponse.json({ ok: true, consultant });
  } catch {
    return NextResponse.json({ error: "خطا در ویرایش مشاور." }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
  }

  const id = request.nextUrl.searchParams.get("id");
  const db = readDb();
  if (db.consultants.length <= 1) {
    return NextResponse.json(
      { error: "حداقل یک مشاور باید در سیستم فعال بماند." },
      { status: 400 }
    );
  }
  db.consultants = db.consultants.filter((c) => c.id !== id);
  writeDb(db);
  return NextResponse.json({ ok: true });
}
