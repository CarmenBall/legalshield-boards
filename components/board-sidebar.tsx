"use client";

import Link from "next/link";
import { BoardCategory, Language } from "@/types";
import { cn } from "@/lib/utils";
import { FolderOpen, Shield, MessageSquare, AlertCircle, Calendar, Users, Rocket, Heart, Target, Award } from "lucide-react";

const ICONS: Record<string, typeof FolderOpen> = {
  recruiting: MessageSquare,
  "identity-theft": Shield,
  "opening-scripts": FolderOpen,
  objections: AlertCircle,
  networking: Calendar,
  onboarding: Users,
};

interface BoardSidebarProps {
  boards: BoardCategory[];
  activeId: string;
  language: Language;
  onSelect: (id: string) => void;
}

export function BoardSidebar({ boards, activeId, language, onSelect }: BoardSidebarProps) {
  const en = language === "en";
  return (
    <aside className="w-full shrink-0 space-y-1 border-r bg-muted/30 p-4 md:w-64">
      <h2 className="mb-4 px-2 text-lg font-bold">
        {en ? "Boards" : "Tableros"}
      </h2>
      <Link
        href="/start"
        className="mb-1 flex w-full items-center gap-3 rounded-lg bg-primary px-3 py-2 text-left text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
      >
        <Rocket className="h-4 w-4 shrink-0" />
        <span>{en ? "Get Started Right" : "Empieza Bien"}</span>
      </Link>
      <Link
        href="/goals"
        className="flex w-full items-center gap-3 rounded-lg border px-3 py-2 text-left text-sm font-medium transition-colors hover:bg-accent"
      >
        <Target className="h-4 w-4 shrink-0" />
        <span>{en ? "Monthly Goal Tracker" : "Meta Mensual"}</span>
      </Link>
      <Link
        href="/rank-graphic"
        className="flex w-full items-center gap-3 rounded-lg border px-3 py-2 text-left text-sm font-medium transition-colors hover:bg-accent"
      >
        <Award className="h-4 w-4 shrink-0" />
        <span>{en ? "Celebration Graphic" : "Gráfico de Celebración"}</span>
      </Link>
      <Link
        href="/testimony"
        className="mb-2 flex w-full items-center gap-3 rounded-lg border px-3 py-2 text-left text-sm font-medium transition-colors hover:bg-accent"
      >
        <Heart className="h-4 w-4 shrink-0" />
        <span>{en ? "Share a Testimony" : "Compartir Testimonio"}</span>
      </Link>
      {boards.map((board) => {
        const Icon = ICONS[board.id] ?? FolderOpen;
        const isActive = board.id === activeId;
        return (
          <button
            key={board.id}
            onClick={() => onSelect(board.id)}
            className={cn(
              "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-accent",
              isActive && "bg-accent font-medium"
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{board.label[language]}</span>
            <span className="ml-auto rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
              {board.items.length}
            </span>
          </button>
        );
      })}
    </aside>
  );
}
