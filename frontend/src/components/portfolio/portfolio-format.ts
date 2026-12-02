import type { LanguageCode, SkillDomain, SkillProficiency } from "@/types/api";
import { localeTags } from "@/lib/i18n";

export const skillDomainOrder: SkillDomain[] = [
  "ios",
  "android",
  "frontend",
  "backend",
  "cross_platform",
];

export const skillKindOrder = [
  "language",
  "framework",
  "tool",
  "database",
  "cloud",
  "os",
  "other",
] as const;

export const roleSkillDomains: Record<string, SkillDomain[]> = {
  mobile: ["ios", "android", "cross_platform"],
  web: ["frontend", "backend", "cross_platform"],
};

/** API skills omit domain until the backend exposes it; map known slugs from seed data. */
export const skillSlugDomains: Record<string, SkillDomain> = {
  "android-studio": "android",
  android: "android",
  avfoundation: "ios",
  "aws-ecr": "backend",
  aspnet: "backend",
  c: "backend",
  dagger: "android",
  datagramsocket: "android",
  docker: "backend",
  expressjs: "backend",
  "firebase-crashlytics": "backend",
  gitlab: "backend",
  hilt: "android",
  html: "frontend",
  iis: "backend",
  ios: "ios",
  java: "backend",
  javascript: "frontend",
  "jetpack-compose": "android",
  kotlin: "android",
  laravel: "backend",
  mysql: "backend",
  "objective-c": "ios",
  php: "backend",
  reactjs: "frontend",
  redis: "backend",
  retrofit: "android",
  rxswift: "ios",
  sass: "frontend",
  sql: "backend",
  swagger: "backend",
  swift: "ios",
  swiftui: "ios",
  "text-to-speech": "ios",
  uikit: "ios",
  vuejs: "frontend",
  "wear-os": "android",
  websocket: "frontend",
  wkwebview: "ios",
  xcode: "ios",
};

export function resolveSkillDomain(skill: {
  domain?: SkillDomain;
  slug: string;
}): SkillDomain | undefined {
  return skill.domain ?? skillSlugDomains[skill.slug];
}

export const skillDomainLabels: Record<LanguageCode, Record<SkillDomain, string>> =
  {
    en: {
      ios: "iOS",
      android: "Android",
      frontend: "Frontend",
      backend: "Backend",
      cross_platform: "Cross-platform",
    },
    ja: {
      ios: "iOS",
      android: "Android",
      frontend: "フロントエンド",
      backend: "バックエンド",
      cross_platform: "クロスプラットフォーム",
    },
    "zh-Hant-TW": {
      ios: "iOS",
      android: "Android",
      frontend: "前端",
      backend: "後端",
      cross_platform: "跨平台",
    },
    ko: {
      ios: "iOS",
      android: "Android",
      frontend: "프론트엔드",
      backend: "백엔드",
      cross_platform: "크로스 플랫폼",
    },
  };

export const skillProficiencyLabels: Record<
  LanguageCode,
  Record<SkillProficiency, string>
> = {
  en: {
    beginner: "Learning",
    intermediate: "Intermediate",
    expert: "Expert",
  },
  ja: {
    beginner: "学習中",
    intermediate: "実務可",
    expert: "エキスパート",
  },
  "zh-Hant-TW": {
    beginner: "學習中",
    intermediate: "熟練",
    expert: "專家",
  },
  ko: {
    beginner: "학습 중",
    intermediate: "실무 가능",
    expert: "전문가",
  },
};

export const skillCategoryLabels: Record<
  LanguageCode,
  Record<string, string>
> = {
  en: {
    language: "Languages",
    framework: "Frameworks",
    tool: "Tools",
    os: "Operating systems",
    cloud: "Cloud",
    database: "Databases",
    other: "Other",
  },
  ja: {
    language: "プログラミング言語",
    framework: "フレームワーク",
    tool: "ツール",
    os: "オペレーティングシステム",
    cloud: "クラウド",
    database: "データベース",
    other: "その他",
  },
  "zh-Hant-TW": {
    language: "程式語言",
    framework: "框架",
    tool: "工具",
    os: "作業系統",
    cloud: "雲端",
    database: "資料庫",
    other: "其他",
  },
  ko: {
    language: "언어",
    framework: "프레임워크",
    tool: "도구",
    os: "운영 체제",
    cloud: "클라우드",
    database: "데이터베이스",
    other: "기타",
  },
};

export function formatDate(value: string, locale: LanguageCode): string {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(localeTags[locale], {
    year: "numeric",
    month: "short",
  }).format(date);
}

export function formatDuration(months: number, locale: LanguageCode): string {
  const years = Math.floor(months / 12);
  const remainingMonths = months % 12;
  const parts: string[] = [];

  if (years > 0) {
    parts.push(
      locale === "ja"
        ? `${years}年`
        : locale === "zh-Hant-TW"
          ? `${years} 年`
          : locale === "ko"
            ? `${years}년`
            : `${years} yr`,
    );
  }
  if (remainingMonths > 0) {
    parts.push(
      locale === "ja"
        ? `${remainingMonths}か月`
        : locale === "zh-Hant-TW"
          ? `${remainingMonths} 個月`
          : locale === "ko"
            ? `${remainingMonths}개월`
            : `${remainingMonths} mo`,
    );
  }

  return parts.join(" ");
}