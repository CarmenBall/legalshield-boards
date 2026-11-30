"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Language } from "@/types";
import { LanguageToggle } from "@/components/language-toggle";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Shield, ArrowLeft, Download, Share2, ImageIcon } from "lucide-react";

const GOLD = "#d4a537";
const GOLD_LIGHT = "#f3d77c";

const RANKS = [
  "Associate",
  "Senior Associate",
  "Manager",
  "Senior Manager",
  "Director",
  "Senior Director",
  "Executive Director",
  "Platinum Executive Director",
];

const OTHER_RANK = "__other";

const PRESETS = [
  { id: "rank", en: "EARNED A NEW RANK", es: "LOGRÓ UN NUEVO RANGO" },
  { id: "pc", en: "QUALIFIED FOR PERFORMANCE CLUB", es: "CALIFICÓ PARA EL CLUB DE DESEMPEÑO" },
  { id: "first", en: "MADE THEIR FIRST ENROLLMENT", es: "HIZO SU PRIMERA INSCRIPCIÓN" },
  { id: "recruiter", en: "TOP RECRUITER", es: "MEJOR RECLUTADOR/A" },
  { id: "seller", en: "TOP SELLER", es: "MEJOR VENDEDOR/A" },
  { id: "team", en: "HIT A TEAM MILESTONE", es: "ALCANZÓ UNA META DE EQUIPO" },
  { id: "custom", en: "WRITE MY OWN", es: "ESCRIBIR LO MÍO" },
];

const COPY = {
  en: {
    back: "Back to boards",
    heading: "Celebration Graphic Maker",
    intro: "Make a shareable congratulations graphic in a minute. Your photo and details never leave your device.",
    name: "Name",
    achievement: "What are you celebrating?",
    custom: "Your own headline",
    title: "Rank or title",
    noRank: "No rank (leave blank)",
    otherRank: "Other (type my own)",
    customRank: "Your rank or title, exactly as LegalShield shows it",
    date: "Date (optional)",
    photo: "Photo (optional)",
    format: "Size",
    feed: "Feed post (4:5)",
    story: "Story (9:16)",
    download: "Download picture",
    share: "Share",
    headline: "CONGRATULATIONS",
    footer: "CMB SUCCESS TEAM",
    namePlaceholder: "Name Here",
    note: "Tip: after you download it, post it with a short, honest note about their effort. Please avoid income amounts in the caption.",
  },
  es: {
    back: "Volver a los tableros",
    heading: "Creador de Gráficos de Celebración",
    intro: "Crea un gráfico de felicitación para compartir en un minuto. Tu foto y tus datos nunca salen de tu dispositivo.",
    name: "Nombre",
    achievement: "¿Qué estás celebrando?",
    custom: "Tu propio titular",
    title: "Rango o título",
    noRank: "Sin rango (dejar en blanco)",
    otherRank: "Otro (escribir el mío)",
    customRank: "Tu rango o título, tal como lo muestra LegalShield",
    date: "Fecha (opcional)",
    photo: "Foto (opcional)",
    format: "Tamaño",
    feed: "Publicación (4:5)",
    story: "Historia (9:16)",
    download: "Descargar imagen",
    share: "Compartir",
    headline: "¡FELICIDADES!",
    footer: "EQUIPO CMB SUCCESS",
    namePlaceholder: "Nombre Aquí",
    note: "Consejo: después de descargarlo, publícalo con una nota breve y honesta sobre su esfuerzo. Por favor evita cantidades de ingresos en el texto.",
  },
};

const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';

