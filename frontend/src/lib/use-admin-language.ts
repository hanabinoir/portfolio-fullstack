"use client";

import { useCallback, useEffect, useState } from "react";

import type { LanguageCode } from "@/types/api";
import { readStoredAdminLanguage, storeAdminLanguage } from "@/lib/language-code";

export function useAdminLanguage(): [LanguageCode, (code: LanguageCode) => void] {
  const [language, setLanguage] = useState<LanguageCode>("en");

  useEffect(() => {
    setLanguage(readStoredAdminLanguage());
  }, []);

  const setAdminLanguage = useCallback((code: LanguageCode) => {
    setLanguage(code);
    storeAdminLanguage(code);
  }, []);

  return [language, setAdminLanguage];
}