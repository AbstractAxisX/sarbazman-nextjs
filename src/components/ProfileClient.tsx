"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  User as UserIcon,
  Wallet,
  Calendar,
  Clock,
  ShieldCheck,
  Receipt,
  LogIn,
  Plus,
  CheckCircle2,
  X,
  MessageSquare,
} from "lucide-react";
import MobileShell from "./MobileShell";
import BottomNav from "./BottomNav";
import { MilitaryBranch, PaymentRecord, SiteSettings, User } from "@/types";
import { formatJalaliDisplay, formatToman, toPersianDigits } from "@/lib/jalali";

export default function ProfileClient() {
  const [user, setUser] = useState<User | null>(null);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [branches, setBranches] = useState<MilitaryBranch[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [remainingDays, setRemainingDays] = useState(0);

  const [name, setName] = useState("");
  const [dispatchDate, setDispatchDate] = useState("");
  const [duration, setDuration] = useState(24);
  const [branchSlug, setBranchSlug] = useState<User["selectedBranchSlug"]>("artesh");
  const [saving, setSaving] = useState(false);

  const [showTopUp, setShowTopUp] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [loginPhone, setLoginPhone] = useState("");
  const [loginName, setLoginName] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const loadData = useCallback(async () => {
    const res = await fetch("/api/bootstrap", { cache: "no-store" });
    if (res.ok) {
      const d = await res.json();
      setUser(d.user);
      setSettings(d.settings);
      setBranches(d.branches || []);
      setPayments(d.payments || []);
      setRemainingDays(d.remainingDays || 0);
      setName(d.user.name);
      setDispatchDate(d.user.dispatchDateJalali);
      setDuration(d.user.serviceDurationMonths);
      setBranchSlug(d.user.selectedBranchSlug);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          dispatchDateJalali: dispatchDate,
          serviceDurationMonths: Number(duration),
          selectedBranchSlug: branchSlug,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || "خطا در ذخیره اطلاعات");
      } else {
        await loadData();
        showToast("پروفایل شما با موفقیت ذخیره شد.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleTopUp = async (amount: number) => {
    const res = await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topUpAmount: amount }),
    });
    if (res.ok) {
      await loadData();
      setShowTopUp(false);
      showToast(`کیف پول به مبلغ ${formatToman(amount)} شارژ شد.`);
    }
  };

  const handleSwitchAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: loginPhone, name: loginName }),
    });
    const json = await res.json();
    if (!res.ok) {
      showToast(json.error || "شماره موبایل معتبر نیست");
    } else {
      setShowLogin(false);
      setLoginPhone("");
      setLoginName("");
      await loadData();
      showToast("ورود به حساب کاربری با موفقیت انجام شد.");
    }
  };

  if (!user || !settings) {
    return (
      <MobileShell theme="dark">
        <div className="flex-1 flex items-center justify-center">
          <div className="w-10 h-10 rounded-full border-2 border-amber-400 border-t-transparent animate-spin" />
        </div>
      </MobileShell>
    );
  }

  return (
    <MobileShell theme="dark">
      {toast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-[390px] bg-emerald-600 text-white text-xs font-bold px-4 py-3 rounded-2xl shadow-xl text-center">
          {toast}
        </div>
      )}

      {/* Header */}
      <header className="px-4 pt-4 pb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <UserIcon className="w-5 h-5 text-amber-400" />
          <h1 className="text-[18px] font-extrabold text-white">پروفایل من</h1>
        </div>
        <button
          type="button"
          onClick={() => setShowLogin(true)}
          className="text-xs font-bold bg-white/10 border border-blue-400/40 px-3 py-1.5 rounded-xl flex items-center gap-1.5 text-blue-100 active:scale-95 transition"
        >
          <LogIn className="w-3.5 h-3.5 text-amber-300" />
          تغییر حساب
        </button>
      </header>

      <div className="flex-1 px-3.5 pb-28 space-y-3.5">
        {/* User Summary Card */}
        <section className="neon-blue-card rounded-[24px] p-4 flex items-center gap-3.5">
          <img
            src={user.avatarUrl || settings.media.userDefaultAvatar}
            alt={user.name}
            className="w-16 h-16 rounded-2xl object-cover border-2 border-amber-400 shadow-glow-gold-sm shrink-0"
          />
          <div className="flex-1 min-w-0">
            <div className="text-base font-extrabold text-white truncate">{user.name}</div>
            <div className="text-xs text-blue-200 mt-0.5" dir="ltr">
              {toPersianDigits(user.phone)}
            </div>
            <div className="inline-flex items-center gap-1.5 mt-2 bg-amber-400/15 border border-amber-400/40 px-2.5 py-0.5 rounded-full text-[11px] font-bold text-amber-300">
              <span>{toPersianDigits(remainingDays)} روز تا اعزام</span>
              <span>•</span>
              <span dir="ltr">{formatJalaliDisplay(user.dispatchDateJalali)}</span>
            </div>
          </div>
        </section>

        {/* Wallet Card */}
        <section className="neon-gold-card rounded-[24px] p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-400/20 border border-amber-400/50 flex items-center justify-center">
              <Wallet className="w-6 h-6 text-amber-300" />
            </div>
            <div>
              <div className="text-xs text-amber-100/85">موجودی کیف پول</div>
              <div className="text-lg font-black text-amber-300 mt-0.5">
                {formatToman(user.walletBalance)}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowTopUp(true)}
            className="px-3.5 py-2.5 rounded-xl bg-amber-400 text-navy-950 font-extrabold text-xs flex items-center gap-1 shadow-glow-gold-sm active:scale-95 transition"
          >
            <Plus className="w-4 h-4" />
            شارژ کیف پول
          </button>
        </section>

        {/* Editable Service Form */}
        <form onSubmit={handleSaveProfile} className="neon-blue-card rounded-[24px] p-4 space-y-3">
          <h2 className="text-sm font-extrabold text-amber-300 mb-1">مشخصات خدمت سربازی</h2>

          <div>
            <label className="block text-[11px] text-blue-200 mb-1">نام و نام خانوادگی</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl bg-[#0a1d56] border border-blue-400/40 px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="flex items-center gap-1 text-[11px] text-blue-200 mb-1">
                <Calendar className="w-3.5 h-3.5 text-sky-400" />
                تاریخ اعزام (شمسی)
              </label>
              <input
                type="text"
                dir="ltr"
                value={dispatchDate}
                onChange={(e) => setDispatchDate(e.target.value)}
                className="w-full rounded-xl bg-[#0a1d56] border border-blue-400/40 px-3 py-2 text-xs text-white text-center font-bold focus:outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="flex items-center gap-1 text-[11px] text-blue-200 mb-1">
                <Clock className="w-3.5 h-3.5 text-sky-400" />
                مدت خدمت (ماه)
              </label>
              <input
                type="number"
                min={1}
                max={36}
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                className="w-full rounded-xl bg-[#0a1d56] border border-blue-400/40 px-3 py-2 text-xs text-white text-center font-bold focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] text-blue-200 mb-1">ارگان نظامی منتخب</label>
            <select
              value={branchSlug}
              onChange={(e) => setBranchSlug(e.target.value as User["selectedBranchSlug"])}
              className="w-full rounded-xl bg-[#0a1d56] border border-blue-400/40 px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
            >
              {branches.map((b) => (
                <option key={b.id} value={b.slug} className="bg-[#07153d]">
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs transition disabled:opacity-60"
          >
            {saving ? "در حال ذخیره..." : "ذخیره تغییرات پروفایل"}
          </button>
        </form>

        {/* Quick Links: Consultation & Admin Panel */}
        <div className="grid grid-cols-2 gap-2.5">
          <Link
            href="/consultation"
            className="neon-blue-card rounded-2xl p-3.5 flex items-center justify-center gap-2 text-xs font-extrabold text-white active:scale-95 transition"
          >
            <MessageSquare className="w-4 h-4 text-sky-400" />
            مشاوره‌های من
          </Link>
          <Link
            href="/admin"
            className="neon-blue-card rounded-2xl p-3.5 flex items-center justify-center gap-2 text-xs font-extrabold text-amber-300 border-amber-400/50 active:scale-95 transition"
          >
            <ShieldCheck className="w-4 h-4 text-amber-400" />
            پنل مدیریت (ادمین)
          </Link>
        </div>

        {/* Recent Payments */}
        <section className="neon-blue-card rounded-[24px] p-4">
          <div className="flex items-center gap-2 mb-3">
            <Receipt className="w-4 h-4 text-amber-400" />
            <h2 className="text-sm font-extrabold text-white">تاریخچه تراکنش‌ها</h2>
          </div>

          {payments.length === 0 ? (
            <p className="text-xs text-blue-200/75 text-center py-4">
              هنوز تراکنشی ثبت نشده است.
            </p>
          ) : (
            <div className="space-y-2">
              {payments.slice(0, 6).map((p) => (
                <div
                  key={p.id}
                  className="bg-[#0a1d56]/80 border border-blue-400/25 rounded-xl p-3 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="text-xs font-bold text-white">{p.description}</div>
                    <div className="text-[10px] text-blue-200/80 mt-0.5">
                      کد پیگیری: {p.trackingCode}
                    </div>
                  </div>
                  <div className="text-left shrink-0">
                    <div className="text-xs font-extrabold text-emerald-400">
                      {formatToman(p.amountToman)}
                    </div>
                    <div className="text-[10px] text-emerald-300 flex items-center justify-end gap-0.5">
                      <CheckCircle2 className="w-3 h-3" /> موفق
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Bottom Navigation — 3 buttons ONLY */}
      <BottomNav active="profile" />

      {/* Top Up Modal */}
      {showTopUp && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end justify-center">
          <div className="w-full max-w-[430px] bg-[#07153d] border-t border-amber-400/45 rounded-t-[28px] p-5">
            <div className="flex items-center justify-between pb-3 border-b border-blue-500/25">
              <h3 className="text-base font-extrabold text-amber-300">شارژ سریع کیف پول</h3>
              <button
                type="button"
                onClick={() => setShowTopUp(false)}
                className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2.5 mt-4">
              {[70000, 150000, 300000].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => handleTopUp(amt)}
                  className="py-3.5 rounded-2xl bg-[#0d225c] border border-amber-400/40 text-xs font-extrabold text-white hover:border-amber-400 active:scale-95 transition"
                >
                  {formatToman(amt)}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Login / Switch Account Modal */}
      {showLogin && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end justify-center">
          <div className="w-full max-w-[430px] bg-[#07153d] border-t border-blue-400/45 rounded-t-[28px] p-5">
            <div className="flex items-center justify-between pb-3 border-b border-blue-500/25">
              <h3 className="text-base font-extrabold text-white">ورود یا ساخت حساب جدید</h3>
              <button
                type="button"
                onClick={() => setShowLogin(false)}
                className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSwitchAccount} className="mt-4 space-y-3">
              <input
                type="text"
                value={loginName}
                onChange={(e) => setLoginName(e.target.value)}
                placeholder="نام و نام خانوادگی (اختیاری)"
                className="w-full rounded-xl bg-[#0d225c] border border-blue-400/40 px-3.5 py-2.5 text-xs text-white"
              />
              <input
                type="tel"
                dir="ltr"
                required
                value={loginPhone}
                onChange={(e) => setLoginPhone(e.target.value)}
                placeholder="09123456789"
                className="w-full rounded-xl bg-[#0d225c] border border-blue-400/40 px-3.5 py-2.5 text-xs text-white text-center font-bold"
              />
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-amber-400 text-navy-950 font-extrabold text-xs"
              >
                ورود به حساب
              </button>
            </form>
          </div>
        </div>
      )}
    </MobileShell>
  );
}
