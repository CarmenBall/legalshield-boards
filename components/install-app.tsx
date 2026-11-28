"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Smartphone, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

type Lang = "en" | "es";
type Platform = "ios" | "android";

const SESSION_KEY = "cmbsuccess-boards:install-hidden";

const COPY = {
  en: {
    button: "Add to Home Screen",
    title: "Add CMB Boards to your Home Screen",
    intro: "Open this site like an app, with one tap from your phone.",
    iphone: "iPhone / iPad",
    android: "Android",
    iosSteps: [
      "Open this page in Safari (not inside Facebook, Messenger, or another app).",
      "Tap the Share button (the square with an arrow pointing up) at the bottom of the screen.",
      "Scroll down and tap \"Add to Home Screen\".",
      "Tap \"Add\" in the top-right corner. The CMB Boards icon now appears on your Home Screen.",
    ],
    iosNote: "Opened this from Facebook or a text? Tap the \"...\" or compass icon and choose \"Open in Safari\" first.",
    androidSteps: [
      "Open this page in Chrome.",
      "Tap the three-dot menu (⋮) in the top-right corner.",
      "Tap \"Add to Home screen\" or \"Install app\".",
      "Tap \"Install\" or \"Add\". The CMB Boards icon now appears on your Home Screen.",
    ],
    androidNote: "Opened this from Facebook or a text? Tap the menu and choose \"Open in Chrome\" first.",
    close: "Got it",
  },
  es: {
    button: "Agregar a Inicio",
    title: "Agrega CMB Boards a tu pantalla de inicio",
    intro: "Abre este sitio como una app, con un toque desde tu teléfono.",
    iphone: "iPhone / iPad",
    android: "Android",
    iosSteps: [
      "Abre esta página en Safari (no dentro de Facebook, Messenger u otra app).",
      "Toca el botón Compartir (el cuadro con una flecha hacia arriba) en la parte inferior de la pantalla.",
      "Desplázate hacia abajo y toca \"Agregar a pantalla de inicio\".",
      "Toca \"Agregar\" en la esquina superior derecha. El ícono de CMB Boards aparecerá en tu pantalla de inicio.",
    ],
    iosNote: "¿Abriste esto desde Facebook o un mensaje? Toca el \"...\" o el ícono de brújula y elige \"Abrir en Safari\" primero.",
    androidSteps: [
      "Abre esta página en Chrome.",
      "Toca el menú de tres puntos (⋮) en la esquina superior derecha.",
      "Toca \"Agregar a la pantalla de inicio\" o \"Instalar app\".",
      "Toca \"Instalar\" o \"Agregar\". El ícono de CMB Boards aparecerá en tu pantalla de inicio.",
    ],
    androidNote: "¿Abriste esto desde Facebook o un mensaje? Toca el menú y elige \"Abrir en Chrome\" primero.",
    close: "Entendido",
  },
};

export function InstallApp() {
  const pathname = usePathname();
  const [ready, setReady] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState<Lang>("en");
  const [platform, setPlatform] = useState<Platform>("android");
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const nav = navigator as Navigator & { standalone?: boolean };
    const standalone = window.matchMedia("(display-mode: standalone)").matches || nav.standalone === true;
    if (standalone) return;

    const ua = navigator.userAgent;
    const isIos = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const isMobile = isIos || /android/i.test(ua);
    if (!isMobile) return;

    setPlatform(isIos ? "ios" : "android");
    setLang(navigator.language && navigator.language.toLowerCase().startsWith("es") ? "es" : "en");
    try {
      setHidden(sessionStorage.getItem(SESSION_KEY) === "1");
    } catch {}
    setReady(true);

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => setReady(false);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  // Only on the team home page, never on public prospect pages
  if (pathname !== "/" || !ready || hidden) return null;

  const t = COPY[lang];

  const handleClick = async () => {
    if (deferred) {
      try {
        await deferred.prompt();
        await deferred.userChoice;
      } catch {}
      setDeferred(null);
      return;
    }
    setOpen(true);
  };

  const hide = () => {
    setHidden(true);
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {}
  };

  const steps = platform === "ios" ? t.iosSteps : t.androidSteps;
  const note = platform === "ios" ? t.iosNote : t.androidNote;

  return (
    <>
      <div className="fixed bottom-4 right-4 z-40 flex items-center gap-1 rounded-full border bg-background py-1 pl-1 pr-1 shadow-lg">
        <Button size="sm" onClick={handleClick} className="gap-1.5 rounded-full">
          <Smartphone className="h-3.5 w-3.5" />
          {t.button}
        </Button>
        <button type="button" onClick={hide} aria-label="Hide" className="rounded-full p-1.5 text-muted-foreground hover:bg-accent">
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 sm:items-center"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-md space-y-4 rounded-lg bg-background p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">{t.title}</h2>
                <p className="text-sm text-muted-foreground">{t.intro}</p>
              </div>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="rounded-full p-1.5 hover:bg-accent">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex gap-2">
              <Button size="sm" variant={platform === "ios" ? "default" : "outline"} onClick={() => setPlatform("ios")}>
                {t.iphone}
              </Button>
              <Button size="sm" variant={platform === "android" ? "default" : "outline"} onClick={() => setPlatform("android")}>
                {t.android}
              </Button>
              <div className="ml-auto flex gap-1">
                <Button size="sm" variant={lang === "en" ? "default" : "ghost"} onClick={() => setLang("en")}>EN</Button>
                <Button size="sm" variant={lang === "es" ? "default" : "ghost"} onClick={() => setLang("es")}>ES</Button>
              </div>
            </div>

            <ol className="list-decimal space-y-2 pl-5 text-sm">
              {steps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>

            <p className="rounded-md bg-muted/50 p-3 text-xs text-muted-foreground">{note}</p>

            <Button className="w-full" onClick={() => setOpen(false)}>
              {t.close}
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
