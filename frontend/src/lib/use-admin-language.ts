"use client";

import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import type { LanguageCode } from "@/types/api";
import { readStoredAdminLanguage, storeAdminLanguage } from "@/lib/language-code";

type BeforeAdminLanguageChangeHandler = (
  from: LanguageCode,
  to: LanguageCode,
) => void;

type AdminLanguageContextValue = {
  language: LanguageCode;
  setLanguage: (code: LanguageCode) => void;
  registerBeforeLanguageChange: (handler: BeforeAdminLanguageChangeHandler) => () => void;
};

const AdminLanguageContext = createContext<AdminLanguageContextValue | null>(null);

export function AdminLanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<LanguageCode>("en");
  const beforeChangeHandlers = useRef(new Set<BeforeAdminLanguageChangeHandler>());

  useEffect(() => {
    setLanguageState(readStoredAdminLanguage());
  }, []);

  const registerBeforeLanguageChange = useCallback(
    (handler: BeforeAdminLanguageChangeHandler) => {
      beforeChangeHandlers.current.add(handler);
      return () => {
        beforeChangeHandlers.current.delete(handler);
      };
    },
    [],
  );

  const setLanguage = useCallback((code: LanguageCode) => {
    setLanguageState((current) => {
      if (current === code) {
        return current;
      }
      beforeChangeHandlers.current.forEach((handler) => handler(current, code));
      storeAdminLanguage(code);
      return code;
    });
  }, []);

  const value: AdminLanguageContextValue = {
    language,
    setLanguage,
    registerBeforeLanguageChange,
  };

  return createElement(AdminLanguageContext.Provider, { value }, children);
}

export function useAdminLanguage(): [LanguageCode, (code: LanguageCode) => void] {
  const context = useContext(AdminLanguageContext);
  if (!context) {
    throw new Error("useAdminLanguage must be used within AdminLanguageProvider");
  }

  return [context.language, context.setLanguage];
}

export function useBeforeAdminLanguageChange(
  handler: BeforeAdminLanguageChangeHandler,
): void {
  const context = useContext(AdminLanguageContext);
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    if (!context) {
      return;
    }

    return context.registerBeforeLanguageChange((from, to) => {
      handlerRef.current(from, to);
    });
  }, [context]);
}