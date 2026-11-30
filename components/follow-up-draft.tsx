"use client";

import { useState } from "react";
import { LeadRecord } from "@/lib/leads";
import { Button } from "@/components/ui/button";
import { Sparkles, Copy, Check, MessageSquare, Mail, MessageCircle } from "lucide-react";

type Lang = "en" | "es";
type Stage = "first" | "nudge1" | "video" | "nudge2" | "final" | "enrolled" | "later";

function stageFor(lead: LeadRecord): Stage {
  const status = lead.status.toLowerCase();
  if (status.includes("enroll")) return "enrolled";
  if (status.includes("not interested")) return "later";
  const touches = [lead.touchText1, lead.touchText2, lead.touchVideoSent, lead.touchText3, lead.touchText4, lead.touchText5].filter(Boolean).length;
  if (touches === 0) return "first";
  if (lead.touchVideoSent && touches <= 3) return "video";
  if (touches <= 2) return "nudge1";
  if (touches <= 4) return "nudge2";
  return "final";
}

const STAGE_LABEL: Record<Stage, { en: string; es: string }> = {
  first: { en: "First message", es: "Primer mensaje" },
  nudge1: { en: "Gentle follow-up", es: "Seguimiento amable" },
  video: { en: "Video follow-up", es: "Seguimiento del video" },
  nudge2: { en: "Check-in", es: "Revisión" },
  final: { en: "Last check-in", es: "Última revisión" },
  enrolled: { en: "Welcome", es: "Bienvenida" },
  later: { en: "Door stays open", es: "Puerta abierta" },
};

function buildMessage(stage: Stage, firstName: string, lang: Lang): string {
  const n = firstName.trim() || (lang === "en" ? "there" : "hola");
  if (lang === "es") {
    switch (stage) {
      case "first":
        return `¡Hola ${n}! Gracias por tu interés en aprender más sobre cómo proteger a tu familia legal y financieramente. Me encantaría compartirte un resumen rápido, sin ninguna presión. ¿Te funciona mejor en la mañana o en la tarde para una llamada corta esta semana?`;
      case "nudge1":
        return `Hola ${n}, solo dando seguimiento a mi mensaje anterior. Sin prisa — quería ver si tenías alguna pregunta, o si te gustaría que te envíe un resumen rápido.`;
      case "video":
        return `¡Hola ${n}! ¿Tuviste oportunidad de ver el video corto que te envié? Con gusto respondo cualquier pregunta o lo repasamos juntos en una llamada rápida.`;
      case "nudge2":
        return `Hola ${n}, te escribo de nuevo. Sé que la vida se pone ocupada. Si ahora no es buen momento, solo dímelo — y si todavía tienes curiosidad, con gusto agendamos una llamada rápida cuando te funcione.`;
      case "final":
        return `Hola ${n}, no quiero llenar tu bandeja de mensajes, así que esta es mi última revisión por ahora. Si algún día quieres platicarlo, mi puerta está abierta. ¡Te deseo lo mejor a ti y a tu familia!`;
      case "enrolled":
        return `¡Bienvenido/a, ${n}! 🎉 Gracias por confiar en mí. En breve te envío tus siguientes pasos — y escríbeme cuando tengas cualquier pregunta.`;
      case "later":
        return `Hola ${n}, gracias por avisarme — lo entiendo totalmente. Te escribiré de nuevo en unos meses, y si algo cambia antes, estoy a un mensaje de distancia.`;
    }
  }
  switch (stage) {
    case "first":
      return `Hi ${n}! Thanks for your interest in learning more about protecting your family legally and financially. I would love to share a quick overview — no pressure at all. Would mornings or evenings work better for a short call this week?`;
    case "nudge1":
      return `Hey ${n}, just following up on my last message! No rush at all — I wanted to see if you had any questions, or if you would like me to send a quick overview.`;
    case "video":
      return `Hi ${n}! Did you get a chance to watch the short video I sent? I am happy to answer any questions or walk you through it on a quick call.`;
    case "nudge2":
      return `Hi ${n}, checking in again. I know life gets busy! If now is not the right time, just let me know — and if you are still curious, I am glad to set up a quick call whenever works for you.`;
    case "final":
      return `Hi ${n}, I do not want to crowd your inbox, so this is my last check-in for now. If you ever want to talk it through, my door is open. Wishing you and your family all the best!`;
    case "enrolled":
      return `Welcome aboard, ${n}! 🎉 Thank you for trusting me with this. I will send over your next steps shortly — and please reach out any time you have a question.`;
    case "later":
      return `Hi ${n}, thanks for letting me know — totally understand. I will check back in a few months, and if anything changes before then, I am just a message away.`;
  }
}

