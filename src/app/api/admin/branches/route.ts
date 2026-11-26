import { NextRequest, NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db";
import { isAdminAuthenticated } from "@/lib/auth";

export async function PATCH(request: NextRequest) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const db = readDb();
    const branch = db.branches.find((b) => b.id === body.id || b.slug === body.slug);
    if (!branch) {
      return NextResponse.json({ error: "ارگان مورد نظر یافت نشد." }, { status: 404 });
    }

    if (body.name !== undefined) branch.name = String(body.name);
    if (body.shortDesc !== undefined) branch.shortDesc = String(body.shortDesc);
    if (body.serviceDurationMonths !== undefined) {
      branch.serviceDurationMonths = Number(body.serviceDurationMonths);
    }
    if (Array.isArray(body.highlights)) branch.highlights = body.highlights.map(String);
    if (Array.isArray(body.requirements)) branch.requirements = body.requirements.map(String);

    writeDb(db);
    return NextResponse.json({ ok: true, branch });
  } catch {
    return NextResponse.json({ error: "خطا در ویرایش ارگان." }, { status: 400 });
  }
}
