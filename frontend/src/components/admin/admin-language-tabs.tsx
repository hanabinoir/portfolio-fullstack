import type { LanguageCode } from "@/types/api";
import { localeNames } from "@/lib/i18n";

const adminLanguages = Object.keys(localeNames) as LanguageCode[];

export function AdminLanguageTabs({
  language,
  onChange,
}: {
  language: LanguageCode;
  onChange: (code: LanguageCode) => void;
}) {
  return (
    <div
      role="tablist"
      aria-label="Content language"
      style={{ display: "flex", flexWrap: "wrap", gap: 8 }}
    >
      {adminLanguages.map((code) => {
        const isActive = code === language;
        return (
          <button
            key={code}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(code)}
            style={{
              padding: "8px 12px",
              borderRadius: 10,
              border: `1px solid ${isActive ? "#60a5fa" : "rgba(148, 163, 184, 0.3)"}`,
              background: isActive ? "rgba(37, 99, 235, 0.2)" : "transparent",
              color: isActive ? "#eff6ff" : "#cbd5e1",
              fontWeight: isActive ? 700 : 500,
              cursor: "pointer",
            }}
          >
            {localeNames[code]}
          </button>
        );
      })}
    </div>
  );
}