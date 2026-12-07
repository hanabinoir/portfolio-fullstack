import type { LanguageCode } from "@/types/api";
import { isLanguageCode } from "@/lib/i18n";

export const ADMIN_LANGUAGE_STORAGE_KEY = "portfolio-admin-language";

export function normalizeLanguageCode(value: string | undefined): LanguageCode {
  if (!value) {
    return "en";
  }
  if (isLanguageCode(value)) {
    return value;
  }

  const lowered = value.toLowerCase();
  if (lowered === "zh-hant-tw" || lowered === "zh-hk" || lowered === "zh_tw") {
    return "zh-TW";
  }

  return "en";
}

export function toApiLanguage(code: LanguageCode): string {
  return code;
}

export function fromApiLanguage(code: string): LanguageCode {
  return normalizeLanguageCode(code);
}

export function readStoredAdminLanguage(): LanguageCode {
  if (typeof window === "undefined") {
    return "en";
  }

  try {
    const stored = window.localStorage?.getItem(ADMIN_LANGUAGE_STORAGE_KEY) ?? undefined;
    if (stored) {
      return normalizeLanguageCode(stored);
    }
  } catch {
    return "en";
  }

  const fromQuery = new URLSearchParams(window.location.search).get("lang") ?? undefined;
  return normalizeLanguageCode(fromQuery);
}

export function storeAdminLanguage(code: LanguageCode): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage?.setItem(ADMIN_LANGUAGE_STORAGE_KEY, code);
  } catch {
    // ignore unavailable storage (private mode, test environments)
  }
}

export function withAdminLang(path: string, lang: LanguageCode): string {
  const separator = path.includes("?") ? "&" : "?";
  return `${path}${separator}lang=${encodeURIComponent(toApiLanguage(lang))}`;
}