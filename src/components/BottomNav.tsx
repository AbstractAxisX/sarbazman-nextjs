"use client";

import Link from "next/link";
import { Home, Headphones, User } from "lucide-react";

interface BottomNavProps {
  active: "home" | "support" | "profile";
}

/**
 * Strictly 3 navigation items as requested: خانه، پشتیبانی، پروفایل من
 */
export default function BottomNav({ active }: BottomNavProps) {
  const items = [
    {
      key: "home" as const,
      label: "خانه",
      href: "/",
      icon: Home,
    },
    {
      key: "support" as const,
      label: "پشتیبانی",
      href: "/support",
      icon: Headphones,
    },
    {
      key: "profile" as const,
      label: "پروفایل من",
      href: "/profile",
      icon: User,
    },
  ];

  return (
    <nav
      aria-label="منوی اصلی پایین صفحه"
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-40 px-2.5 pb-2 pt-1"
    >
      <div className="bottom-nav-glass rounded-[28px] px-2 py-1.5 grid grid-cols-3 items-center gap-1">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.key;
          return (
            <Link
              key={item.key}
              href={item.href}
              className={`relative flex flex-col items-center justify-center py-2 rounded-[22px] transition-all duration-200 ${
                isActive
                  ? "active-nav-gold text-amber-300"
                  : "text-slate-200/85 hover:text-white"
              }`}
            >
              <Icon
                className={`w-6 h-6 mb-0.5 ${
                  isActive
                    ? "text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.8)]"
                    : "text-slate-200"
                }`}
                strokeWidth={isActive ? 2.4 : 1.9}
              />
              <span
                className={`text-[11px] font-bold tracking-tight ${
                  isActive ? "text-amber-300" : "text-slate-200/90"
                }`}
              >
                {item.label}
              </span>
              {isActive && (
                <span className="absolute -bottom-0.5 w-10 h-1 rounded-full bg-amber-400 shadow-[0_0_10px_#f59e0b]" />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
