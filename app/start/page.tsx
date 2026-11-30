"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Language } from "@/types";
import { LanguageToggle } from "@/components/language-toggle";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Shield, ArrowLeft, CheckCircle2, Circle, ArrowRight } from "lucide-react";

const STORAGE_KEY = "cmbsuccess-boards:get-started:v1";

interface Step {
  id: string;
  en: { title: string; body: string };
  es: { title: string; body: string };
  href?: string;
  linkEn?: string;
  linkEs?: string;
}

const STEPS: Step[] = [
  {
    id: "links",
    en: {
      title: "Create your personal links",
      body: "Get your own Opportunity Page, VIP sign-up form, and PIN-protected Leads page. Every lead who signs up through your link is tagged with your name. Save your Leads link and PIN somewhere safe — they are only shown once.",
    },
    es: {
      title: "Crea tus enlaces personales",
      body: "Obtén tu propia Página de Oportunidad, formulario VIP y página de Leads protegida con PIN. Cada lead que se registre con tu enlace queda etiquetado con tu nombre. Guarda tu enlace de Leads y tu PIN en un lugar seguro — solo se muestran una vez.",
    },
    href: "/join",
    linkEn: "Get my links",
    linkEs: "Obtener mis enlaces",
  },
  {
    id: "why",
    en: {
      title: "Write your WHY",
      body: "In a few sentences, write why you started this business. Paste it into the Your Story box when you create your links so it shows on your personal Opportunity Page.",
    },
    es: {
      title: "Escribe tu POR QUÉ",
      body: "En unas pocas frases, escribe por qué empezaste este negocio. Pégalo en el cuadro Tu Historia al crear tus enlaces para que aparezca en tu Página de Oportunidad personal.",
    },
  },
  {
    id: "list",
    en: {
      title: "Build your prospect list",
      body: "Write down 20–30 people you already know. Do not decide for them who would or would not be interested — just list names.",
    },
    es: {
      title: "Haz tu lista de prospectos",
      body: "Escribe 20–30 personas que ya conoces. No decidas por ellos quién estaría o no interesado — solo anota los nombres.",
    },
  },
  {
    id: "scripts",
    en: {
      title: "Read the opening scripts",
      body: "On the main page, open Opening & Follow-Up Scripts and Objection Handling. Pick two or three that sound like you. Tap Copy on any card, switch English/Español at the top to match who you are messaging, and replace anything in [brackets] before you send. Treat each script as a starting point, not something to recite word for word.",
    },
    es: {
      title: "Lee los guiones de apertura",
      body: "En la página principal, abre Guiones de Apertura y Seguimiento y Manejo de Objeciones. Elige dos o tres que suenen como tú. Toca Copiar en cualquier tarjeta, cambia entre inglés/Español arriba según a quién le escribes, y reemplaza lo que esté en [corchetes] antes de enviar. Piensa en cada guion como un punto de partida, no algo para recitar palabra por palabra.",
    },
    href: "/",
    linkEn: "Open the boards",
    linkEs: "Abrir los tableros",
  },
  {
    id: "rules",
    en: {
      title: "Know the ground rules",
      body: "Before you post or message anyone: use only official LegalShield logos, colors and approved language. Never guarantee income or promise specific earnings — share real stories with context. Do not make legal claims beyond official materials. Not sure if something is okay? Send it to your sponsor before you publish it. It takes two minutes and protects you, the team and the company.",
    },
    es: {
      title: "Conoce las reglas básicas",
      body: "Antes de publicar o escribirle a alguien: usa solo logotipos, colores y lenguaje oficial y aprobado de LegalShield. Nunca garantices ingresos ni prometas ganancias específicas — comparte historias reales con contexto. No hagas afirmaciones legales más allá de los materiales oficiales. ¿No estás seguro/a si algo está bien? Envíaselo a tu patrocinador antes de publicarlo. Toma dos minutos y te protege a ti, al equipo y a la empresa.",
    },
  },
  {
    id: "first5",
    en: {
      title: "Send your first 5 messages",
      body: "Use the Text, WhatsApp, or Email buttons on any script to send it in seconds. Keep it in your own voice.",
    },
    es: {
      title: "Envía tus primeros 5 mensajes",
      body: "Usa los botones de Mensaje, WhatsApp o Correo en cualquier guion para enviarlo en segundos. Mantén tu propia voz.",
    },
  },
  {
    id: "zoom",
    en: {
      title: "Invite someone to a Zoom overview",
      body: "Share your VIP form link so interested people can reserve a seat for the next Zoom walkthrough.",
    },
    es: {
      title: "Invita a alguien a una presentación por Zoom",
      body: "Comparte el enlace de tu formulario VIP para que las personas interesadas reserven un lugar en la próxima presentación por Zoom.",
    },
  },
  {
    id: "tracker",
    en: {
      title: "Set up your income and expense tracker",
      body: "Download the private Excel tracker from the Income & Expense Tracker board and start logging from day one.",
    },
    es: {
      title: "Configura tu rastreador de ingresos y gastos",
      body: "Descarga el rastreador privado de Excel desde el tablero de Rastreador de Ingresos y Gastos y empieza a registrar desde el primer día.",
    },
  },
  {
    id: "home",
    en: {
      title: "Add this site to your Home Screen",
      body: "Tap the Add to Home Screen button on your phone so the boards are one tap away.",
    },
    es: {
      title: "Agrega este sitio a tu pantalla de inicio",
      body: "Toca el botón Agregar a Inicio en tu teléfono para tener los tableros a un toque.",
    },
  },
  {
    id: "checkin",
    en: {
      title: "Check in with your sponsor",
      body: "At the end of the week, share what worked, what did not, and what to adjust. Small steps every day beat big steps once in a while.",
    },
    es: {
      title: "Haz check-in con tu patrocinador",
      body: "Al final de la semana, comparte qué funcionó, qué no, y qué ajustar. Pequeños pasos cada día superan grandes pasos de vez en cuando.",
    },
  },
];