function phoneDigits(phone: string): string {
  const d = phone.replace(/\D/g, "");
  return d.length === 10 ? `1${d}` : d;
}

export function FollowUpDraft({ lead }: { lead: LeadRecord }) {
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState<Lang>("en");
  const [text, setText] = useState("");
  const [copied, setCopied] = useState(false);

  const stage = stageFor(lead);

  const generate = (nextLang: Lang) => {
    setText(buildMessage(stage, lead.firstName, nextLang));
  };

  const toggleOpen = () => {
    if (!open) generate(lang);
    setOpen(!open);
  };

  const switchLang = (next: Lang) => {
    setLang(next);
    generate(next);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const body = encodeURIComponent(text);
  const digits = phoneDigits(lead.phone);

  return (
    <div className="space-y-2">
      <Button size="sm" variant="outline" onClick={toggleOpen} className="gap-1.5">
        <Sparkles className="h-3.5 w-3.5" />
        {open ? "Hide follow-up writer" : "Write my follow-up"}
      </Button>

      {open && (
        <div className="space-y-2 rounded-md border bg-muted/30 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-foreground">
              Suggested: {STAGE_LABEL[stage][lang]}
            </span>
            <div className="flex gap-1">
              <Button size="sm" variant={lang === "en" ? "default" : "outline"} onClick={() => switchLang("en")} className="h-7 px-2 text-xs">
                EN
              </Button>
              <Button size="sm" variant={lang === "es" ? "default" : "outline"} onClick={() => switchLang("es")} className="h-7 px-2 text-xs">
                ES
              </Button>
            </div>
          </div>

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={5}
            className="flex w-full rounded-md border border-input bg-background px-2 py-2 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />

          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant={copied ? "default" : "outline"} onClick={copy} className="h-8 gap-1.5 px-2.5 text-xs">
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied" : "Copy"}
            </Button>
            {digits && (
              <>
                <Button size="sm" variant="outline" asChild className="h-8 gap-1.5 px-2.5 text-xs">
                  <a href={`sms:${digits}?&body=${body}`}>
                    <MessageSquare className="h-3.5 w-3.5" />
                    Text
                  </a>
                </Button>
                <Button size="sm" variant="outline" asChild className="h-8 gap-1.5 px-2.5 text-xs">
                  <a href={`https://wa.me/${digits}?text=${body}`} target="_blank" rel="noopener noreferrer">
                    <MessageCircle className="h-3.5 w-3.5" />
                    WhatsApp
                  </a>
                </Button>
              </>
            )}
            {lead.email && (
              <Button size="sm" variant="outline" asChild className="h-8 gap-1.5 px-2.5 text-xs">
                <a href={`mailto:${lead.email}?subject=${encodeURIComponent(lang === "en" ? "Following up" : "Seguimiento")}&body=${body}`}>
                  <Mail className="h-3.5 w-3.5" />
                  Email
                </a>
              </Button>
            )}
          </div>

          <p className="text-[11px] text-muted-foreground">
            Picked from this lead&apos;s status and the touches you have checked off. Edit it to sound like you, then send. After sending, check off the matching touch above.
          </p>
        </div>
      )}
    </div>
  );
}
