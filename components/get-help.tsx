"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { LifeBuoy, X, MessageSquare, Mail, Phone } from "lucide-react";

// Change these three lines to change where help requests go.
const HELP_EMAIL = "CMBSuccessteam@gmail.com";
const HELP_PHONE_DISPLAY = "720-335-7053";
const HELP_PHONE_DIGITS = "+17203357053";

type Lang = "en" | "es";

const COPY = {
  en: {
    button: "Get Help",
    title: "Need a hand?",
    intro: "Pick the way that is easiest for you. Tell us what you were trying to do and what you saw.",
    text: "Text us",
    email: "Email us",
    call: "Call",
    subject: "Help with CMB Boards",
    body: "Hi, I need help with CMB Boards. Here is what happened: ",
    close: "Close",
  },
  es: {
    button: "Ayuda",
    title: "¿Necesitas ayuda?",
    intro: "Elige la forma más fácil para ti. Cuéntanos qué intentabas hacer y qué viste.",
    text: "Envíanos un mensaje",
    email: "Envíanos un correo",
    call: "Llamar",
    subject: "Ayuda con CMB Boards",
    body: "Hola, necesito ayuda con CMB Boards. Esto es lo que pasó: ",
    close: "Cerrar",
  },
};

export function GetHelp() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState<Lang>("en");

  useEffect(() => {
    setLang(navigator.language && navigator.language.toLowerCase().startsWith("es") ? "es" : "en");
  }, []);

  // Team pages only, never on public prospect pages
  if (pathname !== "/" && pathname !== "/start") return null;

  const t = COPY[lang];
  const body = encodeURIComponent(t.body);

  return (
    <>
      <div className="fixed bottom-4 left-4 z-40">
        <Button size="sm" variant="outline" onClick={() => setOpen(true)} className="gap-1.5 rounded-full bg-background shadow-lg">
          <LifeBuoy className="h-3.5 w-3.5" />
          {t.button}
        </Button>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 sm:items-center" onClick={() => setOpen(false)}>
          <div className="w-full max-w-sm space-y-4 rounded-lg bg-background p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">{t.title}</h2>
                <p className="text-sm text-muted-foreground">{t.intro}</p>
              </div>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="rounded-full p-1.5 hover:bg-accent">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-2">
              <Button asChild className="w-full justify-start gap-2">
                <a href={`sms:${HELP_PHONE_DIGITS}?&body=${body}`}>
                  <MessageSquare className="h-4 w-4" />
                  {t.text} ({HELP_PHONE_DISPLAY})
                </a>
              </Button>
              <Button asChild variant="outline" className="w-full justify-start gap-2">
                <a href={`mailto:${HELP_EMAIL}?subject=${encodeURIComponent(t.subject)}&body=${body}`}>
                  <Mail className="h-4 w-4" />
                  {t.email}
                </a>
              </Button>
              <Button asChild variant="outline" className="w-full justify-start gap-2">
                <a href={`tel:${HELP_PHONE_DIGITS}`}>
                  <Phone className="h-4 w-4" />
                  {t.call}
                </a>
              </Button>
            </div>

            <Button variant="ghost" className="w-full" onClick={() => setOpen(false)}>
              {t.close}
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
