import fs from "fs";
import path from "path";
import { DatabaseSchema, User } from "@/types";
import { hashPassword } from "./auth";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "db.json");

function createInitialSeed(): DatabaseSchema {
  const nowIso = new Date().toISOString();
  return {
    settings: {
      brandTitleMain: "سرباز",
      brandTitleAccent: "من",
      brandSubtitle: "همراه مطمئن شما در مسیر سربازی",
      homeMotto: "افتخار، وظیفه ماست...",
      managementMessage: {
        title: "پیام امروز مدیریت",
        badgeText: "جدید",
        greeting: "سلام به سربازان عزیز 🇮🇷",
        body: "با تلاش و امید، روزهای خدمت رو با افتخار سپری کنید.",
        isNew: true,
        updatedAt: nowIso,
      },
      support: {
        heroTitle: "پشتیبانی برای سوالات شما در سربازی هستش",
        heroDescription:
          "هر سوالی راجب خدمت سربازی دارید بپرسید تا کارشناسان ما در سریع‌ترین زمان پاسخ بدن.",
        ctaTitle: "شروع گفت‌وگو",
        ctaSubtitle: "چت آنلاین با پشتیبان",
        phone: "۰۲۱-۸۸۷۷۶۶۵۵",
        workingHours: "همه‌روزه از ۸ صبح تا ۲۴",
      },
      consultation: {
        title: "مشاوره آنلاین سربازی",
        subtitle: "پاسخ بسوالات شما توسط مشاوران متخصص",
        durationMinutes: 15,
        priceToman: 70000,
        features: [
          "مشاوره اختصاصی و دقیق",
          "پاسخ‌گویی سریع و حرفه‌ای",
          "امکان پرسش مجدد در صورت نیاز",
        ],
        lockCardTitle: "دریافت مشاوره اختصاصی",
        lockCardSubtitle: "بررسی کامل شرایط و پاسخ به سوالات شما توسط مشاور منتخب",
        trustBadgeText: "پرداخت امن و پشتیبانی ۲۴ ساعته",
        securityFooterText: "اطلاعات شما کاملاً محرمانه و امن است.",
        zarinpalMerchantId: "00000000-0000-0000-0000-000000000000",
        bankCardNumber: "۶۰۳۷-۹۹۷۵-۱۲۳۴-۵۶۷۸",
        bankCardOwner: "موسسه مشاوره سربازمن",
      },
      media: {
        logoEmblem: "/uploads/defaults/logo-emblem.png",
        homeHeroBanner: "/uploads/defaults/home-hero-banner.jpg",
        branchSepah: "/uploads/defaults/branch-sepah.png",
        branchArtesh: "/uploads/defaults/branch-artesh.png",
        branchFaraja: "/uploads/defaults/branch-faraja.png",
        supportHeroBanner: "/uploads/defaults/support-hero-banner.jpg",
        checkoutHeroBanner: "/uploads/defaults/checkout-hero-banner.jpg",
        userDefaultAvatar: "/uploads/defaults/user-avatar.jpg",
      },
    },
    branches: [
      {
        id: "br_sepah",
        slug: "sepah",
        name: "سپاه",
        shortDesc: "سپاه پاسداران انقلاب اسلامی — پذیرش تخصصی، بسیج فعال و پروژه‌های جایگزین خدمت",
        serviceDurationMonths: 21,
        mediaKey: "branchSepah",
        highlights: [
          "امکان پذیرش از طریق سابقه بسیج فعال و تکمیلی",
          "تسهیلات کسری خدمت برای دارندگان گواهی دوره‌های تخصصی",
          "دوره آموزشی ۲ ماهه در مراکز آموزشی منتخب",
        ],
        requirements: [
          "برگه سبز اعزام به خدمت بدون غیبت",
          "ارائه مدارک بسیج یا معرفی‌نامه پذیرش از رده مربوطه",
          "تکمیل پرونده حداقل ۴۵ روز پیش از تاریخ اعزام",
        ],
      },
      {
        id: "br_artesh",
        slug: "artesh",
        name: "ارتش",
        shortDesc: "ارتش جمهوری اسلامی ایران — نیروی زمینی، هوایی، دریایی و پدافند هوایی",
        serviceDurationMonths: 21,
        mediaKey: "branchArtesh",
        highlights: [
          "پذیرش گسترده برای رشته‌های فنی، مهندسی و پزشکی",
          "امکان بهره‌مندی از طرح‌های امریه در یگان‌های تخصصی",
          "توزیع سراسری متناسب با بومی‌گزینی و شرایط تاهل",
        ],
        requirements: [
          "دفترچه اعزام و برگه واکسیناسیون تکمیل‌شده",
          "مدارک تحصیلی معتبر جهت تعیین درجه",
          "عدم غیبت برای استفاده از سهمیه پذیرش",
        ],
      },
      {
        id: "br_faraja",
        slug: "faraja",
        name: "نیروی انتظامی",
        shortDesc: "فرماندهی انتظامی جمهوری اسلامی ایران (فراجا) — یگان‌های انتظامی، مرزبانی و راهور",
        serviceDurationMonths: 21,
        mediaKey: "branchFaraja",
        highlights: [
          "خدمت در مناطق مرزی با کاهش مدت خدمت طبق مقررات جاری",
          "امکان به‌کارگیری متخصصان فناوری اطلاعات در پلیس فتا",
          "حقوق و مزایای مناطق عملیاتی و مرزی",
        ],
        requirements: [
          "سلامت کامل جسمانی و روانی طبق معاینات نظام وظیفه",
          "مدارک هویتی و تحصیلی کامل",
          "حضور به‌موقع در مرکز آموزش در تاریخ مندرج در برگه سفید",
        ],
      },
      {
        id: "br_other",
        slug: "other",
        name: "سایر ارگان‌ها",
        shortDesc: "وزارت دفاع، ستاد کل، امریه دستگاه‌های دولتی، شرکت‌های دانش‌بنیان و سازمان زندان‌ها",
        serviceDurationMonths: 24,
        mediaKey: undefined,
        highlights: [
          "امکان گذراندن خدمت به‌صورت امریه در وزارتخانه‌ها و شرکت‌های دانش‌بنیان",
          "تناسب محل خدمت با رشته تحصیلی و سوابق پژوهشی",
          "پروژه کسری خدمت نخبگان و بنیاد ملی نخبگان",
        ],
        requirements: [
          "ثبت‌نام در سامانه امریه دستگاه مربوطه ۲ تا ۳ ماه قبل از اعزام",
          "نداشتن غیبت سنواتی",
          "ارائه مدارک علمی یا شرایط خاص دستگاه پذیرنده",
        ],
      },
    ],
    consultants: [
      {
        id: "con_1",
        name: "مشاور اول",
        title: "کارشناس ارشد معافیت پزشکی و کفالت",
        rating: 5.0,
        reviewCount: 342,
        isOnline: true,
        avatarUrl: "/uploads/defaults/consultant-1.jpg",
        bio: "بیش از ۸ سال سابقه مشاوره تخصصی در امور معافیت‌های پزشکی، کفالت، کسری خدمت و قوانین جدید نظام وظیفه.",
        greetingMessage:
          "برای بررسی دقیق شرایط شما، می‌توانید با مشاور تخصصی سربازی گفت‌وگو کنید.",
      },
      {
        id: "con_2",
        name: "مشاور دوم",
        title: "متخصص امریه، کسری و پذیرش ارگان‌ها",
        rating: 4.9,
        reviewCount: 278,
        isOnline: true,
        avatarUrl: "/uploads/defaults/consultant-2.jpg",
        bio: "مشاور تخصصی مسیرهای امریه دانش‌بنیان، پروژه کسری خدمت، تمدید و تعجیل اعزام و قوانین خروج از کشور.",
        greetingMessage:
          "سلام! درباره امریه، کسری خدمت یا تاریخ اعزام هر سوالی دارید بفرمایید تا راهنمایی‌تان کنم.",
      },
    ],
    users: [
      {
        id: "usr_default_1",
        name: "امیرحسین رضایی",
        phone: "09123456789",
        role: "user",
        avatarUrl: "/uploads/defaults/user-avatar.jpg",
        dispatchDateJalali: "1405/07/20",
        serviceDurationMonths: 24,
        selectedBranchSlug: "artesh",
        walletBalance: 150000,
        createdAt: nowIso,
      },
    ],
    notifications: [
      {
        id: "ntf_1",
        title: "بروزرسانی قوانین کسری خدمت ۱۴۰۵",
        body: "جزئیات جدید محاسبه کسری خدمت متاهلین و دارندگان فرزند در بخش مشاوره آنلاین قابل بررسی است.",
        type: "announcement",
        createdAt: nowIso,
        readByUserIds: [],
      },
      {
        id: "ntf_2",
        title: "یادآور تکمیل مدارک اعزام",
        body: "حداقل ۳۰ روز قبل از تاریخ اعزام، واکسیناسیون و افتتاح حساب بانکی نیروهای مسلح را انجام دهید.",
        type: "system",
        createdAt: nowIso,
        readByUserIds: [],
      },
      {
        id: "ntf_3",
        title: "هدیه شارژ کیف پول خوش‌آمدگویی",
        body: "کیف پول حساب شما آماده استفاده برای دریافت سریع مشاوره ۱۵ دقیقه‌ای آنلاین است.",
        type: "payment",
        createdAt: nowIso,
        readByUserIds: [],
      },
    ],
    announcements: [
      {
        id: "ann_1",
        title: "پیام امروز مدیریت",
        body: "سلام به سربازان عزیز 🇮🇷\nبا تلاش و امید، روزهای خدمت رو با افتخار سپری کنید.",
        dateLabel: "امروز",
        isNew: true,
      },
      {
        id: "ann_2",
        title: "فعال‌سازی مشاوره ۲۴ ساعته آنلاین",
        body: "از این پس می‌توانید در هر ساعت از شبانه‌روز از طریق بخش پشتیبانی آنلاین با مشاوران تخصصی سربازمن گفت‌وگو کنید.",
        dateLabel: "دیروز",
        isNew: false,
      },
    ],
    messages: [
      {
        id: "msg_seed_1",
        userId: "usr_default_1",
        consultantId: "con_1",
        sender: "user",
        text: "با این شرایط امکان معافیت دارم؟",
        timeLabel: "09:24",
        createdAt: nowIso,
        seen: true,
      },
      {
        id: "msg_seed_2",
        userId: "usr_default_1",
        consultantId: "con_1",
        sender: "consultant",
        text: "برای بررسی دقیق شرایط شما، می‌توانید با مشاور تخصصی سربازی گفت‌وگو کنید.",
        timeLabel: "09:25",
        createdAt: nowIso,
        seen: true,
      },
      {
        id: "msg_seed_3",
        userId: "usr_default_1",
        consultantId: "con_2",
        sender: "consultant",
        text: "سلام! برای بررسی شرایط امریه یا کسری خدمت می‌توانید سوال خود را مطرح کنید.",
        timeLabel: "10:00",
        createdAt: nowIso,
        seen: true,
      },
    ],
    sessions: [],
    payments: [],
    adminCredentials: {
      username: "admin",
      passwordHash: hashPassword("admin123"),
    },
  };
}

function ensureDbExists(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const seed = createInitialSeed();
    fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2), "utf-8");
  }
}

export function readDb(): DatabaseSchema {
  ensureDbExists();
  try {
    const raw = fs.readFileSync(DB_PATH, "utf-8");
    return JSON.parse(raw) as DatabaseSchema;
  } catch {
    const seed = createInitialSeed();
    writeDb(seed);
    return seed;
  }
}

export function writeDb(db: DatabaseSchema): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${DB_PATH}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), "utf-8");
  fs.renameSync(tmpPath, DB_PATH);
}

export function getOrCreateUser(db: DatabaseSchema, userId: string): User {
  let user = db.users.find((u) => u.id === userId);
  if (!user) {
    user = db.users[0];
  }
  return user;
}

export function getActiveSession(
  db: DatabaseSchema,
  userId: string,
  consultantId: string
) {
  const now = Date.now();
  return (
    db.sessions.find(
      (s) =>
        s.userId === userId &&
        s.consultantId === consultantId &&
        s.status === "active" &&
        new Date(s.expiresAt).getTime() > now
    ) || null
  );
}
