"use client";

import React from "react";

interface MobileShellProps {
  children: React.ReactNode;
  theme?: "dark" | "light";
  className?: string;
}

/**
 * Pure mobile-first viewport container (max 430px centered on larger screens).
 * Intentionally has NO phone bezel, NO notch, and NO fake status bar.
 */
export default function MobileShell({
  children,
  theme = "dark",
  className = "",
}: MobileShellProps) {
  return (
    <div className="min-h-[100dvh] w-full flex justify-center bg-[#020617]">
      <main
        className={`w-full max-w-[430px] min-h-[100dvh] relative flex flex-col overflow-x-hidden shadow-[0_0_50px_rgba(0,0,0,0.65)] ${
          theme === "dark"
            ? "cosmic-navy-bg text-white"
            : "bg-[#f3f6fc] text-slate-900"
        } ${className}`}
      >
        {children}
      </main>
    </div>
  );
}
