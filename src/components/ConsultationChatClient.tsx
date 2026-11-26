"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Headphones,
  Check,
  CheckCheck,
  Star,
  Lock,
  Clock,
  Banknote,
  CreditCard,
  ShieldCheck,
  Paperclip,
  Send,
  FileText,
  Timer,
} from "lucide-react";
import MobileShell from "./MobileShell";
import {
  ChatMessage,
  Consultant,
  ConsultationSession,
  SiteSettings,
  User,
} from "@/types";
import { formatToman, toPersianDigits } from "@/lib/jalali";

export default function ConsultationChatClient() {
  const searchParams = useSearchParams();
  const initialConsultantParam = searchParams.get("consultantId");
  const justPaid = searchParams.get("paid") === "1";

  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [consultants, setConsultants] = useState<Consultant[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [selectedConsultantId, setSelectedConsultantId] = useState<string>(
    initialConsultantParam || "con_1"
  );

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [activeSession, setActiveSession] = useState<ConsultationSession | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(0);

  const [inputText, setInputText] = useState("");
  const [sending, setSending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [toast, setToast] = useState<string | null>(
    justPaid ? "پرداخت موفق! جلسه مشاوره تخصصی شما فعال شد." : null
  );

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    if (justPaid) {
      const t = setTimeout(() => setToast(null), 4000);
      return () => clearTimeout(t);
    }
  }, [justPaid]);

  useEffect(() => {
    fetch("/api/bootstrap", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        setSettings(d.settings);
        setConsultants(d.consultants || []);
        setUser(d.user);
        if (!initialConsultantParam && d.consultants?.length > 0) {
          setSelectedConsultantId(d.consultants[0].id);
        }
      })
      .catch(() => {});
  }, [initialConsultantParam]);

  const fetchChat = useCallback(async (cId: string) => {
    const res = await fetch(`/api/chat?consultantId=${encodeURIComponent(cId)}`, {
      cache: "no-store",
    });
    if (res.ok) {
      const json = await res.json();
      setMessages(json.messages || []);
      setActiveSession(json.activeSession || null);
    }
  }, []);

  useEffect(() => {
    if (!selectedConsultantId) return;
    fetchChat(selectedConsultantId);
    const interval = setInterval(() => fetchChat(selectedConsultantId), 4000);
    return () => clearInterval(interval);
  }, [selectedConsultantId, fetchChat]);

  useEffect(() => {
    if (!activeSession) {
      setRemainingSeconds(0);
      return;
    }
    const updateTimer = () => {
      const diff = Math.max(
        0,
        Math.floor((new Date(activeSession.expiresAt).getTime() - Date.now()) / 1000)
      );
      setRemainingSeconds(diff);
      if (diff === 0) {
        setActiveSession(null);
      }
    };
    updateTimer();
    const timer = setInterval(updateTimer, 1000);
    return () => clearInterval(timer);
  }, [activeSession]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed || sending) return;

    setSending(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          consultantId: selectedConsultantId,
          text: trimmed,
        }),
      });
      if (res.ok) {
        setInputText("");
        await fetchChat(selectedConsultantId);
      }
    } finally {
      setSending(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const upRes = await fetch("/api/chat/upload", { method: "POST", body: fd });
      const upJson = await upRes.json();
      if (!upRes.ok) {
        showToast(upJson.error || "خطا در آپلود فایل");
        return;
      }
      await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          consultantId: selectedConsultantId,
          text: `فایل پیوست: ${upJson.name}`,
          attachmentUrl: upJson.url,
          attachmentName: upJson.name,
        }),
      });
      await fetchChat(selectedConsultantId);
      showToast("فایل پیوست با موفقیت ارسال شد.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const activeConsultant =
    consultants.find((c) => c.id === selectedConsultantId) || consultants[0];

  const formatCountdown = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return toPersianDigits(`${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`);
  };

  if (!settings) {
    return (
      <MobileShell theme="light">
        <div className="flex-1 flex items-center justify-center">
          <div className="w-10 h-10 rounded-full border-2 border-blue-600 border-t-transparent animate-spin" />
        </div>
      </MobileShell>
    );
  }

  return (
    <MobileShell theme="light" className="bg-[#eef3fb]">
      {/* Toast */}
      {toast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-[390px] bg-emerald-600 text-white text-xs font-bold px-4 py-3 rounded-2xl shadow-lg text-center">
          {toast}
        </div>
      )}

      {/* Royal Blue Header matching Screen 3 */}
      <header className="bg-gradient-to-b from-[#0b2a8f] via-[#123ab5] to-[#1a4cd1] text-white px-4 pt-4 pb-12 rounded-b-[26px] shadow-md">
        <div className="flex items-center justify-between gap-2">
          {/* Online green pill (right side in RTL) */}
          <span className="inline-flex items-center gap-1.5 bg-emerald-500 text-white text-[11px] font-bold px-3 py-1 rounded-full shadow-sm shrink-0">
            <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
            آنلاین
          </span>

          {/* Title & Headset */}
          <div className="flex-1 text-center">
            <div className="flex items-center justify-center gap-1.5">
              <h1 className="text-[17px] font-extrabold tracking-tight">
                {settings.consultation.title}
              </h1>
              <Headphones className="w-5 h-5 text-blue-100" />
            </div>
            <p className="text-[11px] text-blue-100/90 mt-0.5">
              {settings.consultation.subtitle}
            </p>
          </div>

          {/* Back arrow (left side in RTL) */}
          <Link
            href="/support"
            aria-label="بازگشت"
            className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-white/15 active:scale-95 transition shrink-0"
          >
            <ArrowLeft className="w-6 h-6" />
          </Link>
        </div>
      </header>

      {/* Consultant Selection Cards overlapping header */}
      <section className="px-4 -mt-9 relative z-10">
        <div className="grid grid-cols-2 gap-3">
          {consultants.map((c) => {
            const isSelected = c.id === selectedConsultantId;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedConsultantId(c.id)}
                className={`relative bg-white rounded-2xl p-3 pt-2.5 flex flex-col items-center text-center transition active:scale-[0.98] ${
                  isSelected
                    ? "border-2 border-blue-600 shadow-[0_8px_22px_rgba(37,99,235,0.22)]"
                    : "border border-slate-200 shadow-sm opacity-90"
                }`}
              >
                {isSelected && (
                  <span className="absolute -top-2 -left-2 w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-md border-2 border-white">
                    <Check className="w-3.5 h-3.5" strokeWidth={3} />
                  </span>
                )}

                <div className="relative w-[76px] h-[76px] rounded-2xl overflow-hidden bg-slate-100 mb-2 shadow-inner">
                  <img
                    src={c.avatarUrl}
                    alt={c.name}
                    className="w-full h-full object-cover"
                  />
                  {c.isOnline && (
                    <span className="absolute bottom-1 right-1 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
                  )}
                </div>

                <div className="text-[14px] font-extrabold text-slate-900">{c.name}</div>
                <div className="flex items-center justify-center gap-0.5 mt-1">
                  <span className="text-[11px] font-bold text-slate-600 ml-1">
                    ({toPersianDigits(c.rating.toFixed(1))})
                  </span>
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className="w-3.5 h-3.5 text-amber-400 fill-amber-400"
                    />
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Session Countdown Banner (if unlocked) */}
      {activeSession && remainingSeconds > 0 && (
        <div className="mx-4 mt-3 bg-emerald-600 text-white rounded-2xl px-4 py-2.5 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold">
            <Timer className="w-4 h-4" />
            <span>جلسه مشاوره فعال با {activeConsultant?.name}</span>
          </div>
          <span className="text-sm font-black bg-white/20 px-2.5 py-0.5 rounded-lg" dir="ltr">
            {formatCountdown(remainingSeconds)}
          </span>
        </div>
      )}

      {/* Chat Messages Area */}
      <div className="flex-1 px-4 py-3 space-y-3 overflow-y-auto pb-24">
        {messages.map((msg) => {
          const isUser = msg.sender === "user";
          return (
            <div
              key={msg.id}
              className={`flex items-end gap-2 ${
                isUser ? "justify-start" : "justify-end"
              }`}
            >
              {isUser && (
                <img
                  src={user?.avatarUrl || settings.media.userDefaultAvatar}
                  alt="کاربر"
                  className="w-9 h-9 rounded-full object-cover border-2 border-white shadow-sm shrink-0"
                />
              )}

              <div
                className={`max-w-[78%] rounded-2xl px-3.5 py-2.5 shadow-sm ${
                  isUser
                    ? "bg-[#cddff9] text-slate-900 rounded-br-sm"
                    : "bg-white text-slate-800 rounded-bl-sm border border-slate-100"
                }`}
              >
                {msg.attachmentUrl && (
                  <a
                    href={msg.attachmentUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 bg-white/70 border border-blue-200 rounded-xl px-2.5 py-1.5 mb-1.5 text-xs font-bold text-blue-700"
                  >
                    <FileText className="w-4 h-4 shrink-0" />
                    <span className="truncate">{msg.attachmentName || "فایل پیوست"}</span>
                  </a>
                )}
                <p className="text-[13px] font-medium leading-relaxed whitespace-pre-line">
                  {msg.text}
                </p>
                <div
                  className={`flex items-center gap-1 mt-1 text-[10px] ${
                    isUser ? "justify-end text-slate-600" : "justify-end text-slate-400"
                  }`}
                >
                  <span dir="ltr">{toPersianDigits(msg.timeLabel)}</span>
                  {isUser && <CheckCheck className="w-3.5 h-3.5 text-blue-600" />}
                </div>
              </div>

              {!isUser && (
                <img
                  src={activeConsultant?.avatarUrl || "/uploads/defaults/consultant-1.jpg"}
                  alt={activeConsultant?.name || "مشاور"}
                  className="w-9 h-9 rounded-full object-cover border-2 border-white shadow-sm shrink-0"
                />
              )}
            </div>
          );
        })}

        {/* Paywall / Unlock Consultation Card matching Screen 3 */}
        {!activeSession && (
          <div className="bg-white/95 rounded-[24px] p-4 shadow-[0_6px_24px_rgba(15,23,42,0.08)] border border-blue-100 mt-2">
            <div className="flex flex-col items-center text-center">
              <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center mb-1.5">
                <Lock className="w-5 h-5 text-[#1338a8]" strokeWidth={2.4} />
              </div>

              <h2 className="text-[16px] font-black text-[#0f256e]">
                {settings.consultation.lockCardTitle}
              </h2>
              <p className="text-[12px] text-slate-600 mt-1 leading-relaxed max-w-[270px]">
                {settings.consultation.lockCardSubtitle}
              </p>

              {/* Two info boxes matching Screen 3 */}
              <div className="grid grid-cols-2 gap-2.5 w-full mt-3.5">
                <div className="bg-[#e3edfd] rounded-2xl px-3 py-2.5 flex flex-col justify-center gap-1.5 text-right">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#102b7a]">
                    <Clock className="w-4 h-4 text-[#163fb3]" />
                    <span>مدت جلسه:</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#102b7a]">
                    <Banknote className="w-4 h-4 text-emerald-600" />
                    <span>هزینه:</span>
                  </div>
                </div>

                <div className="bg-[#e3edfd] rounded-2xl px-3 py-2.5 flex flex-col justify-center gap-1.5 text-center">
                  <div className="text-[13px] font-extrabold text-[#0f256e]">
                    {toPersianDigits(settings.consultation.durationMinutes)} دقیقه:
                  </div>
                  <div className="text-[13.5px] font-black text-[#0f256e]">
                    {formatToman(settings.consultation.priceToman)}
                  </div>
                </div>
              </div>

              {/* Start Consultation & Pay CTA */}
              <Link
                href={`/consultation/checkout?consultantId=${encodeURIComponent(
                  selectedConsultantId
                )}`}
                className="w-full mt-3.5 py-3.5 rounded-2xl bg-gradient-to-l from-[#0a2ea8] via-[#1552e3] to-[#2374ff] text-white font-extrabold text-[15px] flex items-center justify-center gap-2 shadow-[0_6px_18px_rgba(21,82,227,0.35)] active:scale-[0.98] transition"
              >
                <CreditCard className="w-5 h-5" />
                <span>شروع مشاوره و پرداخت</span>
              </Link>

              <div className="flex items-center justify-center gap-1.5 mt-2.5 text-[11px] font-semibold text-slate-600">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                <span>{settings.consultation.trustBadgeText}</span>
              </div>
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Bottom Chat Input Bar matching Screen 3 */}
      <form
        onSubmit={handleSend}
        className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-white border-t border-slate-200 px-3 py-2.5 flex items-center gap-2 z-30"
      >
        <button
          type="submit"
          disabled={sending || !inputText.trim()}
          aria-label="ارسال پیام"
          className="w-11 h-11 rounded-full bg-gradient-to-br from-[#1d63ff] to-[#0e3ec4] text-white flex items-center justify-center shadow-md active:scale-95 transition disabled:opacity-50 shrink-0"
        >
          <Send className="w-5 h-5 -rotate-45 translate-x-0.5" />
        </button>

        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="پیام خود را بنویسید..."
          className="flex-1 bg-[#f1f5fb] border border-slate-200 rounded-full px-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-blue-500"
        />

        <input
          ref={fileInputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,.pdf"
          onChange={handleFileChange}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          aria-label="پیوست فایل"
          className="w-10 h-10 rounded-full text-slate-500 hover:bg-slate-100 flex items-center justify-center shrink-0 transition"
        >
          <Paperclip className={`w-5 h-5 ${uploading ? "animate-pulse text-blue-600" : ""}`} />
        </button>
      </form>
    </MobileShell>
  );
}
