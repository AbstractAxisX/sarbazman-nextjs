import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import crypto from "crypto";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "فایلی برای آپلود انتخاب نشده است." }, { status: 400 });
    }

    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: "حداکثر حجم مجاز فایل پیوست ۵ مگابایت است." },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const ext = path.extname(file.name).toLowerCase() || ".bin";
    const allowedExts = [".jpg", ".jpeg", ".png", ".webp", ".pdf", ".gif"];
    if (!allowedExts.includes(ext)) {
      return NextResponse.json(
        { error: "فرمت فایل مجاز نیست (فقط JPG, PNG, WebP, PDF)." },
        { status: 400 }
      );
    }

    const uploadDir = path.join(process.cwd(), "public", "uploads", "chat");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const filename = `chat_${Date.now()}_${crypto.randomBytes(4).toString("hex")}${ext}`;
    fs.writeFileSync(path.join(uploadDir, filename), buffer);

    return NextResponse.json({
      ok: true,
      url: `/uploads/chat/${filename}`,
      name: file.name,
    });
  } catch {
    return NextResponse.json({ error: "خطا در آپلود فایل." }, { status: 500 });
  }
}
