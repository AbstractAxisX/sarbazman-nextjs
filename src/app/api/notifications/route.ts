import { NextRequest, NextResponse } from "next/server";
import { readDb, writeDb, getOrCreateUser } from "@/lib/db";
import { getSessionUserId } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = readDb();
  const user = getOrCreateUser(db, getSessionUserId());
  const items = db.notifications.map((n) => ({
    ...n,
    isRead: n.readByUserIds.includes(user.id),
  }));
  return NextResponse.json({
    notifications: items,
    unreadCount: items.filter((i) => !i.isRead).length,
  });
}

export async function POST(request: NextRequest) {
  const db = readDb();
  const user = getOrCreateUser(db, getSessionUserId());
  let notificationId: string | null = null;
  try {
    const body = await request.json();
    notificationId = body?.notificationId || null;
  } catch {
    // mark all read
  }

  for (const n of db.notifications) {
    if (!notificationId || n.id === notificationId) {
      if (!n.readByUserIds.includes(user.id)) {
        n.readByUserIds.push(user.id);
      }
    }
  }

  writeDb(db);
  return NextResponse.json({ ok: true });
}
