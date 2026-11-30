"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Language } from "@/types";
import { LanguageToggle } from "@/components/language-toggle";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Shield, ArrowLeft, Target, Trash2 } from "lucide-react";

const STORAGE_KEY = "cmbsuccess-boards:goals:v1";

interface Entry {
  id: string;
  date: string;
  note: string;
  points: number;
}

interface Saved {
  month: string;
  target: number;
  entries: Entry[];
}

function monthKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function todayStr(d: Date): string {
  return `${monthKey(d)}-${String(d.getDate()).padStart(2, "0")}`;
}

const COPY = {
  en: {
    back: "Back to boards",
    heading: "Monthly Goal Tracker",
    intro: "Track your points toward your monthly goal, like the 150-point Performance Club target.",
    note: "Enter the points exactly as your official LegalShield back office shows them. This tracker does not decide point values for you.",
    goal: "Monthly goal (points)",
    earned: "Earned",
    left: "Still needed",
    days: "Days left (including today)",
    perDay: "Points per day to finish",
    reached: "Goal reached — great work!",
    addHeading: "Log points",
    points: "Points",
    what: "What was it? (optional)",
    add: "Add",
    logHeading: "This month's log",
    empty: "Nothing logged yet this month.",
    remove: "Remove",
    saved: "Saved only on this device. Starts fresh each new month.",
  },
  es: {
    back: "Volver a los tableros",
    heading: "Rastreador de Meta Mensual",
    intro: "Sigue tus puntos hacia tu meta mensual, como la meta de 150 puntos del Club de Desempeño.",
    note: "Ingresa los puntos tal como los muestra tu oficina virtual oficial de LegalShield. Este rastreador no decide los valores de los puntos por ti.",
    goal: "Meta mensual (puntos)",
    earned: "Ganados",
    left: "Faltan",
    days: "Días restantes (incluyendo hoy)",
    perDay: "Puntos por día para lograrlo",
    reached: "Meta lograda — ¡excelente trabajo!",
    addHeading: "Registrar puntos",
    points: "Puntos",
    what: "¿Qué fue? (opcional)",
    add: "Agregar",
    logHeading: "Registro de este mes",
    empty: "Aún no hay nada registrado este mes.",
    remove: "Quitar",
    saved: "Se guarda solo en este dispositivo. Empieza de nuevo cada mes.",
  },
};

export default function GoalsPage() {
  const [language, setLanguage] = useState<Language>("en");
  const [mounted, setMounted] = useState(false);
  const [target, setTarget] = useState(150);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [points, setPoints] = useState("");
  const [note, setNote] = useState("");

  const now = new Date();
  const month = monthKey(now);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as Saved;
        setTarget(saved.target || 150);
        setEntries(saved.month === monthKey(new Date()) ? saved.entries : []);
      }
    } catch {}
    setMounted(true);
  }, []);

  const persist = (nextTarget: number, nextEntries: Entry[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ month, target: nextTarget, entries: nextEntries } as Saved));
    } catch {}
  };

  const addEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const value = Number(points);
    if (!Number.isFinite(value) || value <= 0) return;
    const entry: Entry = { id: `${Date.now()}`, date: todayStr(new Date()), note: note.trim(), points: value };
    const next = [entry, ...entries];
    setEntries(next);
    persist(target, next);
    setPoints("");
    setNote("");
  };

  const removeEntry = (id: string) => {
    const next = entries.filter((x) => x.id !== id);
    setEntries(next);
    persist(target, next);
  };

  const changeTarget = (value: string) => {
    const n = Number(value);
    const safe = Number.isFinite(n) && n > 0 ? n : 150;
    setTarget(safe);
    persist(safe, entries);
  };

  const t = COPY[language];
  const earned = mounted ? entries.reduce((sum, x) => sum + x.points, 0) : 0;
  const remaining = Math.max(0, target - earned);
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const daysLeft = Math.max(1, daysInMonth - now.getDate() + 1);
  const perDay = Math.ceil((remaining / daysLeft) * 10) / 10;
  const pct = Math.min(100, Math.round((earned / target) * 100));
  const reached = earned >= target;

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
          <h1 className="flex items-center gap-2 text-2xl font-bold">
            <Target className="h-6 w-6" />
            {t.heading}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{t.intro}</p>
          <p className="mt-2 rounded-md bg-muted/50 p-3 text-xs text-muted-foreground">{t.note}</p>
        </div>

        <Card>
          <CardContent className="space-y-4 p-5">
            <div className="space-y-1.5">
              <Label htmlFor="goal">{t.goal}</Label>
              <Input id="goal" type="number" inputMode="numeric" min={1} value={target} onChange={(e) => changeTarget(e.target.value)} className="max-w-[140px]" />
            </div>

            <div>
              <div className="mb-1 flex items-end justify-between">
                <span className="text-3xl font-black">{earned}</span>
                <span className="text-sm text-muted-foreground">/ {target} ({pct}%)</span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-secondary">
                <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${pct}%` }} />
              </div>
            </div>

            {reached ? (
              <p className="text-sm font-medium">{t.reached}</p>
            ) : (
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="rounded-md bg-muted/40 p-2">
                  <p className="text-lg font-bold">{remaining}</p>
                  <p className="text-[11px] text-muted-foreground">{t.left}</p>
                </div>
                <div className="rounded-md bg-muted/40 p-2">
                  <p className="text-lg font-bold">{daysLeft}</p>
                  <p className="text-[11px] text-muted-foreground">{t.days}</p>
                </div>
                <div className="rounded-md bg-muted/40 p-2">
                  <p className="text-lg font-bold">{perDay}</p>
                  <p className="text-[11px] text-muted-foreground">{t.perDay}</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-3 p-5">
            <h2 className="text-sm font-semibold">{t.addHeading}</h2>
            <form onSubmit={addEntry} className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="space-y-1.5 sm:w-28">
                <Label htmlFor="pts">{t.points}</Label>
                <Input id="pts" type="number" inputMode="decimal" min={0} step="any" value={points} onChange={(e) => setPoints(e.target.value)} required />
              </div>
              <div className="flex-1 space-y-1.5">
                <Label htmlFor="what">{t.what}</Label>
                <Input id="what" value={note} onChange={(e) => setNote(e.target.value)} maxLength={120} />
              </div>
              <Button type="submit">{t.add}</Button>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-2">
          <h2 className="text-sm font-semibold">{t.logHeading}</h2>
          {mounted && entries.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t.empty}</p>
          ) : (
            entries.map((x) => (
              <div key={x.id} className="flex items-center justify-between gap-3 rounded-md border px-3 py-2 text-sm">
                <div className="min-w-0">
                  <span className="font-semibold">+{x.points}</span>
                  <span className="ml-2 text-muted-foreground">{x.date}</span>
                  {x.note && <span className="ml-2">{x.note}</span>}
                </div>
                <button type="button" onClick={() => removeEntry(x.id)} aria-label={t.remove} className="shrink-0 rounded-full p-1.5 text-muted-foreground hover:bg-accent">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))
          )}
        </div>

        <p className="text-xs text-muted-foreground">{t.saved}</p>
      </div>
    </div>
  );
}
