import { NextResponse } from "next/server";
import { readDb } from "@/lib/db";
import { isAdminAuthenticated } from "@/lib/auth";
import { MEDIA_SLOTS, CONSULTANT_AVATAR_SPEC } from "@/lib/mediaSlots";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
  }

  const db = readDb();
  const now = Date.now();
  const activeSessionsCount = db.sessions.filter(
    (s) => s.status === "active" && new Date(s.expiresAt).getTime() > now
  ).length;
  const totalRevenue = db.payments
    .filter((p) => p.status === "paid" && p.consultantId !== "wallet_topup")
    .reduce((sum, p) => sum + p.amountToman, 0);

  // Build grouped chat threads (by userId + consultantId)
  const threadMap = new Map<
    string,
    {
      key: string;
      userId: string;
      userName: string;
      userPhone: string;
      consultantId: string;
      consultantName: string;
      messages: typeof db.messages;
      lastMessageAt: string;
      hasActiveSession: boolean;
    }
  >();

  for (const msg of db.messages) {
    const key = `${msg.userId}__${msg.consultantId}`;
    if (!threadMap.has(key)) {
      const u = db.users.find((x) => x.id === msg.userId);
      const c = db.consultants.find((x) => x.id === msg.consultantId);
      const hasActiveSession = db.sessions.some(
        (s) =>
          s.userId === msg.userId &&
          s.consultantId === msg.consultantId &&
          s.status === "active" &&
          new Date(s.expiresAt).getTime() > now
      );
      threadMap.set(key, {
        key,
        userId: msg.userId,
        userName: u?.name || "کاربر",
        userPhone: u?.phone || "-",
        consultantId: msg.consultantId,
        consultantName: c?.name || "مشاور",
        messages: [],
        lastMessageAt: msg.createdAt,
        hasActiveSession,
      });
    }
    const entry = threadMap.get(key)!;
    entry.messages.push(msg);
    if (new Date(msg.createdAt).getTime() > new Date(entry.lastMessageAt).getTime()) {
      entry.lastMessageAt = msg.createdAt;
    }
  }

  const threads = Array.from(threadMap.values()).sort(
    (a, b) => new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime()
  );

  return NextResponse.json({
    stats: {
      totalUsers: db.users.length,
      activeSessionsCount,
      totalRevenue,
      totalPayments: db.payments.length,
      totalMessages: db.messages.length,
      totalConsultants: db.consultants.length,
    },
    settings: db.settings,
    mediaSlots: MEDIA_SLOTS,
    consultantAvatarSpec: CONSULTANT_AVATAR_SPEC,
    branches: db.branches,
    consultants: db.consultants,
    notifications: db.notifications,
    announcements: db.announcements,
    users: db.users,
    payments: [...db.payments].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ),
    threads,
  });
}
