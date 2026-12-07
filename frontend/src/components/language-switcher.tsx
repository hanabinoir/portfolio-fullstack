"use client";

import Link from "next/link";

import { localeNames, messages } from "@/lib/i18n";
import type { LanguageCode } from "@/types/api";

const languages = Object.keys(localeNames) as LanguageCode[];

type LanguageSwitcherBaseProps = {
  locale: LanguageCode;
  ariaLabel?: string;
};

export type LanguageSwitcherLinkProps = LanguageSwitcherBaseProps & {
  variant: "link";
  pathname: string;
};

export type LanguageSwitcherButtonProps = LanguageSwitcherBaseProps & {
  variant: "button";
  onChange: (code: LanguageCode) => void;
};

export type LanguageSwitcherProps = LanguageSwitcherLinkProps | LanguageSwitcherButtonProps;

export function LanguageSwitcher(props: LanguageSwitcherProps) {
  const ariaLabel = props.ariaLabel ?? messages[props.locale].languageLabel;
  const shortNames = messages[props.locale].languageShortNames;

  return (
    <nav className="lang-switcher" aria-label={ariaLabel}>
      {languages.map((code) => {
        const isActive = code === props.locale;

        if (props.variant === "link") {
          const href =
            code === "en" ? props.pathname : `${props.pathname}?lang=${code}`;
          return (
            <Link
              key={code}
              href={href}
              aria-current={isActive ? "true" : undefined}
              aria-label={localeNames[code]}
            >
              {shortNames[code]}
            </Link>
          );
        }

        return (
          <button
            key={code}
            type="button"
            aria-current={isActive ? "true" : undefined}
            aria-label={localeNames[code]}
            onClick={() => {
              if (!isActive) {
                props.onChange(code);
              }
            }}
          >
            {shortNames[code]}
          </button>
        );
      })}
    </nav>
  );
}