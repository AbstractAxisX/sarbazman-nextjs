"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ChevronRight,
  ChevronLeft,
  Headphones,
  ShieldCheck,
  Zap,
  MessageSquareMore,
  Phone,
  Clock,
  X,
  CheckCircle2,
} from "lucide-react";
import MobileShell from "./MobileShell";
import BottomNav from "./BottomNav";
import { SiteSettings } from "@/types";

export default function SupportClient() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [modalType, setModalType] = useState<"contact" | "guarantee" | "faq" | null>(null);

  useEffect(() => {
    fetch("/api/bootstrap", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setSettings(d.settings))
      .catch(() => {});
  }, []);

  if (!settings) {
    return (
      <MobileShell theme="dark">
        <div className="flex-1 flex items-center justify-center">
          <div className="w-10 h-10 rounded-full border-2 border-blue-400 border-t-transparent animate-spin" />
        </div>
      </MobileShell>
    );
  }

  return (
    <MobileShell theme="dark">
      {/* Top Bar matching Screen 2 */}
      <header className="relative z-20 px-4 pt-4 pb-2 flex items-center justify-between">
        <Link
          href="/"
          aria-label="بازگشت به خانه"
          className="w-10 h-10 rounded-2xl flex items-center justify-center text-white hover:bg-white/10 active:scale-95 transition"
        >
          <ChevronRight className="w-6 h-6" />
        </Link>

        <h1 className="text-[19px] font-extrabold text-white tracking-tight">
          پشتیبانی آنلاین
        </h1>

        <button
          type="button"
          onClick={() => setModalType("contact")}
          aria-label="اطلاعات تماس پشتیبانی"
          className="w-10 h-10 rounded-2xl flex items-center justify-center text-white hover:bg-white/10 active:scale-95 transition"
        >
          <Headphones className="w-6 h-6" />
        </button>
      </header>

      {/* Main Content */}
      <div className="flex-1 pb-28 px-3.5">
        {/* Hero Headset Banner (Admin-Configurable) */}
        <section className="relative w-full h-[220px] rounded-3xl overflow-hidden my-1">
          <img
            src={settings.media.supportHeroBanner}
            alt="پشتیبانی آنلاین سربازمن"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#061136]/40 via-transparent to-[#040b24]" />
        </section>

        {/* Main Glowing Blue Info Card */}
        <section className="neon-blue-card rounded-[24px] p-4 mt-1 relative">
          <div className="flex items-start gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center shrink-0 mt-0.5 shadow-[0_0_16px_rgba(245,158,11,0.3)]">
              <Headphones className="w-6 h-6 text-amber-400" />
            </div>
            <div className="flex-1">
              <h2 className="text-[16px] font-extrabold text-amber-300 leading-snug">
                {settings.support.heroTitle}
              </h2>
              <p className="text-[12.5px] text-blue-100/90 mt-2 leading-relaxed">
                {settings.support.heroDescription}
              </p>
            </div>
          </div>
        </section>

        {/* 3 Feature Cards Row */}
        <section className="grid grid-cols-3 gap-2.5 mt-3.5">
          {/* مشاوره تخصصی -> jumps directly to Consultation Chat */}
          <Link
            href="/consultation"
            className="neon-blue-card rounded-2xl py-3.5 px-2 flex flex-col items-center justify-center text-center gap-2 active:scale-95 transition"
          >
            <div className="w-11 h-11 rounded-2xl bg-sky-500/20 border border-sky-400/40 flex items-center justify-center">
              <Headphones className="w-6 h-6 text-sky-300" />
            </div>
            <span className="text-[11.5px] font-bold text-white">مشاوره تخصصی</span>
          </Link>

          {/* پشتیبانی مطمئن */}
          <button
            type="button"
            onClick={() => setModalType("guarantee")}
            className="neon-blue-card rounded-2xl py-3.5 px-2 flex flex-col items-center justify-center text-center gap-2 active:scale-95 transition"
          >
            <div className="w-11 h-11 rounded-2xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6 text-amber-400" />
            </div>
            <span className="text-[11.5px] font-bold text-white">پشتیبانی مطمئن</span>
          </button>

          {/* پاسخ سریع */}
          <button
            type="button"
            onClick={() => setModalType("faq")}
            className="neon-blue-card rounded-2xl py-3.5 px-2 flex flex-col items-center justify-center text-center gap-2 active:scale-95 transition"
          >
            <div className="w-11 h-11 rounded-2xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center">
              <Zap className="w-6 h-6 text-amber-400" />
            </div>
            <span className="text-[11.5px] font-bold text-white">پاسخ سریع</span>
          </button>
        </section>

        {/* Glowing Gold Start Conversation CTA Card */}
        <section className="mt-4">
          <Link
            href="/consultation"
            className="w-full neon-gold-card rounded-[24px] px-4 py-4 flex items-center justify-between gap-3 active:scale-[0.98] transition"
          >
            <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-400/50 flex items-center justify-center shrink-0">
              <MessageSquareMore className="w-6 h-6 text-amber-400" />
            </div>

            <div className="flex-1 text-center">
              <div className="text-[18px] font-black text-amber-300 drop-shadow-[0_0_10px_rgba(245,158,11,0.5)]">
                {settings.support.ctaTitle}
              </div>
              <div className="text-[12px] text-amber-100/90 mt-0.5 font-medium">
                {settings.support.ctaSubtitle}
              </div>
            </div>

            <ChevronLeft className="w-6 h-6 text-amber-300 shrink-0" />
          </Link>
        </section>
      </div>

      {/* Bottom Navigation — STRICTLY 3 buttons (خانه، پشتیبانی، پروفایل من) */}
      <BottomNav active="support" />

      {/* Modals for Support Buttons */}
      {modalType && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end justify-center">
          <div className="w-full max-w-[430px] bg-[#07153d] border-t border-blue-400/45 rounded-t-[28px] p-5 max-h-[78dvh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-blue-500/25">
              <h3 className="text-base font-extrabold text-amber-300">
                {modalType === "contact" && "اطلاعات تماس پشتیبانی"}
                {modalType === "guarantee" && "تضمین پشتیبانی مطمئن سربازمن"}
                {modalType === "faq" && "سوالات متداول سریع"}
              </h3>
              <button
                type="button"
                onClick={() => setModalType(null)}
                className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {modalType === "contact" && (
              <div className="mt-4 space-y-3 text-xs">
                <div className="rounded-2xl bg-[#0d225c] p-3.5 flex items-center gap-3">
                  <Phone className="w-5 h-5 text-amber-400" />
                  <div>
                    <div className="text-blue-200">تلفن پشتیبانی</div>
                    <div className="font-extrabold text-sm mt-0.5" dir="ltr">
                      {settings.support.phone}
                    </div>
                  </div>
                </div>
                <div className="rounded-2xl bg-[#0d225c] p-3.5 flex items-center gap-3">
                  <Clock className="w-5 h-5 text-sky-400" />
                  <div>
                    <div className="text-blue-200">ساعات پاسخ‌گویی</div>
                    <div className="font-bold text-sm mt-0.5">
                      {settings.support.workingHours}
                    </div>
                  </div>
                </div>
                <Link
                  href="/consultation"
                  className="block w-full text-center py-3 rounded-xl bg-amber-400 text-navy-950 font-extrabold text-sm mt-2"
                >
                  ورود به چت آنلاین مشاوره
                </Link>
              </div>
            )}

            {modalType === "guarantee" && (
              <div className="mt-4 space-y-2.5 text-xs text-blue-100 leading-relaxed">
                {[
                  "تمامی مکالمات شما با مشاوران کاملاً محرمانه و رمزنگاری‌شده نگهداری می‌شود.",
                  "پاسخ‌گویی بر اساس آخرین بخشنامه‌های سال جاری سازمان نظام وظیفه انجام می‌گیرد.",
                  "در صورت بروز هرگونه اختلال در جلسه مشاوره، زمان جلسه به‌طور کامل تمدید یا مبلغ به کیف پول بازگردانده می‌شود.",
                ].map((line, i) => (
                  <div key={i} className="flex items-start gap-2 bg-[#0d225c]/70 p-3 rounded-xl">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{line}</span>
                  </div>
                ))}
              </div>
            )}

            {modalType === "faq" && (
              <div className="mt-4 space-y-2.5 text-xs">
                {[
                  {
                    q: "چطور از امکان معافیت پزشکی یا کفالت مطمئن شوم؟",
                    a: "در بخش مشاوره آنلاین می‌توانید مدارک و شرایط خود را برای مشاور ارسال کنید تا دقیقاً مطابق آیین‌نامه بررسی شود.",
                  },
                  {
                    q: "آیا امکان تمدید یا تعجیل تاریخ اعزام وجود دارد؟",
                    a: "بله، بسته به شرایط تحصیلی، پزشکی یا پذیرش ارگان، می‌توان درخواست تمدید یا تعجیل اعزام ثبت کرد.",
                  },
                  {
                    q: "مدت زمان هر جلسه مشاوره چقدر است؟",
                    a: "هر جلسه مشاوره تخصصی ۱۵ دقیقه گفت‌وگوی مستقیم با مشاور منتخب شماست.",
                  },
                ].map((item, i) => (
                  <div key={i} className="bg-[#0d225c]/75 border border-blue-400/25 rounded-2xl p-3">
                    <div className="font-extrabold text-amber-300 mb-1">{item.q}</div>
                    <p className="text-blue-100/90 leading-relaxed">{item.a}</p>
                  </div>
                ))}
                <Link
                  href="/consultation"
                  className="block w-full text-center py-3 rounded-xl bg-amber-400 text-navy-950 font-extrabold text-sm mt-2"
                >
                  سوال اختصاصی دارید؟ شروع گفت‌وگو
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </MobileShell>
  );
}
