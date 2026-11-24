import type { LanguageCode } from "@/types/api";
import { localeTags } from "@/lib/i18n";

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