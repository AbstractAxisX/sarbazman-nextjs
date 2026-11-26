"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  LayoutDashboard,
  Image as ImageIcon,
  Settings,
  Users,
  MessageSquare,
  UserCheck,
  LogOut,
  Upload,
  RotateCcw,
  Plus,
  Trash2,
  Send,
  Bell,
  Home,
  CheckCircle2,
  Ruler,
} from "lucide-react";
import MobileShell from "./MobileShell";
import {
  ChatMessage,
  Consultant,
  MediaSlotKey,
  MediaSlotMeta,
  MilitaryBranch,
  NotificationItem,
  PaymentRecord,
  SiteSettings,
  User,
} from "@/types";
import { formatToman, toPersianDigits } from "@/lib/jalali";

interface AdminThread {
  key: string;
  userId: string;
  userName: string;
  userPhone: string;
  consultantId: string;
  consultantName: string;
  messages: ChatMessage[];
  lastMessageAt: string;
  hasActiveSession: boolean;
}

interface AdminDashboardData {
  stats: {
    totalUsers: number;
    activeSessionsCount: number;
    totalRevenue: number;
    totalPayments: number;
    totalMessages: number;
    totalConsultants: number;
  };
  settings: SiteSettings;
  mediaSlots: MediaSlotMeta[];
  consultantAvatarSpec: {
    recommendedSize: string;
    aspectRatio: string;
    formatHint: string;
  };
  branches: MilitaryBranch[];
  consultants: Consultant[];
  notifications: NotificationItem[];
  users: User[];
  payments: PaymentRecord[];
  threads: AdminThread[];
}

type AdminTab = "dashboard" | "media" | "settings" | "consultants" | "chat" | "users";

