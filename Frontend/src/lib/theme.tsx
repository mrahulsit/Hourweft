"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { api, getToken, AUTH_CHANGED_EVENT } from "@/lib/api";
import type { ThemePreference } from "@/lib/constants";

export type { ThemePreference };

type Theme = "light" | "dark";

interface ThemeContextValue {
  theme: ThemePreference;
  resolvedTheme: Theme;
  setTheme: (t: ThemePreference) => void;
  toggle: () => void;
  reapply: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "system",
  resolvedTheme: "light",
  setTheme: () => {},
  toggle: () => {},
  reapply: () => {},
});

export function useTheme() {
  return useContext(ThemeContext);
}

function systemTheme(): Theme {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function apply(theme: Theme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
}

function normalize(pref: string | null | undefined): ThemePreference {
  if (pref === "light" || pref === "dark" || pref === "system") return pref;
  return "system";
}

const STORAGE_KEY = "worklog_theme";

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemePreference>("system");
  const [resolvedTheme, setResolvedTheme] = useState<Theme>("light");
  const [session, setSession] = useState(0);

  const resolve = useCallback((pref: ThemePreference) => {
    const resolved = pref === "system" ? systemTheme() : pref;
    setResolvedTheme(resolved);
    apply(resolved);
  }, []);

  const setTheme = useCallback(
    (t: ThemePreference) => {
      setThemeState(t);
      resolve(t);
      window.localStorage.setItem(STORAGE_KEY, t);
      if (getToken()) {
        void api.settings.setTheme(t).catch(() => {});
      }
    },
    [resolve]
  );

  const toggle = useCallback(() => {
    const next: Theme = resolvedTheme === "dark" ? "light" : "dark";
    setTheme(next);
  }, [resolvedTheme, setTheme]);

  const reapply = useCallback(() => {
    resolve(theme);
  }, [theme, resolve]);

  const loadFromServer = useCallback(() => {
    if (!getToken()) return;
    void api.settings
      .get()
      .then(({ settings }) => {
        const pref = normalize(settings.theme);
        setThemeState(pref);
        resolve(pref);
        window.localStorage.setItem(STORAGE_KEY, pref);
      })
      .catch(() => {});
  }, [resolve]);

  useEffect(() => {
    loadFromServer();
  }, [session, loadFromServer]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      if (theme === "system") resolve("system");
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [theme, resolve]);

  useEffect(() => {
    const bump = () => setSession((s) => s + 1);
    const syncCrossTab = (e: StorageEvent) => {
      if (e.key === "worklog_token") bump();
    };
    window.addEventListener("storage", syncCrossTab);
    window.addEventListener(AUTH_CHANGED_EVENT, bump);
    return () => {
      window.removeEventListener("storage", syncCrossTab);
      window.removeEventListener(AUTH_CHANGED_EVENT, bump);
    };
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme, toggle, reapply }}>
      <script
        dangerouslySetInnerHTML={{
          __html: `(function(){try{if(window.location.pathname.indexOf('/login')===0){document.documentElement.classList.remove('dark');return;}var t=localStorage.getItem('worklog_theme');if(t==='light'){document.documentElement.classList.remove('dark');}else if(t==='dark'){document.documentElement.classList.add('dark');}else{var m=window.matchMedia('(prefers-color-scheme: dark)');if(m.matches){document.documentElement.classList.add('dark');}}window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change',function(e){if(window.location.pathname.indexOf('/login')===0)return;var t=localStorage.getItem('worklog_theme');if(t!=='light'&&t!=='dark'){if(e.matches){document.documentElement.classList.add('dark');}else{document.documentElement.classList.remove('dark');}}});}catch(err){}})();`,
        }}
      />
      {children}
    </ThemeContext.Provider>
  );
}
