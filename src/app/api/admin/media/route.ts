import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { readDb, writeDb } from "@/lib/db";
import { isAdminAuthenticated } from "@/lib/auth";
import { MEDIA_SLOTS } from "@/lib/mediaSlots";
import { MediaSlotKey } from "@/types";

export async function POST(request: NextRequest) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
  }

  try {
    const contentType = request.headers.get("content-type") || "";
    const db = readDb();

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const slotKey = String(formData.get("slotKey") || "");
      const consultantId = String(formData.get("consultantId") || "");
      const file = formData.get("file");

      if (!file || !(file instanceof File)) {
        return NextResponse.json({ error: "فایل تصویر انتخاب نشده است." }, { status: 400 });
      }

      if (file.size > 8 * 1024 * 1024) {
        return NextResponse.json(
          { error: "حداکثر حجم مجاز تصویر ۸ مگابایت است." },
          { status: 400 }
        );
      }

      const ext = path.extname(file.name).toLowerCase() || ".png";
      const allowed = [".jpg", ".jpeg", ".png", ".webp", ".svg", ".gif"];
      if (!allowed.includes(ext)) {
        return NextResponse.json(
          { error: "فرمت تصویر مجاز نیست (JPG, PNG, WebP, SVG)." },
          { status: 400 }
        );
      }

      const uploadDir = path.join(process.cwd(), "public", "uploads", "banners");
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }

      const prefix = consultantId ? `consultant_${consultantId}` : slotKey || "media";
      const filename = `${prefix}_${Date.now()}_${crypto.randomBytes(3).toString("hex")}${ext}`;
      const bytes = await file.arrayBuffer();
      fs.writeFileSync(path.join(uploadDir, filename), Buffer.from(bytes));
      const publicUrl = `/uploads/banners/${filename}`;

      if (consultantId) {
        const consultant = db.consultants.find((c) => c.id === consultantId);
        if (!consultant) {
          return NextResponse.json({ error: "مشاور یافت نشد." }, { status: 404 });
        }
        consultant.avatarUrl = publicUrl;
        writeDb(db);
        return NextResponse.json({ ok: true, url: publicUrl, consultant });
      }

      const validSlot = MEDIA_SLOTS.find((s) => s.key === slotKey);
      if (!validSlot) {
        return NextResponse.json({ error: "جایگاه تصویر نامعتبر است." }, { status: 400 });
      }

      db.settings.media[validSlot.key] = publicUrl;
      writeDb(db);
      return NextResponse.json({ ok: true, url: publicUrl, media: db.settings.media });
    }

    // JSON mode: set by URL or reset to default
    const body = await request.json();
    const slotKey = body.slotKey as MediaSlotKey;
    const validSlot = MEDIA_SLOTS.find((s) => s.key === slotKey);

    if (!validSlot) {
      return NextResponse.json({ error: "جایگاه تصویر نامعتبر است." }, { status: 400 });
    }

    if (body.reset) {
      db.settings.media[validSlot.key] = validSlot.defaultUrl;
    } else if (typeof body.url === "string" && body.url.trim()) {
      db.settings.media[validSlot.key] = body.url.trim();
    } else {
      return NextResponse.json({ error: "آدرس تصویر معتبر نیست." }, { status: 400 });
    }

    writeDb(db);
    return NextResponse.json({
      ok: true,
      url: db.settings.media[validSlot.key],
      media: db.settings.media,
    });
  } catch {
    return NextResponse.json({ error: "خطا در آپلود یا ذخیره تصویر." }, { status: 500 });
  }
}
