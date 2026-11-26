import { NextRequest, NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db";
import { isAdminAuthenticated } from "@/lib/auth";

export async function PUT(request: NextRequest) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const db = readDb();

    if (body.brandTitleMain !== undefined) db.settings.brandTitleMain = String(body.brandTitleMain);
    if (body.brandTitleAccent !== undefined) db.settings.brandTitleAccent = String(body.brandTitleAccent);
    if (body.brandSubtitle !== undefined) db.settings.brandSubtitle = String(body.brandSubtitle);
    if (body.homeMotto !== undefined) db.settings.homeMotto = String(body.homeMotto);

    if (body.managementMessage) {
      db.settings.managementMessage = {
        ...db.settings.managementMessage,
        ...body.managementMessage,
        updatedAt: new Date().toISOString(),
      };
      // Sync top announcement
      if (db.announcements.length > 0) {
        db.announcements[0] = {
          ...db.announcements[0],
          title: db.settings.managementMessage.title,
          body: `${db.settings.managementMessage.greeting}\n${db.settings.managementMessage.body}`,
          isNew: Boolean(db.settings.managementMessage.isNew),
          dateLabel: "بروزرسانی جدید",
        };
      }
    }

    if (body.support) {
      db.settings.support = {
        ...db.settings.support,
        ...body.support,
      };
    }

    if (body.consultation) {
      db.settings.consultation = {
        ...db.settings.consultation,
        ...body.consultation,
        durationMinutes: Number(
          body.consultation.durationMinutes ?? db.settings.consultation.durationMinutes
        ),
        priceToman: Number(
          body.consultation.priceToman ?? db.settings.consultation.priceToman
        ),
      };
    }

    writeDb(db);
    return NextResponse.json({ ok: true, settings: db.settings });
  } catch {
    return NextResponse.json({ error: "خطا در ذخیره تنظیمات." }, { status: 400 });
  }
}
