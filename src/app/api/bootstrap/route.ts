import { NextResponse } from "next/server";
import { readDb, getOrCreateUser } from "@/lib/db";
import { getSessionUserId, isAdminAuthenticated } from "@/lib/auth";
import { calculateRemainingDays } from "@/lib/jalali";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = readDb();
  const userId = getSessionUserId();
  const user = getOrCreateUser(db, userId);

  const unreadCount = db.notifications.filter(
    (n) => !n.readByUserIds.includes(user.id)
  ).length;

  const userNotifications = db.notifications.map((n) => ({
    ...n,
    isRead: n.readByUserIds.includes(user.id),
  }));

  const now = Date.now();
  const activeSessions = db.sessions.filter(
    (s) =>
      s.userId === user.id &&
      s.status === "active" &&
      new Date(s.expiresAt).getTime() > now
  );

  const userPayments = db.payments
    .filter((p) => p.userId === user.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return NextResponse.json({
    settings: db.settings,
    branches: db.branches,
    consultants: db.consultants,
    user,
    remainingDays: calculateRemainingDays(user.dispatchDateJalali),
    unreadNotificationsCount: unreadCount,
    notifications: userNotifications,
    announcements: db.announcements,
    activeSessions,
    payments: userPayments,
    isAdmin: isAdminAuthenticated(),
  });
}