export default function GetStartedPage() {
  const [language, setLanguage] = useState<Language>("en");
  const [done, setDone] = useState<string[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setDone(JSON.parse(raw) as string[]);
    } catch {}
    setMounted(true);
  }, []);

  const toggle = (id: string) => {
    setDone((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const count = mounted ? done.length : 0;
  const pct = Math.round((count / STEPS.length) * 100);
  const firstOpen = STEPS.findIndex((s) => !done.includes(s.id));

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-background/95 px-6 py-4">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            <span className="text-sm font-semibold text-muted-foreground">CMBSuccess Boards</span>
          </div>
          <LanguageToggle language={language} onChange={setLanguage} />
        </div>
      </header>

      <div className="mx-auto max-w-3xl space-y-6 px-6 py-8">
        <Button variant="ghost" size="sm" asChild className="-ml-3 gap-1.5">
          <Link href="/">
            <ArrowLeft className="h-3.5 w-3.5" />
            {language === "en" ? "Back to boards" : "Volver a los tableros"}
          </Link>
        </Button>

        <div>
          <h1 className="text-2xl font-bold">
            {language === "en" ? "Get Started Right" : "Empieza Bien"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {language === "en"
              ? "Your first-week path, one step at a time. Check each step off as you finish it."
              : "Tu camino de la primera semana, un paso a la vez. Marca cada paso al terminarlo."}
          </p>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">
              {count}/{STEPS.length} {language === "en" ? "steps done" : "pasos completados"}
            </span>
            <span className="text-muted-foreground">{pct}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
            <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${pct}%` }} />
          </div>
          {count === STEPS.length && (
            <p className="text-sm font-medium">
              {language === "en"
                ? "You finished every step. Great start — keep going with your daily checklist on the main page!"
                : "Terminaste todos los pasos. ¡Gran comienzo — sigue con tu lista diaria en la página principal!"}
            </p>
          )}
        </div>

        <div className="space-y-3">
          {STEPS.map((step, i) => {
            const checked = mounted && done.includes(step.id);
            const isNext = mounted && i === firstOpen;
            const text = step[language];
            return (
              <Card key={step.id} className={isNext ? "border-primary" : ""}>
                <CardContent className="flex gap-3 p-4">
                  <button
                    type="button"
                    onClick={() => toggle(step.id)}
                    aria-label={checked ? "Mark not done" : "Mark done"}
                    className="mt-0.5 shrink-0"
                  >
                    {checked ? (
                      <CheckCircle2 className="h-5 w-5 text-primary" />
                    ) : (
                      <Circle className="h-5 w-5 text-muted-foreground" />
                    )}
                  </button>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <p className="text-sm font-semibold">
                      {i + 1}. {text.title}
                      {isNext && (
                        <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium">
                          {language === "en" ? "Next up" : "Sigue"}
                        </span>
                      )}
                    </p>
                    <p className={`text-sm leading-relaxed ${checked ? "text-muted-foreground line-through" : "text-muted-foreground"}`}>
                      {text.body}
                    </p>
                    {step.href && (
                      <Button size="sm" variant="outline" asChild className="mt-1 gap-1.5">
                        <Link href={step.href}>
                          {language === "en" ? step.linkEn : step.linkEs}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <p className="text-xs text-muted-foreground">
          {language === "en"
            ? "Your progress is saved only on this device."
            : "Tu progreso se guarda solo en este dispositivo."}
        </p>
      </div>
    </div>
  );
}
