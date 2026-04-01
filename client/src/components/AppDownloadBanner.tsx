import { useState, useEffect } from "react";
import { X, Download } from "lucide-react";
import { Settings } from "@/lib/firestore";
import logoIcon from "@assets/adaptive-icon_(1)_1774767200487.png";

const STORAGE_KEY = "idz_app_banner_closed";
const DEFAULT_APK_URL = "https://github.com/shekhar9199/iDigitalZone_Apk/releases/download/v1.0.0/iDigitalZone.apk";

export default function AppDownloadBanner() {
  const [visible, setVisible] = useState(false);
  const [closing, setClosing] = useState(false);
  const [apkUrl, setApkUrl] = useState(DEFAULT_APK_URL);

  useEffect(() => {
    if (localStorage.getItem(STORAGE_KEY) === "true") return;

    Settings.getApkUrl()
      .then((url) => { if (url) setApkUrl(url); })
      .catch(() => {});

    const timer = setTimeout(() => setVisible(true), 1500);
    return () => clearTimeout(timer);
  }, []);

  const handleClose = () => {
    setClosing(true);
    setTimeout(() => {
      setVisible(false);
      localStorage.setItem(STORAGE_KEY, "true");
    }, 300);
  };

  if (!visible) return null;

  return (
    <div
      className={`fixed bottom-4 left-4 right-4 md:left-auto md:right-6 md:bottom-6 md:max-w-md z-50 transition-all duration-300 ${
        closing ? "opacity-0 translate-y-4" : "opacity-100 translate-y-0 animate-slide-up-banner"
      }`}
      data-testid="floating-app-banner"
    >
      <div
        className="relative rounded-2xl p-4 sm:p-5 flex items-center gap-4"
        style={{
          background: "linear-gradient(135deg, rgba(15,23,42,0.95) 0%, rgba(15,23,42,0.9) 100%)",
          border: "1px solid rgba(20,184,166,0.15)",
          boxShadow: "0 8px 32px rgba(0,0,0,0.4), 0 0 40px rgba(20,184,166,0.06), inset 0 1px 0 rgba(255,255,255,0.04)",
          backdropFilter: "blur(20px)",
        }}
      >
        <button
          onClick={handleClose}
          className="absolute top-2.5 right-2.5 w-6 h-6 flex items-center justify-center rounded-full text-slate-500 hover:text-slate-300 hover:bg-white/5 transition-colors"
          data-testid="banner-close"
          aria-label="Close banner"
        >
          <X className="h-3.5 w-3.5" />
        </button>

        <div
          className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl flex items-center justify-center shrink-0"
          style={{
            background: "linear-gradient(135deg, rgba(20,184,166,0.15), rgba(6,182,212,0.08))",
            border: "1px solid rgba(20,184,166,0.12)",
            boxShadow: "0 0 20px rgba(20,184,166,0.08)",
          }}
        >
          <img src={logoIcon} alt="IDZ" className="h-8 w-8 sm:h-9 sm:w-9 object-contain" />
        </div>

        <div className="flex-1 min-w-0 pr-4">
          <h4 className="text-sm sm:text-base font-bold text-white leading-tight" style={{ letterSpacing: "-0.01em" }}>
            Download IDZ App
          </h4>
          <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5 leading-snug">
            Get faster access with our Android app
          </p>
        </div>

        <a
          href={apkUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 h-9 sm:h-10 px-4 sm:px-5 rounded-xl font-semibold text-xs sm:text-sm flex items-center gap-1.5 transition-all duration-200 text-white"
          style={{
            background: "linear-gradient(135deg, #14b8a6, #06b6d4)",
            boxShadow: "0 4px 16px rgba(20,184,166,0.3)",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.boxShadow = "0 6px 24px rgba(20,184,166,0.45)";
            (e.currentTarget as HTMLElement).style.transform = "translateY(-1px)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.boxShadow = "0 4px 16px rgba(20,184,166,0.3)";
            (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
          }}
          data-testid="banner-download-apk"
        >
          <Download className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Download</span>
          <span className="sm:hidden">APK</span>
        </a>
      </div>
    </div>
  );
}
