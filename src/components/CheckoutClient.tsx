"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ChevronRight,
  Clock,
  CheckCircle2,
  Wallet,
  CreditCard,
  Lock,
  Check,
  X,
  ShieldCheck,
} from "lucide-react";
import MobileShell from "./MobileShell";
import { Consultant, PaymentMethod, SiteSettings, User } from "@/types";
import { formatToman, toPersianDigits } from "@/lib/jalali";

export default function CheckoutClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const consultantId = searchParams.get("consultantId") || "con_1";

  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [consultant, setConsultant] = useState<Consultant | null>(null);

  const [method, setMethod] = useState<PaymentMethod>("wallet");
  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [gatewayModal, setGatewayModal] = useState<boolean>(false);

  useEffect(() => {
    fetch("/api/bootstrap", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        setSettings(d.settings);
        setUser(d.user);
        const found =
          (d.consultants || []).find((c: Consultant) => c.id === consultantId) ||
          d.consultants?.[0] ||
          null;
        setConsultant(found);
      })
      .catch(() => {});
  }, [consultantId]);

  const executePayment = async () => {
    setProcessing(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          consultantId: consultant?.id || consultantId,
          method,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || "پرداخت ناموفق بود.");
        setGatewayModal(false);
        return;
      }
      router.push(
        `/consultation?consultantId=${encodeURIComponent(
          consultant?.id || consultantId
        )}&paid=1`
      );
    } finally {
      setProcessing(false);
    }
  };

  const handlePayClick = () => {
    setErrorMsg(null);
    if (method === "wallet") {
      executePayment();
    } else {
      // Show realistic Zarinpal / Bank Card payment gateway confirmation sheet
      setGatewayModal(true);
    }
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
    <MobileShell theme="light" className="bg-[#f3f6fc]">
      {/* Royal Blue Top Header matching Screen 4 */}
      <header className="bg-gradient-to-l from-[#1038b3] to-[#1a4cd1] text-white px-4 py-3.5 flex items-center justify-between">
        <Link
          href={`/consultation?consultantId=${encodeURIComponent(consultantId)}`}
          aria-label="بازگشت"
          className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-white/15 active:scale-95 transition"
        >
          <ChevronRight className="w-6 h-6" />
        </Link>

        <h1 className="text-[18px] font-extrabold tracking-tight">
          {settings.consultation.title}
        </h1>

        <div className="w-9" />
      </header>

      {/* Admin-Configurable Hero Banner */}
      <section className="relative w-full h-[215px] overflow-hidden bg-[#1a4cd1]">
        <img
          src={settings.media.checkoutHeroBanner}
          alt="بنر مشاوره آنلاین سربازی"
          className="w-full h-full object-cover object-center"
        />
      </section>

      {/* Main Content */}
      <div className="flex-1 px-4 -mt-5 relative z-10 pb-8 flex flex-col">
        {/* Package White Card matching Screen 4 */}
        <div className="bg-white rounded-[26px] p-5 shadow-[0_10px_30px_rgba(15,23,42,0.08)] border border-slate-100">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-[18px] font-black text-[#12265c]">
                مشاوره {toPersianDigits(settings.consultation.durationMinutes)} دقیقه‌ای
              </h2>
              <p className="text-[12px] text-slate-500 mt-1 font-medium">
                {settings.consultation.subtitle}
                {consultant ? ` (${consultant.name})` : ""}
              </p>
            </div>
            <div className="w-11 h-11 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center shrink-0">
              <Clock className="w-6 h-6 text-[#1a4cd1]" />
            </div>
          </div>

          {/* Green Price */}
          <div className="text-center my-4 py-1">
            <span className="text-[28px] font-black text-[#38b85a] tracking-tight">
              {formatToman(settings.consultation.priceToman)}
            </span>
          </div>

          {/* Feature Checklist */}
          <ul className="space-y-2.5 border-t border-slate-100 pt-3.5">
            {settings.consultation.features.map((feat, idx) => (
              <li
                key={idx}
                className="flex items-center gap-2.5 text-[13.5px] font-bold text-slate-700"
              >
                <CheckCircle2 className="w-5 h-5 text-[#38b85a] shrink-0 fill-[#38b85a]/15" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Payment Method Selection */}
        <div className="mt-5">
          <h3 className="text-[14px] font-extrabold text-slate-800 text-center mb-3">
            روش پرداخت را انتخاب کنید:
          </h3>

          <div className="grid grid-cols-3 gap-2.5">
            {/* 1. Wallet */}
            <button
              type="button"
              onClick={() => setMethod("wallet")}
              className={`relative bg-white rounded-2xl p-3 flex flex-col items-center justify-center text-center gap-1.5 transition active:scale-95 ${
                method === "wallet"
                  ? "border-2 border-blue-600 shadow-[0_6px_18px_rgba(37,99,235,0.2)]"
                  : "border border-slate-200 shadow-sm"
              }`}
            >
              {method === "wallet" && (
                <span className="absolute -top-2 -left-2 w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center border-2 border-white shadow">
                  <Check className="w-3 h-3" strokeWidth={3} />
                </span>
              )}
              <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center">
                <Wallet className="w-5 h-5 text-blue-600" />
              </div>
              <span className="text-[11px] font-extrabold text-slate-800 leading-tight">
                پرداخت با کیف پول
              </span>
              {user && (
                <span className="text-[9.5px] font-bold text-emerald-600">
                  {formatToman(user.walletBalance)}
                </span>
              )}
            </button>

            {/* 2. Zarinpal */}
            <button
              type="button"
              onClick={() => setMethod("zarinpal")}
              className={`relative bg-white rounded-2xl p-3 flex flex-col items-center justify-center text-center gap-1.5 transition active:scale-95 ${
                method === "zarinpal"
                  ? "border-2 border-blue-600 shadow-[0_6px_18px_rgba(37,99,235,0.2)]"
                  : "border border-slate-200 shadow-sm"
              }`}
            >
              {method === "zarinpal" && (
                <span className="absolute -top-2 -left-2 w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center border-2 border-white shadow">
                  <Check className="w-3 h-3" strokeWidth={3} />
                </span>
              )}
              <div className="w-9 h-9 rounded-xl bg-amber-400 flex items-center justify-center font-black text-slate-900 text-base shadow-sm">
                Z
              </div>
              <span className="text-[11px] font-extrabold text-slate-800 leading-tight">
                پرداخت با درگاه زرین‌پال
              </span>
            </button>

            {/* 3. Bank Card */}
            <button
              type="button"
              onClick={() => setMethod("card")}
              className={`relative bg-white rounded-2xl p-3 flex flex-col items-center justify-center text-center gap-1.5 transition active:scale-95 ${
                method === "card"
                  ? "border-2 border-blue-600 shadow-[0_6px_18px_rgba(37,99,235,0.2)]"
                  : "border border-slate-200 shadow-sm"
              }`}
            >
              {method === "card" && (
                <span className="absolute -top-2 -left-2 w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center border-2 border-white shadow">
                  <Check className="w-3 h-3" strokeWidth={3} />
                </span>
              )}
              <div className="w-9 h-9 rounded-xl bg-blue-600/10 flex items-center justify-center">
                <CreditCard className="w-5 h-5 text-blue-700" />
              </div>
              <span className="text-[11px] font-extrabold text-slate-800 leading-tight">
                پرداخت با کارت بانکی
              </span>
            </button>
          </div>
        </div>

        {/* Error banner */}
        {errorMsg && (
          <div className="mt-3 bg-red-50 border border-red-200 text-red-700 text-xs font-bold px-3.5 py-2.5 rounded-xl text-center">
            {errorMsg}
            <Link href="/profile" className="block text-blue-700 underline mt-1">
              رفتن به پروفایل برای شارژ کیف پول ←
            </Link>
          </div>
        )}

        {/* Primary Pay & Start CTA Button */}
        <button
          type="button"
          onClick={handlePayClick}
          disabled={processing}
          className="w-full mt-5 py-4 rounded-2xl bg-gradient-to-l from-[#1248d8] via-[#1c64f2] to-[#2b7dff] text-white font-extrabold text-[16px] flex items-center justify-center gap-2.5 shadow-[0_8px_22px_rgba(28,100,242,0.38)] active:scale-[0.98] transition disabled:opacity-60"
        >
          <Wallet className="w-5 h-5" />
          <span>{processing ? "در حال پردازش پرداخت..." : "پرداخت و شروع مشاوره"}</span>
        </button>

        {/* Bottom Confidentiality Note */}
        <div className="flex items-center justify-center gap-1.5 mt-4 text-[11.5px] font-semibold text-slate-500">
          <Lock className="w-3.5 h-3.5 text-slate-600" />
          <span>{settings.consultation.securityFooterText}</span>
        </div>
      </div>

      {/* Interactive Payment Gateway / Card Confirmation Modal */}
      {gatewayModal && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-end justify-center">
          <div className="w-full max-w-[430px] bg-white rounded-t-[28px] p-5 text-slate-900">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                <h3 className="text-base font-extrabold">
                  {method === "zarinpal"
                    ? "درگاه پرداخت امن زرین‌پال"
                    : "پرداخت با کارت بانکی شتاب"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setGatewayModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div className="bg-slate-50 rounded-2xl p-3.5 flex items-center justify-between">
                <span className="text-slate-500">مبلغ قابل پرداخت:</span>
                <span className="text-base font-black text-emerald-600">
                  {formatToman(settings.consultation.priceToman)}
                </span>
              </div>

              <div className="bg-slate-50 rounded-2xl p-3.5 flex items-center justify-between">
                <span className="text-slate-500">پذیرنده:</span>
                <span className="font-bold text-slate-800">
                  {settings.consultation.bankCardOwner}
                </span>
              </div>

              {method === "card" && (
                <div className="bg-blue-50 border border-blue-200 rounded-2xl p-3.5 text-center">
                  <div className="text-slate-600 mb-1">شماره کارت مقصد:</div>
                  <div className="text-sm font-black tracking-widest text-blue-900" dir="ltr">
                    {settings.consultation.bankCardNumber}
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={executePayment}
                disabled={processing}
                className="w-full py-3.5 rounded-2xl bg-emerald-600 text-white font-extrabold text-sm shadow-md active:scale-[0.98] transition disabled:opacity-60"
              >
                {processing ? "در حال تایید تراکنش..." : "تایید و تکمیل پرداخت"}
              </button>
            </div>
          </div>
        </div>
      )}
    </MobileShell>
  );
}