export default function AdminClient() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>("media");

  // Login form
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("admin123");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  // Toast
  const [toast, setToast] = useState<string | null>(null);

  // Settings form state
  const [mgmtTitle, setMgmtTitle] = useState("");
  const [mgmtGreeting, setMgmtGreeting] = useState("");
  const [mgmtBody, setMgmtBody] = useState("");
  const [mgmtIsNew, setMgmtIsNew] = useState(true);
  const [priceToman, setPriceToman] = useState(70000);
  const [durationMinutes, setDurationMinutes] = useState(15);
  const [bankCardNumber, setBankCardNumber] = useState("");
  const [zarinpalMerchantId, setZarinpalMerchantId] = useState("");
  const [supportPhone, setSupportPhone] = useState("");
  const [supportHours, setSupportHours] = useState("");

  // New notification
  const [notifTitle, setNotifTitle] = useState("");
  const [notifBody, setNotifBody] = useState("");

  // New consultant
  const [newConName, setNewConName] = useState("");
  const [newConTitle, setNewConTitle] = useState("");
  const [newConRating, setNewConRating] = useState("5.0");

  // Chat reply
  const [selectedThreadKey, setSelectedThreadKey] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");

  // Media URL override inputs
  const [urlInputs, setUrlInputs] = useState<Record<string, string>>({});
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const loadDashboard = useCallback(async () => {
    const res = await fetch("/api/admin/dashboard", { cache: "no-store" });
    if (res.status === 401) {
      setAuthenticated(false);
      return;
    }
    if (res.ok) {
      const json: AdminDashboardData = await res.json();
      setData(json);
      setAuthenticated(true);
      setMgmtTitle(json.settings.managementMessage.title);
      setMgmtGreeting(json.settings.managementMessage.greeting);
      setMgmtBody(json.settings.managementMessage.body);
      setMgmtIsNew(json.settings.managementMessage.isNew);
      setPriceToman(json.settings.consultation.priceToman);
      setDurationMinutes(json.settings.consultation.durationMinutes);
      setBankCardNumber(json.settings.consultation.bankCardNumber);
      setZarinpalMerchantId(json.settings.consultation.zarinpalMerchantId);
      setSupportPhone(json.settings.support.phone);
      setSupportHours(json.settings.support.workingHours);
      if (!selectedThreadKey && json.threads.length > 0) {
        setSelectedThreadKey(json.threads[0].key);
      }
    }
  }, [selectedThreadKey]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "admin", username, password }),
      });
      const json = await res.json();
      if (!res.ok) {
        setLoginError(json.error || "ورود ناموفق");
      } else {
        await loadDashboard();
      }
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ scope: "admin" }),
    });
    setAuthenticated(false);
    setData(null);
  };

  const handleMediaFileUpload = async (
    file: File,
    opts: { slotKey?: MediaSlotKey; consultantId?: string }
  ) => {
    const key = opts.consultantId || opts.slotKey || "";
    setUploadingKey(key);
    try {
      const fd = new FormData();
      fd.append("file", file);
      if (opts.slotKey) fd.append("slotKey", opts.slotKey);
      if (opts.consultantId) fd.append("consultantId", opts.consultantId);

      const res = await fetch("/api/admin/media", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || "خطا در آپلود تصویر");
      } else {
        await loadDashboard();
        showToast("تصویر با موفقیت آپلود و در سایت اعمال شد.");
      }
    } finally {
      setUploadingKey(null);
    }
  };

  const handleMediaUrlSave = async (slotKey: MediaSlotKey) => {
    const url = (urlInputs[slotKey] || "").trim();
    if (!url) return;
    const res = await fetch("/api/admin/media", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slotKey, url }),
    });
    if (res.ok) {
      setUrlInputs((prev) => ({ ...prev, [slotKey]: "" }));
      await loadDashboard();
      showToast("آدرس تصویر جدید ذخیره شد.");
    }
  };

  const handleMediaReset = async (slotKey: MediaSlotKey) => {
    const res = await fetch("/api/admin/media", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slotKey, reset: true }),
    });
    if (res.ok) {
      await loadDashboard();
      showToast("تصویر به حالت پیش‌فرض بازگردانده شد.");
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        managementMessage: {
          title: mgmtTitle,
          greeting: mgmtGreeting,
          body: mgmtBody,
          isNew: mgmtIsNew,
        },
        consultation: {
          priceToman: Number(priceToman),
          durationMinutes: Number(durationMinutes),
          bankCardNumber,
          zarinpalMerchantId,
        },
        support: {
          phone: supportPhone,
          workingHours: supportHours,
        },
      }),
    });
    if (res.ok) {
      await loadDashboard();
      showToast("تنظیمات سایت و پیام مدیریت ذخیره شد.");
    }
  };

  const handleSendNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!notifTitle.trim() || !notifBody.trim()) return;
    const res = await fetch("/api/admin/notifications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: notifTitle, body: notifBody }),
    });
    if (res.ok) {
      setNotifTitle("");
      setNotifBody("");
      await loadDashboard();
      showToast("اعلان جدید برای همه کاربران ارسال شد.");
    }
  };

  const handleDeleteNotification = async (id: string) => {
    const res = await fetch(`/api/admin/notifications?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await loadDashboard();
      showToast("اعلان حذف شد.");
    }
  };

  const handleAddConsultant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newConName.trim()) return;
    const res = await fetch("/api/admin/consultants", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newConName,
        title: newConTitle || "مشاور تخصصی نظام وظیفه",
        rating: Number(newConRating) || 5.0,
      }),
    });
    if (res.ok) {
      setNewConName("");
      setNewConTitle("");
      await loadDashboard();
      showToast("مشاور جدید اضافه شد.");
    }
  };

  const handleToggleConsultantOnline = async (c: Consultant) => {
    await fetch("/api/admin/consultants", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: c.id, isOnline: !c.isOnline }),
    });
    await loadDashboard();
  };

  const handleDeleteConsultant = async (id: string) => {
    const res = await fetch(`/api/admin/consultants?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    const json = await res.json();
    if (!res.ok) {
      showToast(json.error || "حذف امکان‌پذیر نیست");
    } else {
      await loadDashboard();
      showToast("مشاور حذف شد.");
    }
  };

  const handleAdminReply = async (e: React.FormEvent, thread: AdminThread) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    const res = await fetch("/api/admin/chat/reply", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: thread.userId,
        consultantId: thread.consultantId,
        text: replyText,
      }),
    });
    if (res.ok) {
      setReplyText("");
      await loadDashboard();
      showToast("پاسخ شما در چت کاربر ثبت شد.");
    }
  };

  const handleAdjustWallet = async (userId: string, newBalance: number) => {
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, walletBalance: newBalance }),
    });
    if (res.ok) {
      await loadDashboard();
      showToast("موجودی کیف پول کاربر بروزرسانی شد.");
    }
  };

  // Loading state
  if (authenticated === null) {
    return (
      <MobileShell theme="dark">
        <div className="flex-1 flex items-center justify-center">
          <div className="w-10 h-10 rounded-full border-2 border-amber-400 border-t-transparent animate-spin" />
        </div>
      </MobileShell>
    );
  }

  // Admin Login Screen
  if (!authenticated) {
    return (
      <MobileShell theme="dark">
        <div className="flex-1 flex flex-col justify-center px-5 py-8">
          <div className="neon-blue-card rounded-[28px] p-6">
            <div className="flex flex-col items-center text-center mb-6">
              <div className="w-14 h-14 rounded-2xl bg-amber-400/20 border border-amber-400/50 flex items-center justify-center mb-3 shadow-glow-gold-sm">
                <ShieldCheck className="w-8 h-8 text-amber-400" />
              </div>
              <h1 className="text-xl font-black text-white">پنل مدیریت سربازمن</h1>
              <p className="text-xs text-blue-200 mt-1">
                مدیریت بنرها و تصاویر، مشاوران، چت زنده، تعرفه‌ها و کاربران
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-blue-100 mb-1">نام کاربری</label>
                <input
                  type="text"
                  dir="ltr"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full rounded-xl bg-[#0a1d56] border border-blue-400/40 px-3.5 py-2.5 text-sm text-white text-center font-bold focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-blue-100 mb-1">رمز عبور</label>
                <input
                  type="password"
                  dir="ltr"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl bg-[#0a1d56] border border-blue-400/40 px-3.5 py-2.5 text-sm text-white text-center font-bold focus:outline-none focus:border-amber-400"
                />
              </div>

              {loginError && (
                <div className="bg-red-500/20 border border-red-400/40 text-red-200 text-xs font-bold p-2.5 rounded-xl text-center">
                  {loginError}
                </div>
              )}

              <button
                type="submit"
                disabled={loggingIn}
                className="w-full py-3 rounded-xl bg-gradient-to-l from-amber-500 to-amber-400 text-navy-950 font-black text-sm shadow-glow-gold-sm active:scale-[0.98] transition"
              >
                {loggingIn ? "در حال بررسی..." : "ورود به پنل ادمین"}
              </button>
            </form>

            <div className="mt-4 bg-white/5 border border-blue-400/20 rounded-xl p-3 text-[11px] text-blue-200 text-center">
              اطلاعات ورود پیش‌فرض: <strong className="text-amber-300">admin</strong> /{" "}
              <strong className="text-amber-300">admin123</strong>
            </div>

            <Link
              href="/"
              className="mt-4 flex items-center justify-center gap-1.5 text-xs text-blue-200 hover:text-white"
            >
              <Home className="w-4 h-4" />
              بازگشت به صفحه اصلی سایت
            </Link>
          </div>
        </div>
      </MobileShell>
    );
  }

  if (!data) return null;

  const tabs: { key: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { key: "media", label: "تصاویر و بنرها", icon: ImageIcon },
    { key: "dashboard", label: "داشبورد", icon: LayoutDashboard },
    { key: "settings", label: "تنظیمات و اعلان", icon: Settings },
    { key: "consultants", label: "مشاوران", icon: UserCheck },
    { key: "chat", label: "چت زنده", icon: MessageSquare },
    { key: "users", label: "کاربران و مالی", icon: Users },
  ];

  const activeThread =
    data.threads.find((t) => t.key === selectedThreadKey) || data.threads[0] || null;

  return (
    <MobileShell theme="light" className="bg-[#f1f5fb]">
      {toast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-[390px] bg-emerald-600 text-white text-xs font-bold px-4 py-3 rounded-2xl shadow-xl text-center">
          {toast}
        </div>
      )}

      {/* Admin Top Header */}
      <header className="bg-gradient-to-l from-[#0a216b] to-[#1338a8] text-white px-4 py-3.5 flex items-center justify-between sticky top-0 z-30 shadow">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-amber-400" />
          <div>
            <h1 className="text-sm font-black">پنل مدیریت سربازمن</h1>
            <p className="text-[10px] text-blue-200">کنترل کامل محتوا، بنرها و مشاوره‌ها</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <Link
            href="/"
            className="px-2.5 py-1.5 rounded-xl bg-white/15 text-[11px] font-bold flex items-center gap-1"
          >
            <Home className="w-3.5 h-3.5" />
            مشاهده سایت
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            aria-label="خروج"
            className="w-8 h-8 rounded-xl bg-red-500/25 text-red-100 flex items-center justify-center"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Horizontal Scrollable Tabs */}
      <div className="bg-white border-b border-slate-200 px-3 py-2 flex items-center gap-1.5 overflow-x-auto sticky top-[60px] z-20">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`shrink-0 px-3 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition ${
                isActive
                  ? "bg-blue-600 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Body */}
      <div className="flex-1 p-3.5 pb-10 space-y-4">
        {/* TAB 1: MEDIA & BANNERS MANAGER (WITH EXACT DIMENSIONS) */}
        {activeTab === "media" && (
          <div className="space-y-3.5">
            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-3.5 text-xs text-blue-900 leading-relaxed">
              <div className="font-extrabold flex items-center gap-1.5 mb-1">
                <Ruler className="w-4 h-4 text-blue-600" />
                مدیریت تمام بنرها، لوگوها و تصاویر سایت
              </div>
              در این بخش می‌توانید تمامی بخش‌های تصویری که نیاز به بنر یا لوگو دارند را آپلود و
              جایگزین کنید. <strong>ابعاد دقیق پیشنهادی هر تصویر</strong> زیر هر جایگاه درج شده است.
            </div>

            {data.mediaSlots.map((slot) => {
              const currentUrl = data.settings.media[slot.key];
              const isUploading = uploadingKey === slot.key;
              return (
                <div
                  key={slot.key}
                  className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                        {slot.pageLabel}
                      </span>
                      <h3 className="text-sm font-black text-slate-900 mt-1">{slot.title}</h3>
                      <p className="text-[11px] text-slate-500 mt-0.5">{slot.description}</p>
                    </div>
                  </div>

                  {/* Exact Recommended Dimensions Box */}
                  <div className="bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 grid grid-cols-3 gap-2 text-center">
                    <div>
                      <div className="text-[9.5px] text-amber-800 font-bold">ابعاد پیشنهادی</div>
                      <div className="text-[11px] font-black text-amber-950 mt-0.5" dir="ltr">
                        {slot.recommendedSize}
                      </div>
                    </div>
                    <div className="border-x border-amber-200">
                      <div className="text-[9.5px] text-amber-800 font-bold">نسبت تصویر</div>
                      <div className="text-[11px] font-black text-amber-950 mt-0.5">
                        {slot.aspectRatio}
                      </div>
                    </div>
                    <div>
                      <div className="text-[9.5px] text-amber-800 font-bold">فرمت مناسب</div>
                      <div className="text-[10.5px] font-extrabold text-amber-950 mt-0.5">
                        {slot.formatHint}
                      </div>
                    </div>
                  </div>

                  {/* Live Preview */}
                  <div className="relative rounded-xl overflow-hidden bg-slate-900 border border-slate-200 flex items-center justify-center min-h-[120px] max-h-[190px]">
                    <img
                      src={currentUrl}
                      alt={slot.title}
                      className="max-h-[180px] w-auto object-contain"
                    />
                  </div>

                  {/* Upload & Reset Actions */}
                  <div className="flex items-center gap-2">
                    <label className="flex-1 cursor-pointer py-2.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs flex items-center justify-center gap-1.5 transition">
                      <Upload className="w-4 h-4" />
                      <span>{isUploading ? "در حال آپلود..." : "آپلود تصویر جدید"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={isUploading}
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleMediaFileUpload(f, { slotKey: slot.key });
                          e.target.value = "";
                        }}
                        className="hidden"
                      />
                    </label>

                    <button
                      type="button"
                      onClick={() => handleMediaReset(slot.key)}
                      className="py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      پیش‌فرض
                    </button>
                  </div>

                  {/* Direct URL Option */}
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      dir="ltr"
                      value={urlInputs[slot.key] || ""}
                      onChange={(e) =>
                        setUrlInputs((prev) => ({ ...prev, [slot.key]: e.target.value }))
                      }
                      placeholder="یا لینک مستقیم تصویر را وارد کنید (https://...)"
                      className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-[11px] text-slate-800"
                    />
                    <button
                      type="button"
                      onClick={() => handleMediaUrlSave(slot.key)}
                      className="px-3 py-2 rounded-xl bg-slate-800 text-white text-[11px] font-bold"
                    >
                      ثبت لینک
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 2: DASHBOARD STATS */}
        {activeTab === "dashboard" && (
          <div className="space-y-3.5">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="bg-white rounded-2xl p-4 border border-slate-200">
                <div className="text-[11px] text-slate-500 font-bold">درآمد کل مشاوره‌ها</div>
                <div className="text-lg font-black text-emerald-600 mt-1">
                  {formatToman(data.stats.totalRevenue)}
                </div>
              </div>
              <div className="bg-white rounded-2xl p-4 border border-slate-200">
                <div className="text-[11px] text-slate-500 font-bold">جلسات مشاوره فعال</div>
                <div className="text-lg font-black text-blue-600 mt-1">
                  {toPersianDigits(data.stats.activeSessionsCount)} جلسه
                </div>
              </div>
              <div className="bg-white rounded-2xl p-4 border border-slate-200">
                <div className="text-[11px] text-slate-500 font-bold">تعداد کاربران</div>
                <div className="text-lg font-black text-slate-900 mt-1">
                  {toPersianDigits(data.stats.totalUsers)} کاربر
                </div>
              </div>
              <div className="bg-white rounded-2xl p-4 border border-slate-200">
                <div className="text-[11px] text-slate-500 font-bold">کل پیام‌های چت</div>
                <div className="text-lg font-black text-amber-600 mt-1">
                  {toPersianDigits(data.stats.totalMessages)} پیام
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200">
              <h3 className="text-sm font-black text-slate-900 mb-2.5">آخرین تراکنش‌ها</h3>
              {data.payments.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-4">تراکنشی ثبت نشده است.</p>
              ) : (
                <div className="space-y-2">
                  {data.payments.slice(0, 6).map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between bg-slate-50 rounded-xl p-2.5 text-xs"
                    >
                      <div>
                        <div className="font-bold text-slate-800">{p.description}</div>
                        <div className="text-[10px] text-slate-500">کد: {p.trackingCode}</div>
                      </div>
                      <div className="font-black text-emerald-600">
                        {formatToman(p.amountToman)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: SETTINGS, MANAGEMENT MESSAGE & NOTIFICATIONS */}
        {activeTab === "settings" && (
          <div className="space-y-4">
            <form
              onSubmit={handleSaveSettings}
              className="bg-white rounded-2xl p-4 border border-slate-200 space-y-3"
            >
              <h3 className="text-sm font-black text-slate-900 border-b border-slate-100 pb-2">
                پیام امروز مدیریت (صفحه خانه)
              </h3>
              <input
                type="text"
                value={mgmtTitle}
                onChange={(e) => setMgmtTitle(e.target.value)}
                placeholder="عنوان کارت مدیریت"
                className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-900"
              />
              <input
                type="text"
                value={mgmtGreeting}
                onChange={(e) => setMgmtGreeting(e.target.value)}
                placeholder="خط اول پیام"
                className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-900"
              />
              <textarea
                rows={2}
                value={mgmtBody}
                onChange={(e) => setMgmtBody(e.target.value)}
                placeholder="متن پیام مدیریت"
                className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-900"
              />
              <label className="flex items-center gap-2 text-xs font-bold text-slate-700">
                <input
                  type="checkbox"
                  checked={mgmtIsNew}
                  onChange={(e) => setMgmtIsNew(e.target.checked)}
                />
                نمایش برچسب قرمز «جدید» روی پیام مدیریت
              </label>

              <h3 className="text-sm font-black text-slate-900 border-b border-slate-100 pb-2 pt-2">
                تعرفه مشاوره و تنظیمات پرداخت
              </h3>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">هزینه (تومان)</label>
                  <input
                    type="number"
                    value={priceToman}
                    onChange={(e) => setPriceToman(Number(e.target.value))}
                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-900 font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">مدت جلسه (دقیقه)</label>
                  <input
                    type="number"
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(Number(e.target.value))}
                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-900 font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-slate-500 mb-1">شماره کارت بانکی</label>
                <input
                  type="text"
                  dir="ltr"
                  value={bankCardNumber}
                  onChange={(e) => setBankCardNumber(e.target.value)}
                  className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-900 text-center"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-500 mb-1">
                  مرچنت کد زرین‌پال (Merchant ID)
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={zarinpalMerchantId}
                  onChange={(e) => setZarinpalMerchantId(e.target.value)}
                  className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-900 text-center"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">تلفن پشتیبانی</label>
                  <input
                    type="text"
                    dir="ltr"
                    value={supportPhone}
                    onChange={(e) => setSupportPhone(e.target.value)}
                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-900 text-center"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">ساعات پاسخگویی</label>
                  <input
                    type="text"
                    value={supportHours}
                    onChange={(e) => setSupportHours(e.target.value)}
                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-900"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-blue-600 text-white font-extrabold text-xs"
              >
                ذخیره تمام تنظیمات
              </button>
            </form>

            {/* Send Notification */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-3">
              <div className="flex items-center gap-1.5 text-sm font-black text-slate-900">
                <Bell className="w-4 h-4 text-amber-500" />
                ارسال اعلان جدید به کاربران
              </div>
              <form onSubmit={handleSendNotification} className="space-y-2.5">
                <input
                  type="text"
                  value={notifTitle}
                  onChange={(e) => setNotifTitle(e.target.value)}
                  placeholder="عنوان اعلان"
                  className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-900"
                />
                <textarea
                  rows={2}
                  value={notifBody}
                  onChange={(e) => setNotifBody(e.target.value)}
                  placeholder="متن اعلان..."
                  className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-900"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-amber-500 text-white font-extrabold text-xs"
                >
                  ارسال اعلان
                </button>
              </form>

              <div className="space-y-2 pt-2 border-t border-slate-100">
                {data.notifications.map((n) => (
                  <div
                    key={n.id}
                    className="flex items-start justify-between gap-2 bg-slate-50 p-2.5 rounded-xl text-xs"
                  >
                    <div>
                      <div className="font-bold text-slate-800">{n.title}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">{n.body}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteNotification(n.id)}
                      className="text-red-500 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: CONSULTANTS MANAGER */}
        {activeTab === "consultants" && (
          <div className="space-y-3.5">
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 text-xs text-amber-950">
              <strong>ابعاد پیشنهادی تصویر پروفایل مشاوران:</strong>{" "}
              <span dir="ltr" className="font-black">
                {data.consultantAvatarSpec.recommendedSize}
              </span>{" "}
              — {data.consultantAvatarSpec.aspectRatio} ({data.consultantAvatarSpec.formatHint})
            </div>

            {data.consultants.map((c) => (
              <div
                key={c.id}
                className="bg-white rounded-2xl p-4 border border-slate-200 space-y-3"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={c.avatarUrl}
                    alt={c.name}
                    className="w-16 h-16 rounded-2xl object-cover border border-slate-200"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="font-black text-sm text-slate-900">{c.name}</div>
                    <div className="text-[11px] text-slate-500 truncate">{c.title}</div>
                    <div className="text-[11px] font-bold text-amber-600 mt-0.5">
                      امتیاز: {toPersianDigits(c.rating.toFixed(1))} ★
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <label className="flex-1 cursor-pointer py-2 px-3 rounded-xl bg-blue-600 text-white text-xs font-bold flex items-center justify-center gap-1.5">
                    <Upload className="w-3.5 h-3.5" />
                    تغییر عکس ({data.consultantAvatarSpec.recommendedSize})
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleMediaFileUpload(f, { consultantId: c.id });
                        e.target.value = "";
                      }}
                      className="hidden"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => handleToggleConsultantOnline(c)}
                    className={`px-3 py-2 rounded-xl text-xs font-bold ${
                      c.isOnline
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {c.isOnline ? "آنلاین" : "آفلاین"}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteConsultant(c.id)}
                    className="p-2 rounded-xl bg-red-50 text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}

            {/* Add Consultant Form */}
            <form
              onSubmit={handleAddConsultant}
              className="bg-white rounded-2xl p-4 border border-slate-200 space-y-2.5"
            >
              <div className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                <Plus className="w-4 h-4 text-blue-600" />
                افزودن مشاور جدید
              </div>
              <input
                type="text"
                value={newConName}
                onChange={(e) => setNewConName(e.target.value)}
                placeholder="نام مشاور (مثلاً: مشاور سوم)"
                className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-900"
              />
              <input
                type="text"
                value={newConTitle}
                onChange={(e) => setNewConTitle(e.target.value)}
                placeholder="عنوان تخصصی"
                className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-900"
              />
              <input
                type="number"
                step="0.1"
                min="1"
                max="5"
                value={newConRating}
                onChange={(e) => setNewConRating(e.target.value)}
                placeholder="امتیاز (مثلاً 5.0)"
                className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-900"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-blue-600 text-white font-extrabold text-xs"
              >
                ثبت مشاور جدید
              </button>
            </form>
          </div>
        )}

        {/* TAB 5: LIVE CHAT INBOX */}
        {activeTab === "chat" && (
          <div className="space-y-3">
            {data.threads.length === 0 ? (
              <div className="bg-white rounded-2xl p-6 text-center text-xs text-slate-500">
                هنوز گفت‌وگویی ثبت نشده است.
              </div>
            ) : (
              <>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {data.threads.map((t) => (
                    <button
                      key={t.key}
                      type="button"
                      onClick={() => setSelectedThreadKey(t.key)}
                      className={`shrink-0 px-3 py-2 rounded-xl text-xs font-bold border ${
                        activeThread?.key === t.key
                          ? "bg-blue-600 text-white border-blue-600"
                          : "bg-white text-slate-700 border-slate-200"
                      }`}
                    >
                      {t.userName} ({t.consultantName})
                      {t.hasActiveSession && " ●"}
                    </button>
                  ))}
                </div>

                {activeThread && (
                  <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <div>
                        <div className="text-xs font-black text-slate-900">
                          {activeThread.userName} — {toPersianDigits(activeThread.userPhone)}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          مشاور: {activeThread.consultantName}
                        </div>
                      </div>
                      {activeThread.hasActiveSession ? (
                        <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> جلسه فعال
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
                          پیش‌نمایش
                        </span>
                      )}
                    </div>

                    <div className="space-y-2 max-h-[300px] overflow-y-auto p-1">
                      {activeThread.messages.map((m) => (
                        <div
                          key={m.id}
                          className={`rounded-xl p-2.5 text-xs ${
                            m.sender === "user"
                              ? "bg-blue-50 text-slate-900 mr-6"
                              : "bg-emerald-50 text-emerald-950 ml-6"
                          }`}
                        >
                          <div className="text-[10px] font-bold opacity-70 mb-0.5">
                            {m.sender === "user" ? "کاربر" : "پاسخ مشاور"} •{" "}
                            {toPersianDigits(m.timeLabel)}
                          </div>
                          <div>{m.text}</div>
                        </div>
                      ))}
                    </div>

                    <form
                      onSubmit={(e) => handleAdminReply(e, activeThread)}
                      className="flex items-center gap-2 pt-2 border-t border-slate-100"
                    >
                      <input
                        type="text"
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder="پاسخ مشاور را بنویسید..."
                        className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900"
                      />
                      <button
                        type="submit"
                        className="px-3.5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold flex items-center gap-1"
                      >
                        <Send className="w-3.5 h-3.5" />
                        ارسال
                      </button>
                    </form>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* TAB 6: USERS & WALLET MANAGEMENT */}
        {activeTab === "users" && (
          <div className="space-y-3">
            {data.users.map((u) => (
              <div
                key={u.id}
                className="bg-white rounded-2xl p-4 border border-slate-200 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-black text-slate-900">{u.name}</div>
                    <div className="text-xs text-slate-500" dir="ltr">
                      {toPersianDigits(u.phone)}
                    </div>
                  </div>
                  <div className="text-left">
                    <div className="text-[10px] text-slate-500">موجودی کیف پول</div>
                    <div className="text-xs font-black text-emerald-600">
                      {formatToman(u.walletBalance)}
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-600 bg-slate-50 rounded-xl px-3 py-2">
                  <span>اعزام: {toPersianDigits(u.dispatchDateJalali)}</span>
                  <span>مدت خدمت: {toPersianDigits(u.serviceDurationMonths)} ماه</span>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleAdjustWallet(u.id, u.walletBalance + 70000)}
                    className="flex-1 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold"
                  >
                    + ۷۰,۰۰۰ تومان شارژ
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAdjustWallet(u.id, 0)}
                    className="px-3 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold"
                  >
                    صفر کردن
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </MobileShell>
  );
}
