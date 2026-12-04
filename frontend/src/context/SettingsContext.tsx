import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api } from "../lib/api";
import type { ApiResponse, PublicSettings } from "../types/api";

const DEFAULT_SETTINGS: PublicSettings = {
  companyName: "TechNova Solutions",
  legalName: "TechNova Solutions",
  tagline: "Software engineering for ambitious teams.",
  email: "",
  phone: "",
  whatsapp: "",
  address: "",
  logoUrl: "",
  faviconUrl: "",
  socialLinks: {},
  footerAbout:
    "We design and build web, mobile, cloud and AI solutions for organisations in India and around the world.",
  footerCopyright: "All rights reserved.",
  seoDefaultTitle: "TechNova Solutions | Custom Software, Web, Mobile & AI Development",
  seoDefaultDescription:
    "TechNova Solutions is a software development agency building custom web, mobile, cloud and AI-powered solutions for businesses in India and worldwide.",
  seoOgImageUrl: "",
  businessHours: "Monday to Friday, 9:00 to 18:00 IST",
  legalLastUpdated: "",
};

interface SettingsContextValue {
  settings: PublicSettings;
  loading: boolean;
  refresh: () => Promise<void>;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<PublicSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const response = await api.get<ApiResponse<PublicSettings>>("/settings/public");
      setSettings({ ...DEFAULT_SETTINGS, ...response.data.data });
    } catch {
      setSettings(DEFAULT_SETTINGS);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const value = useMemo(() => ({ settings, loading, refresh }), [settings, loading, refresh]);

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error("useSettings must be used inside SettingsProvider");
  }
  return context;
}
