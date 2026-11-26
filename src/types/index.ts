export type MediaSlotKey =
  | "logoEmblem"
  | "homeHeroBanner"
  | "branchSepah"
  | "branchArtesh"
  | "branchFaraja"
  | "supportHeroBanner"
  | "checkoutHeroBanner"
  | "userDefaultAvatar";

export interface MediaSlotMeta {
  key: MediaSlotKey;
  title: string;
  pageLabel: string;
  recommendedSize: string;
  aspectRatio: string;
  formatHint: string;
  defaultUrl: string;
  description: string;
}

export interface SiteSettings {
  brandTitleMain: string;
  brandTitleAccent: string;
  brandSubtitle: string;
  homeMotto: string;
  managementMessage: {
    title: string;
    badgeText: string;
    greeting: string;
    body: string;
    isNew: boolean;
    updatedAt: string;
  };
  support: {
    heroTitle: string;
    heroDescription: string;
    ctaTitle: string;
    ctaSubtitle: string;
    phone: string;
    workingHours: string;
  };
  consultation: {
    title: string;
    subtitle: string;
    durationMinutes: number;
    priceToman: number;
    features: string[];
    lockCardTitle: string;
    lockCardSubtitle: string;
    trustBadgeText: string;
    securityFooterText: string;
    zarinpalMerchantId: string;
    bankCardNumber: string;
    bankCardOwner: string;
  };
  media: Record<MediaSlotKey, string>;
}

export interface MilitaryBranch {
  id: string;
  slug: "sepah" | "artesh" | "faraja" | "other";
  name: string;
  shortDesc: string;
  serviceDurationMonths: number;
  mediaKey?: MediaSlotKey;
  highlights: string[];
  requirements: string[];
}

export interface Consultant {
  id: string;
  name: string;
  title: string;
  rating: number;
  reviewCount: number;
  isOnline: boolean;
  avatarUrl: string;
  bio: string;
  greetingMessage: string;
}

export interface User {
  id: string;
  name: string;
  phone: string;
  role: "user" | "admin";
  avatarUrl: string;
  dispatchDateJalali: string; // e.g. "1405/07/20"
  serviceDurationMonths: number; // e.g. 24
  selectedBranchSlug: "sepah" | "artesh" | "faraja" | "other";
  walletBalance: number;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  type: "announcement" | "payment" | "consultation" | "system";
  createdAt: string;
  readByUserIds: string[];
}

export interface ManagementAnnouncement {
  id: string;
  title: string;
  body: string;
  dateLabel: string;
  isNew: boolean;
}

export interface ChatMessage {
  id: string;
  userId: string;
  consultantId: string;
  sender: "user" | "consultant";
  text: string;
  attachmentUrl?: string;
  attachmentName?: string;
  timeLabel: string;
  createdAt: string;
  seen: boolean;
}

export interface ConsultationSession {
  id: string;
  userId: string;
  consultantId: string;
  status: "active" | "expired";
  startedAt: string;
  expiresAt: string;
  paymentId: string;
}

export type PaymentMethod = "wallet" | "zarinpal" | "card";

export interface PaymentRecord {
  id: string;
  userId: string;
  consultantId: string;
  amountToman: number;
  method: PaymentMethod;
  status: "paid" | "pending" | "failed";
  trackingCode: string;
  createdAt: string;
  description: string;
}

export interface DatabaseSchema {
  settings: SiteSettings;
  branches: MilitaryBranch[];
  consultants: Consultant[];
  users: User[];
  notifications: NotificationItem[];
  announcements: ManagementAnnouncement[];
  messages: ChatMessage[];
  sessions: ConsultationSession[];
  payments: PaymentRecord[];
  adminCredentials: {
    username: string;
    passwordHash: string;
  };
}
