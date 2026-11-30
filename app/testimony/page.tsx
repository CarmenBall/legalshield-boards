"use client";

import { useState } from "react";
import Link from "next/link";
import { Language } from "@/types";
import { LanguageToggle } from "@/components/language-toggle";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Shield, ArrowLeft, CheckCircle, Loader2 } from "lucide-react";

const COPY = {
  en: {
    back: "Back to boards",
    heading: "Share Your Testimony",
    intro: "Your story can encourage someone else. Everything you send is reviewed before it is ever shared, and nothing is posted without your permission.",
    kindLabel: "What kind of story is this?",
    member: "A member story (how LegalShield or IDShield helped)",
    business: "A business story (my experience as an associate)",
    nameLabel: "Your name (how you want it shown)",
    contactLabel: "Phone or email (optional, so we can follow up)",
    messageLabel: "Your story",
    messageHint: "A few honest sentences is plenty. Please do not include income amounts or promises of earnings.",
    permission: "I give permission to use my story and name (after review) in team materials.",
    submit: "Submit My Testimony",
    submitting: "Sending...",
    thanksTitle: "Thank you!",
    thanksBody: "We received your story. It will be reviewed before anything is shared.",
    another: "Share another",
    errorGeneric: "Something went wrong. Please try again.",
    chars: "characters",
  },
  es: {
    back: "Volver a los tableros",
    heading: "Comparte Tu Testimonio",
    intro: "Tu historia puede animar a alguien más. Todo lo que envíes se revisa antes de compartirse, y nada se publica sin tu permiso.",
    kindLabel: "¿Qué tipo de historia es?",
    member: "Historia de miembro (cómo ayudó LegalShield o IDShield)",
    business: "Historia de negocio (mi experiencia como asociado/a)",
    nameLabel: "Tu nombre (como quieres que aparezca)",
    contactLabel: "Teléfono o correo (opcional, para dar seguimiento)",
    messageLabel: "Tu historia",
    messageHint: "Unas cuantas frases honestas bastan. Por favor no incluyas cantidades de ingresos ni promesas de ganancias.",
    permission: "Doy permiso para usar mi historia y mi nombre (después de la revisión) en materiales del equipo.",
    submit: "Enviar Mi Testimonio",
    submitting: "Enviando...",
    thanksTitle: "¡Gracias!",
    thanksBody: "Recibimos tu historia. Se revisará antes de compartir cualquier cosa.",
    another: "Compartir otra",
    errorGeneric: "Algo salió mal. Por favor intenta de nuevo.",
    chars: "caracteres",
  },
};

export default function TestimonyPage() {
  const [language, setLanguage] = useState<Language>("en");
  const [kind, setKind] = useState<"member" | "business" | "">("");
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [message, setMessage] = useState("");
  const [permission, setPermission] = useState(false);
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "done" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const t = COPY[language];

  const reset = () => {
    setKind("");
    setMessage("");
    setPermission(false);
    setStatus("idle");
    setErrorMsg("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("submitting");
    setErrorMsg("");
    try {
      const res = await fetch("/api/testimonies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, name, contact, message, permission, website }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setErrorMsg(typeof data.error === "string" ? data.error : t.errorGeneric);
        setStatus("error");
        return;
      }
      setStatus("done");
    } catch {
      setErrorMsg(t.errorGeneric);
      setStatus("error");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-background/95 px-6 py-4">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            <span className="text-sm font-semibold text-muted-foreground">CMBSuccess Boards</span>
          </div>
          <LanguageToggle language={language} onChange={setLanguage} />
        </div>
      </header>

      <div className="mx-auto max-w-2xl space-y-6 px-6 py-8">
        <Button variant="ghost" size="sm" asChild className="-ml-3 gap-1.5">
          <Link href="/">
            <ArrowLeft className="h-3.5 w-3.5" />
            {t.back}
          </Link>
        </Button>

        <div>
          <h1 className="text-2xl font-bold">{t.heading}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t.intro}</p>
        </div>

        {status === "done" ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
              <CheckCircle className="h-10 w-10 text-green-600" />
              <h2 className="text-xl font-bold">{t.thanksTitle}</h2>
              <p className="text-sm text-muted-foreground">{t.thanksBody}</p>
              <Button variant="outline" onClick={reset}>
                {t.another}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="p-5">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <Label>{t.kindLabel}</Label>
                  <div className="flex flex-col gap-2">
                    {(["member", "business"] as const).map((k) => (
                      <button
                        type="button"
                        key={k}
                        onClick={() => setKind(k)}
                        className={`rounded-lg border px-3 py-2 text-left text-sm transition-colors ${
                          kind === k ? "border-primary bg-primary/10 font-medium" : "hover:bg-accent"
                        }`}
                      >
                        {t[k]}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="t-name">{t.nameLabel}</Label>
                  <Input id="t-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={100} required />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="t-contact">{t.contactLabel}</Label>
                  <Input id="t-contact" value={contact} onChange={(e) => setContact(e.target.value)} maxLength={200} />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="t-message">{t.messageLabel}</Label>
                  <textarea
                    id="t-message"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={6}
                    maxLength={2000}
                    required
                    className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  />
                  <p className="text-xs text-muted-foreground">
                    {t.messageHint} ({message.length}/2000 {t.chars})
                  </p>
                </div>

                {/* Hidden spam trap */}
                <div aria-hidden="true" className="absolute left-[-9999px] h-0 w-0 overflow-hidden">
                  <label htmlFor="t-website">Website</label>
                  <input id="t-website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
                </div>

                <label className="flex items-start gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={permission}
                    onChange={(e) => setPermission(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-primary"
                  />
                  <span>{t.permission}</span>
                </label>

                {status === "error" && <p className="text-sm text-destructive">{errorMsg}</p>}

                <Button type="submit" className="w-full" disabled={status === "submitting" || !kind || !permission}>
                  {status === "submitting" ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {t.submitting}
                    </>
                  ) : (
                    t.submit
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
