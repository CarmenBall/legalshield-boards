"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Language } from "@/types";
import { CheckCircle2, Circle, Flame, ChevronDown, ChevronUp } from "lucide-react";

const STORAGE_KEY = "cmbsuccess-boards:daily-checklist:v1";

const TASKS = [
  { id: "post", en: "Post or share one piece of content", es: "Publica o comparte una pieza de contenido" },
  { id: "reach", en: "Reach out to 5 new people", es: "Contacta a 5 personas nuevas" },
  { id: "followup", en: "Follow up with 3 leads", es: "Da seguimiento a 3 leads" },
  { id: "invite", en: "Invite someone to a Zoom or event", es: "Invita a alguien a un Zoom o evento" },
  { id: "grow", en: "15 minutes of personal development", es: "15 minutos de desarrollo personal" },
];

interface Saved {
  date: string;
  done: string[];
  streak: number;
  lastComplete: string | null;
  prevComplete: string | null;
}

function dateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function today(): string {
  return dateStr(new Date());
}

function yesterday(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return dateStr(d);
}

function freshState(): Saved {
  return { date: today(), done: [], streak: 0, lastComplete: null, prevComplete: null };
}

function loadState(): Saved {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshState();
    const parsed = JSON.parse(raw) as Saved;
    if (parsed.date !== today()) return { ...parsed, date: today(), done: [] };
    return parsed;
  } catch {
    return freshState();
  }
}

export function DailyChecklist({ language }: { language: Language }) {
  const [state, setState] = useState<Saved>(freshState());
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(true);

  useEffect(() => {
    setState(loadState());
    setMounted(true);
  }, []);

  const toggle = (id: string) => {
    setState((prev) => {
      const t = today();
      const done = prev.done.includes(id) ? prev.done.filter((x) => x !== id) : [...prev.done, id];
      let { streak, lastComplete, prevComplete } = prev;
      const allDone = done.length === TASKS.length;
      if (allDone && lastComplete !== t) {
        prevComplete = lastComplete;
        streak = lastComplete === yesterday() ? streak + 1 : 1;
        lastComplete = t;
      } else if (!allDone && lastComplete === t) {
        streak = Math.max(0, streak - 1);
        lastComplete = prevComplete;
        prevComplete = null;
      }
      const next: Saved = { date: t, done, streak, lastComplete, prevComplete };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  if (!mounted) return null;

  const activeStreak = state.lastComplete === today() || state.lastComplete === yesterday() ? state.streak : 0;
  const doneCount = state.done.length;
  const allDone = doneCount === TASKS.length;
  const pct = Math.round((doneCount / TASKS.length) * 100);

  return (
    <Card className="border-primary/30">
      <CardContent className="space-y-3 p-4">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="flex w-full items-center justify-between gap-3 text-left"
        >
          <div>
            <p className="text-sm font-semibold">
              {language === "en" ? "Today's Action Checklist" : "Lista de Acciones de Hoy"}
            </p>
            <p className="text-xs text-muted-foreground">
              {doneCount}/{TASKS.length} {language === "en" ? "done" : "completadas"}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold">
              <Flame className="h-3.5 w-3.5" />
              {activeStreak} {language === "en" ? (activeStreak === 1 ? "day" : "days") : (activeStreak === 1 ? "día" : "días")}
            </span>
            {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </div>
        </button>

        <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
          <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${pct}%` }} />
        </div>

        {open && (
          <div className="space-y-1.5">
            {TASKS.map((task) => {
              const checked = state.done.includes(task.id);
              return (
                <button
                  type="button"
                  key={task.id}
                  onClick={() => toggle(task.id)}
                  className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-accent"
                >
                  {checked ? <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" /> : <Circle className="h-4 w-4 shrink-0 text-muted-foreground" />}
                  <span className={checked ? "text-muted-foreground line-through" : ""}>{task[language]}</span>
                </button>
              );
            })}
          </div>
        )}

        {allDone && (
          <p className="text-sm font-medium">
            {language === "en" ? "🎉 All done for today — great work! Come back tomorrow to keep your streak going." : "🎉 ¡Todo listo por hoy — excelente trabajo! Vuelve mañana para mantener tu racha."}
          </p>
        )}

        <p className="text-[11px] text-muted-foreground">
          {language === "en"
            ? "Saved only on this device. Resets every morning."
            : "Se guarda solo en este dispositivo. Se reinicia cada mañana."}
        </p>
      </CardContent>
    </Card>
  );
}