function fitFont(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, startPx: number, weight = 700): number {
  let px = startPx;
  while (px > 26) {
    ctx.font = `${weight} ${px}px ${FONT}`;
    if (ctx.measureText(text).width <= maxWidth) break;
    px -= 2;
  }
  return px;
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function star(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const ang = (Math.PI / 4) * i - Math.PI / 2;
    const rad = i % 2 === 0 ? r : r * 0.28;
    const px = x + Math.cos(ang) * rad;
    const py = y + Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

interface DrawInput {
  W: number;
  H: number;
  name: string;
  label: string;
  title: string;
  date: string;
  headline: string;
  footer: string;
  photo: HTMLImageElement | null;
}

function draw(canvas: HTMLCanvasElement, d: DrawInput) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const { W, H } = d;
  const k = H / 1350;
  canvas.width = W;
  canvas.height = H;

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#2d1457");
  bg.addColorStop(0.55, "#4b2a7b");
  bg.addColorStop(1, "#1c0b38");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // confetti, with a fixed seed so it looks the same every time
  let seed = 7;
  const rnd = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  for (let i = 0; i < 90; i++) {
    const x = rnd() * W;
    const y = rnd() * H;
    const r = 3 + rnd() * 7;
    const inCenter = x > 120 && x < W - 120 && y > 230 * k && y < H - 170 * k;
    ctx.globalAlpha = (0.18 + rnd() * 0.35) * (inCenter ? 0.25 : 1);
    ctx.fillStyle = i % 3 === 0 ? "#ffffff" : i % 3 === 1 ? GOLD : GOLD_LIGHT;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // gold frame
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 8;
  ctx.strokeRect(34, 34, W - 68, H - 68);
  ctx.lineWidth = 2;
  ctx.strokeStyle = GOLD_LIGHT;
  ctx.strokeRect(56, 56, W - 112, H - 112);

  star(ctx, 130, 125 * k, 28, GOLD_LIGHT);
  star(ctx, W - 130, 125 * k, 28, GOLD_LIGHT);
  star(ctx, 120, H - 125 * k, 24, GOLD);
  star(ctx, W - 120, H - 125 * k, 24, GOLD);

  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  // headline
  ctx.fillStyle = GOLD_LIGHT;
  const hPx = fitFont(ctx, d.headline, W - 340, 80);
  ctx.font = `800 ${hPx}px ${FONT}`;
  ctx.fillText(d.headline, W / 2, 215 * k);

  // photo or initials
  const cx = W / 2;
  const cy = 500 * k;
  const R = 170;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, R + 12, 0, Math.PI * 2);
  ctx.fillStyle = GOLD;
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.clip();
  if (d.photo) {
    const scale = Math.max((R * 2) / d.photo.width, (R * 2) / d.photo.height);
    const w = d.photo.width * scale;
    const h = d.photo.height * scale;
    ctx.drawImage(d.photo, cx - w / 2, cy - h / 2, w, h);
  } else {
    const g = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
    g.addColorStop(0, "#6b3fa8");
    g.addColorStop(1, "#2d1457");
    ctx.fillStyle = g;
    ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    const initials = d.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join("");
    ctx.fillStyle = GOLD_LIGHT;
    ctx.font = `800 150px ${FONT}`;
    ctx.textBaseline = "middle";
    ctx.fillText(initials || "★", cx, cy + 6);
    ctx.textBaseline = "alphabetic";
  }
  ctx.restore();

  // name
  ctx.fillStyle = "#ffffff";
  const nPx = fitFont(ctx, d.name, W - 180, 88, 800);
  ctx.font = `800 ${nPx}px ${FONT}`;
  ctx.fillText(d.name, W / 2, 800 * k);

  // achievement label
  ctx.fillStyle = GOLD;
  const lPx = fitFont(ctx, d.label, W - 160, 42, 700);
  ctx.font = `700 ${lPx}px ${FONT}`;
  ctx.fillText(d.label, W / 2, 865 * k);

  // rank / title, up to two lines
  let y = 985 * k;
  if (d.title.trim()) {
    ctx.fillStyle = "#ffffff";
    let lines: string[] = [];
    let size = 96;
    for (; size >= 48; size -= 4) {
      ctx.font = `800 ${size}px ${FONT}`;
      lines = wrapLines(ctx, d.title.trim(), W - 200);
      if (lines.length <= 2) break;
    }
    lines = lines.slice(0, 2);
    ctx.font = `800 ${size}px ${FONT}`;
    lines.forEach((ln, i) => ctx.fillText(ln, W / 2, y + i * (size * 1.1)));
    y += (lines.length - 1) * (size * 1.1);
  }

  // date
  if (d.date.trim()) {
    ctx.fillStyle = GOLD_LIGHT;
    ctx.font = `600 40px ${FONT}`;
    ctx.fillText(d.date.trim(), W / 2, y + 85 * k);
  }

  // footer
  ctx.fillStyle = GOLD;
  const fPx = fitFont(ctx, d.footer, W - 220, 34, 700);
  ctx.font = `700 ${fPx}px ${FONT}`;
  ctx.fillText(d.footer, W / 2, H - 100 * k);
}

export default function RankGraphicPage() {
  const [language, setLanguage] = useState<Language>("en");
  const [name, setName] = useState("");
  const [preset, setPreset] = useState("rank");
  const [custom, setCustom] = useState("");
  const [rankChoice, setRankChoice] = useState("");
  const [customTitle, setCustomTitle] = useState("");
  const title = rankChoice === OTHER_RANK ? customTitle : rankChoice;
  const [dateText, setDateText] = useState("");
  const [format, setFormat] = useState<"feed" | "story">("feed");
  const [photo, setPhoto] = useState<HTMLImageElement | null>(null);
  const [canShare, setCanShare] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const t = COPY[language];
  const selected = PRESETS.find((p) => p.id === preset) ?? PRESETS[0];
  const label = preset === "custom" ? custom.trim().toUpperCase() : selected[language];

  useEffect(() => {
    setCanShare(typeof navigator !== "undefined" && typeof navigator.canShare === "function");
  }, []);

  useEffect(() => {
    if (!canvasRef.current) return;
    draw(canvasRef.current, {
      W: 1080,
      H: format === "feed" ? 1350 : 1920,
      name: name.trim() || t.namePlaceholder,
      label,
      title,
      date: dateText,
      headline: t.headline,
      footer: t.footer,
      photo,
    });
  }, [name, label, title, dateText, format, photo, t.headline, t.footer, t.namePlaceholder]);

  const onPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setPhoto(null);
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => setPhoto(img);
    img.src = url;
  };

  const toBlob = (): Promise<Blob | null> =>
    new Promise((resolve) => (canvasRef.current ? canvasRef.current.toBlob(resolve, "image/png") : resolve(null)));

  const download = async () => {
    const blob = await toBlob();
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `celebration-${format}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const share = async () => {
    const blob = await toBlob();
    if (!blob) return;
    const file = new File([blob], `celebration-${format}.png`, { type: "image/png" });
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file] });
      }
    } catch {}
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-background/95 px-6 py-4">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            <span className="text-sm font-semibold text-muted-foreground">CMBSuccess Boards</span>
          </div>
          <LanguageToggle language={language} onChange={setLanguage} />
        </div>
      </header>

      <div className="mx-auto max-w-5xl space-y-6 px-6 py-8">
        <Button variant="ghost" size="sm" asChild className="-ml-3 gap-1.5">
          <Link href="/">
            <ArrowLeft className="h-3.5 w-3.5" />
            {t.back}
          </Link>
        </Button>

        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold">
            <ImageIcon className="h-6 w-6" />
            {t.heading}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{t.intro}</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardContent className="space-y-4 p-5">
              <div className="space-y-1.5">
                <Label htmlFor="rg-name">{t.name}</Label>
                <Input id="rg-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="rg-ach">{t.achievement}</Label>
                <select
                  id="rg-ach"
                  value={preset}
                  onChange={(e) => setPreset(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                >
                  {PRESETS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p[language]}
                    </option>
                  ))}
                </select>
              </div>

              {preset === "custom" && (
                <div className="space-y-1.5">
                  <Label htmlFor="rg-custom">{t.custom}</Label>
                  <Input id="rg-custom" value={custom} onChange={(e) => setCustom(e.target.value)} maxLength={50} />
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="rg-title">{t.title}</Label>
                <select
                  id="rg-title"
                  value={rankChoice}
                  onChange={(e) => setRankChoice(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                >
                  <option value="">{t.noRank}</option>
                  {RANKS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                  <option value={OTHER_RANK}>{t.otherRank}</option>
                </select>
              </div>

              {rankChoice === OTHER_RANK && (
                <div className="space-y-1.5">
                  <Label htmlFor="rg-custom-rank">{t.customRank}</Label>
                  <Input id="rg-custom-rank" value={customTitle} onChange={(e) => setCustomTitle(e.target.value)} maxLength={50} />
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="rg-date">{t.date}</Label>
                <Input id="rg-date" value={dateText} onChange={(e) => setDateText(e.target.value)} maxLength={30} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="rg-photo">{t.photo}</Label>
                <input id="rg-photo" type="file" accept="image/*" onChange={onPhoto} className="block w-full text-sm" />
              </div>

              <div className="space-y-1.5">
                <Label>{t.format}</Label>
                <div className="flex gap-2">
                  <Button type="button" size="sm" variant={format === "feed" ? "default" : "outline"} onClick={() => setFormat("feed")}>
                    {t.feed}
                  </Button>
                  <Button type="button" size="sm" variant={format === "story" ? "default" : "outline"} onClick={() => setFormat("story")}>
                    {t.story}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-3">
            <canvas ref={canvasRef} className="mx-auto h-auto w-full max-w-sm rounded-lg border shadow-md" />
            <div className="flex flex-wrap justify-center gap-2">
              <Button onClick={download} className="gap-1.5">
                <Download className="h-4 w-4" />
                {t.download}
              </Button>
              {canShare && (
                <Button variant="outline" onClick={share} className="gap-1.5">
                  <Share2 className="h-4 w-4" />
                  {t.share}
                </Button>
              )}
            </div>
            <p className="text-center text-xs text-muted-foreground">{t.note}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
