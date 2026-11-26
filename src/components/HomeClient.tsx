"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Bell,
  Settings,
  Calendar,
  Clock,
  ChevronLeft,
  Megaphone,
  Hourglass,
  MoreHorizontal,
  X,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import MobileShell from "./MobileShell";
import BottomNav from "./BottomNav";
import {
  MilitaryBranch,
  NotificationItem,
  ManagementAnnouncement,
  SiteSettings,
  User,
} from "@/types";
import { formatJalaliDisplay, toPersianDigits } from "@/lib/jalali";

interface BootstrapData {
  settings: SiteSettings;
  branches: MilitaryBranch[];
  user: User;
  remainingDays: number;
  unreadNotificationsCount: number;
  notifications: (NotificationItem & { isRead: boolean })[];
  announcements: ManagementAnnouncement[];
}

export default function HomeClient() {
  const [data, setData] = useState<BootstrapData | null>(null);
  const [loading, setLoading] = useState(true);

  // Modals
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showAnnouncements, setShowAnnouncements] = useState(false);
  const [selectedBranchModal, setSelectedBranchModal] = useState<MilitaryBranch | null>(null);

  // Edit military info state
  const [editDispatchDate, setEditDispatchDate] = useState("");
  const [editDuration, setEditDuration] = useState(24);
  const [savingSettings, setSavingSettings] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const fetchBootstrap = useCallback(async () => {
    try {
      const res = await fetch("/api/bootstrap", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        setData(json);
        setEditDispatchDate(json.user.dispatchDateJalali);
        setEditDuration(json.user.serviceDurationMonths);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBootstrap();
  }, [fetchBootstrap]);

  const handleOpenNotifications = async () => {
    setShowNotifications(true);
    if (data && data.unreadNotificationsCount > 0) {
      await fetch("/api/notifications", { method: "POST" });
      fetchBootstrap();
    }
  };

  const handleSaveMilitaryInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dispatchDateJalali: editDispatchDate,
          serviceDurationMonths: Number(editDuration),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || "خطا در ذخیره تغییرات");
      } else {
        await fetchBootstrap();
        setShowSettings(false);
        showToast("اطلاعات اعزام و مدت خدمت با موفقیت بروزرسانی شد.");
      }
    } finally {
      setSavingSettings(false);
    }
  };

  const handleSelectBranch = async (slug: MilitaryBranch["slug"]) => {
    const res = await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ selectedBranchSlug: slug }),
    });
    if (res.ok) {
      await fetchBootstrap();
      setSelectedBranchModal(null);
      showToast("ارگان نظامی شما ثبت و ذخیره شد.");
    }
  };

  if (loading || !data) {
    return (
      <MobileShell theme="dark">
        <div className="flex-1 flex flex-col items-center justify-center gap-3">
          <div className="w-12 h-12 rounded-full border-2 border-amber-400 border-t-transparent animate-spin" />
          <p className="text-sm text-blue-200">در حال بارگذاری سربازمن...</p>
        </div>
      </MobileShell>
    );
  }

  const { settings, branches, user, remainingDays, unreadNotificationsCount } = data;

  return (
    <MobileShell theme="dark">
      {/* Toast */}
      {toast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-[390px] bg-emerald-600/95 text-white text-xs font-medium px-4 py-3 rounded-2xl shadow-xl border border-emerald-400/50 text-center">
          {toast}
        </div>
      )}

      {/* Top Header */}
      <header className="relative z-20 px-4 pt-3 pb-2 flex items-start justify-between">
        {/* Right side in RTL: Notification Bell */}
        <button
          type="button"
          onClick={handleOpenNotifications}
          aria-label="اعلان‌ها"
          className="relative w-10 h-10 rounded-2xl flex items-center justify-center text-white hover:bg-white/10 active:scale-95 transition"
        >
          <Bell className="w-6 h-6" strokeWidth={2} />
          {unreadNotificationsCount > 0 && (
            <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center shadow-[0_0_8px_rgba(239,68,68,0.85)]">
              {toPersianDigits(unreadNotificationsCount)}
            </span>
          )}
        </button>

        {/* Center Brand Emblem & Title */}
        <div className="flex flex-col items-center text-center -mt-0.5">
          <img
            src={settings.media.logoEmblem}
            alt="نشان سربازمن"
            className="w-10 h-10 object-contain drop-shadow-[0_0_10px_rgba(247,201,72,0.65)] mb-0.5"
          />
          <h1 className="text-[26px] font-black leading-none tracking-tight flex items-center gap-0.5">
            <span className="text-white drop-shadow-[0_2px_8px_rgba(255,255,255,0.35)]">
              {settings.brandTitleMain}
            </span>
            <span className="text-amber-400 drop-shadow-[0_0_12px_rgba(247,201,72,0.7)]">
              {settings.brandTitleAccent}
            </span>
          </h1>
          <p className="text-[11px] text-blue-100/90 mt-1 font-medium">
            همراه مطمئن شما در{" "}
            <span className="text-amber-300 font-bold">مسیر سربازی</span>
          </p>
        </div>

        {/* Left side in RTL: Settings Gear */}
        <button
          type="button"
          onClick={() => setShowSettings(true)}
          aria-label="تنظیمات"
          className="w-10 h-10 rounded-2xl flex items-center justify-center text-white hover:bg-white/10 active:scale-95 transition"
        >
          <Settings className="w-6 h-6" strokeWidth={2} />
        </button>
      </header>

      {/* Main Content */}
      <div className="flex-1 pb-28">
        {/* Hero Banner with Soldier + Dynamic Golden Countdown */}
        <section className="relative w-full h-[250px] overflow-hidden mt-1">
          <img
            src={settings.media.homeHeroBanner}
            alt="بنر سربازمن"
            className="w-full h-full object-cover object-center"
          />
          {/* Subtle top & bottom fade into cosmic navy */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#061136]/70 via-transparent to-[#040b24]" />

          {/* Motto top-right */}
          <div className="absolute top-2.5 left-4 right-4 flex justify-start">
            <span className="text-[15px] font-extrabold text-amber-100 drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] italic">
              {settings.homeMotto}
            </span>
          </div>

          {/* Dynamic Glowing Gold Countdown Circle (Right side in RTL / Left in visual layout matching Screen 1) */}
          <button
            type="button"
            onClick={() => setShowSettings(true)}
            title="برای تغییر تاریخ اعزام کلیک کنید"
            className="absolute left-3.5 bottom-4 w-[144px] h-[144px] rounded-full gold-countdown-ring flex flex-col items-center justify-center text-center active:scale-95 transition group"
          >
            <span className="text-[12px] font-bold text-amber-200/95">تا اعزام</span>
            <span className="text-[44px] font-black leading-none text-amber-400 drop-shadow-[0_0_16px_rgba(247,201,72,0.85)] my-0.5">
              {toPersianDigits(remainingDays)}
            </span>
            <span className="text-[11px] font-bold text-white/95">روز باقی مانده</span>
            <Hourglass className="w-4 h-4 text-amber-300 mt-1 group-hover:rotate-180 transition-transform duration-500" />
          </button>
        </section>

        {/* Two Info Cards: Service Duration & Approx Dispatch Date */}
        <section className="px-3.5 -mt-2 relative z-20 grid grid-cols-2 gap-3">
          {/* Right card in RTL: مدت خدمت */}
          <button
            type="button"
            onClick={() => setShowSettings(true)}
            className="neon-blue-card rounded-2xl px-3.5 py-3 flex flex-col items-center justify-center text-center active:scale-[0.98] transition"
          >
            <div className="flex items-center gap-1.5 text-[12px] text-blue-100/95 font-medium mb-1">
              <Clock className="w-4 h-4 text-sky-400" />
              <span>مدت خدمت</span>
            </div>
            <div className="text-[19px] font-extrabold text-white tracking-tight">
              {toPersianDigits(user.serviceDurationMonths)} ماه
            </div>
          </button>

          {/* Left card in RTL: تاریخ تقریبی اعزام */}
          <button
            type="button"
            onClick={() => setShowSettings(true)}
            className="neon-blue-card rounded-2xl px-3.5 py-3 flex flex-col items-center justify-center text-center active:scale-[0.98] transition"
          >
            <div className="flex items-center gap-1.5 text-[12px] text-blue-100/95 font-medium mb-1">
              <Calendar className="w-4 h-4 text-sky-400" />
              <span>تاریخ تقریبی اعزام</span>
            </div>
            <div className="text-[18px] font-extrabold text-white tracking-wider" dir="ltr">
              {formatJalaliDisplay(user.dispatchDateJalali)}
            </div>
          </button>
        </section>

        {/* Management Message Glowing Gold Card */}
        <section className="px-3.5 mt-3.5">
          <button
            type="button"
            onClick={() => setShowAnnouncements(true)}
            className="w-full neon-gold-card rounded-[22px] p-3.5 text-right relative overflow-hidden active:scale-[0.99] transition"
          >
            <div className="flex items-center gap-3">
              {/* Megaphone Icon */}
              <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center shrink-0 shadow-[0_0_16px_rgba(245,158,11,0.35)]">
                <Megaphone className="w-6 h-6 text-amber-400 -scale-x-100" />
              </div>

              {/* Message Text */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[14px] font-extrabold text-amber-300">
                    {settings.managementMessage.title}
                  </span>
                  {settings.managementMessage.isNew && (
                    <span className="px-2 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-bold shadow-[0_0_8px_rgba(220,38,38,0.8)]">
                      {settings.managementMessage.badgeText}
                    </span>
                  )}
                </div>
                <p className="text-[13px] font-bold text-white leading-snug">
                  {settings.managementMessage.greeting}
                </p>
                <p className="text-[11px] text-amber-100/85 mt-0.5 line-clamp-2 leading-relaxed">
                  {settings.managementMessage.body}
                </p>
              </div>

              {/* Left Arrow */}
              <ChevronLeft className="w-5 h-5 text-amber-300 shrink-0" />
            </div>

            <div className="flex items-center justify-center gap-2 mt-2 opacity-75">
              <span className="h-[1px] w-6 bg-amber-400/60" />
              <Sparkles className="w-3 h-3 text-amber-300" />
              <span className="h-[1px] w-6 bg-amber-400/60" />
            </div>
          </button>
        </section>

        {/* Military Branch Selection Section */}
        <section className="px-3.5 mt-4">
          <div className="neon-blue-card rounded-[24px] p-3.5 relative overflow-hidden">
            {/* Subtle Iran Flag Corner Accents matching Screen 1 */}
            <div className="absolute top-0 right-0 w-16 h-1.5 bg-gradient-to-l from-emerald-500 via-white to-red-500 opacity-85" />
            <div className="absolute top-0 left-0 w-16 h-1.5 bg-gradient-to-r from-emerald-500 via-white to-red-500 opacity-85" />

            <div className="text-center mb-3 pt-0.5">
              <h2 className="text-[16px] font-extrabold text-white">انتخاب ارگان نظامی</h2>
              <p className="text-[11px] text-blue-200/80 mt-0.5">مسیر خود را مشخص کنید</p>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {branches.map((branch) => {
                const isSelected = user.selectedBranchSlug === branch.slug;
                const iconUrl = branch.mediaKey ? settings.media[branch.mediaKey] : null;
                return (
                  <button
                    key={branch.id}
                    type="button"
                    onClick={() => setSelectedBranchModal(branch)}
                    className={`relative rounded-2xl p-2 flex flex-col items-center justify-between min-h-[96px] transition active:scale-95 ${
                      isSelected
                        ? "bg-blue-900/75 border-2 border-amber-400 shadow-[0_0_15px_rgba(247,201,72,0.5)]"
                        : "bg-[#0a1d56]/80 border border-blue-400/45 hover:border-blue-300"
                    }`}
                  >
                    {isSelected && (
                      <span className="absolute -top-1.5 -left-1.5 w-5 h-5 rounded-full bg-amber-400 text-navy-950 flex items-center justify-center shadow">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      </span>
                    )}
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center overflow-hidden mt-0.5">
                      {iconUrl ? (
                        <img
                          src={iconUrl}
                          alt={branch.name}
                          className="w-11 h-11 object-contain"
                        />
                      ) : (
                        <MoreHorizontal className="w-7 h-7 text-blue-200" />
                      )}
                    </div>
                    <span className="text-[10.5px] font-bold text-white text-center leading-tight mt-1">
                      {branch.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* Bottom Navigation (3 buttons only) */}
      <BottomNav active="home" />

      {/* Notifications Drawer Modal */}
      {showNotifications && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end justify-center">
          <div className="w-full max-w-[430px] bg-[#07153d] border-t border-blue-400/40 rounded-t-[28px] p-4 max-h-[80dvh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-blue-500/25">
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-amber-400" />
                <h3 className="text-base font-extrabold text-white">اعلان‌ها و پیام‌ها</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowNotifications(false)}
                className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-y-auto py-3 space-y-2.5">
              {data.notifications.length === 0 ? (
                <p className="text-center text-sm text-blue-200 py-8">اعلانی ثبت نشده است.</p>
              ) : (
                data.notifications.map((n) => (
                  <div
                    key={n.id}
                    className="rounded-2xl bg-[#0c2059]/80 border border-blue-400/30 p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs font-extrabold text-amber-300">{n.title}</span>
                      {!n.isRead && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-500 text-white">
                          جدید
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-blue-100/90 leading-relaxed">{n.body}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Announcements Modal */}
      {showAnnouncements && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end justify-center">
          <div className="w-full max-w-[430px] bg-[#07153d] border-t border-amber-400/50 rounded-t-[28px] p-4 max-h-[80dvh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-amber-400/25">
              <div className="flex items-center gap-2">
                <Megaphone className="w-5 h-5 text-amber-400" />
                <h3 className="text-base font-extrabold text-amber-300">پیام‌های مدیریت</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAnnouncements(false)}
                className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-y-auto py-3 space-y-3">
              {data.announcements.map((a) => (
                <div
                  key={a.id}
                  className="rounded-2xl bg-[#0e2052] border border-amber-400/35 p-3.5"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm font-extrabold text-amber-300">{a.title}</span>
                    <span className="text-[10px] text-blue-200">{a.dateLabel}</span>
                  </div>
                  <p className="text-xs text-white/90 whitespace-pre-line leading-relaxed">
                    {a.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Military Settings & Quick Admin Entry Modal */}
      {showSettings && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end justify-center">
          <div className="w-full max-w-[430px] bg-[#07153d] border-t border-blue-400/45 rounded-t-[28px] p-5">
            <div className="flex items-center justify-between pb-3 border-b border-blue-500/25">
              <div className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-sky-400" />
                <h3 className="text-base font-extrabold text-white">تنظیمات اعزام و خدمت</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowSettings(false)}
                className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveMilitaryInfo} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-blue-100 mb-1.5">
                  تاریخ تقریبی اعزام (شمسی - مثال: 1405/07/20)
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={editDispatchDate}
                  onChange={(e) => setEditDispatchDate(e.target.value)}
                  placeholder="1405/07/20"
                  className="w-full rounded-xl bg-[#0d225c] border border-blue-400/40 px-3.5 py-2.5 text-sm text-white text-center font-bold focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-blue-100 mb-1.5">
                  مدت خدمت (به ماه)
                </label>
                <input
                  type="number"
                  min={1}
                  max={36}
                  value={editDuration}
                  onChange={(e) => setEditDuration(Number(e.target.value))}
                  className="w-full rounded-xl bg-[#0d225c] border border-blue-400/40 px-3.5 py-2.5 text-sm text-white text-center font-bold focus:outline-none focus:border-amber-400"
                />
              </div>

              <button
                type="submit"
                disabled={savingSettings}
                className="w-full py-3 rounded-xl bg-gradient-to-l from-amber-500 to-amber-400 text-navy-950 font-extrabold text-sm shadow-glow-gold-sm active:scale-[0.98] transition disabled:opacity-60"
              >
                {savingSettings ? "در حال ذخیره..." : "ذخیره و محاسبه مجدد روزشمار"}
              </button>
            </form>

            <div className="mt-4 pt-3 border-t border-blue-500/20 flex items-center justify-between">
              <Link
                href="/admin"
                className="text-xs font-bold text-amber-300 hover:underline flex items-center gap-1.5"
              >
                <ShieldCheck className="w-4 h-4" />
                ورود به پنل مدیریت (ادمین)
              </Link>
              <Link href="/profile" className="text-xs text-blue-200 hover:text-white">
                تنظیمات کامل پروفایل ←
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Military Branch Details Modal */}
      {selectedBranchModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end justify-center">
          <div className="w-full max-w-[430px] bg-[#07153d] border-t border-blue-400/50 rounded-t-[28px] p-5 max-h-[82dvh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-blue-500/25">
              <div className="flex items-center gap-2.5">
                {selectedBranchModal.mediaKey && (
                  <img
                    src={settings.media[selectedBranchModal.mediaKey]}
                    alt={selectedBranchModal.name}
                    className="w-9 h-9 object-contain"
                  />
                )}
                <div>
                  <h3 className="text-base font-extrabold text-white">
                    {selectedBranchModal.name}
                  </h3>
                  <p className="text-[11px] text-amber-300">
                    مدت خدمت معمول: {toPersianDigits(selectedBranchModal.serviceDurationMonths)} ماه
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBranchModal(null)}
                className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-blue-100/90 leading-relaxed mt-3">
              {selectedBranchModal.shortDesc}
            </p>

            <div className="mt-4">
              <h4 className="text-xs font-extrabold text-amber-300 mb-2">مزایا و ویژگی‌ها:</h4>
              <ul className="space-y-1.5">
                {selectedBranchModal.highlights.map((h, idx) => (
                  <li key={idx} className="text-xs text-white/90 flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-4">
              <h4 className="text-xs font-extrabold text-sky-300 mb-2">مدارک و نکات مهم:</h4>
              <ul className="space-y-1.5">
                {selectedBranchModal.requirements.map((r, idx) => (
                  <li key={idx} className="text-xs text-blue-100/85 flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-sky-400 mt-1.5 shrink-0" />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleSelectBranch(selectedBranchModal.slug)}
                className="py-3 rounded-xl bg-gradient-to-l from-amber-500 to-amber-400 text-navy-950 font-extrabold text-xs shadow-glow-gold-sm"
              >
                انتخاب به‌عنوان ارگان من
              </button>
              <Link
                href="/consultation"
                className="py-3 rounded-xl bg-blue-600 text-white font-bold text-xs text-center flex items-center justify-center"
              >
                مشاوره درباره این ارگان
              </Link>
            </div>
          </div>
        </div>
      )}
    </MobileShell>
  );
}
