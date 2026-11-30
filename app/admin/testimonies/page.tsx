"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Shield, Lock, Loader2, ArrowLeft, Copy, Check } from "lucide-react";

interface Testimony {
  id: string;
  kind: string;
  name: string;
  contact: string;
  message: string;
  status: string;
  createdAt: string;
}

const KEY = "cmbsuccess-boards:admin-code";
const FILTERS = ["pending", "approved", "rejected"] as const;

export default function AdminTestimoniesPage() {
  const [code, setCode] = useState("");
  const [activeCode, setActiveCode] = useState("");
  const [items, setItems] = useState<Testimony[]>([]);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("pending");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState<string | null>(null);

  const call = useCallback(async (c: string, extra?: Record<string, unknown>) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/testimonies/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: c, action: "list", ...extra }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(typeof data.error === "string" ? data.error : "Something went wrong.");
        try {
          sessionStorage.removeItem(KEY);
        } catch {}
        setActiveCode("");
        return;
      }
      setItems(data.testimonies as Testimony[]);
      setActiveCode(c);
      try {
        sessionStorage.setItem(KEY, c);
      } catch {}
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(KEY);
      if (saved) call(saved);
    } catch {}
  }, [call]);

  const setStatus = (id: string, status: string) => call(activeCode, { action: "setStatus", id, status });

  const copy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(id);
      setTimeout(() => setCopied(null), 2000);
    } catch {}
  };

  if (!activeCode) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-background to-muted/30 p-6">
        <Card className="w-full max-w-sm">
          <CardContent className="space-y-4 p-6">
            <div className="text-center">
              <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                <Lock className="h-5 w-5 text-primary" />
              </div>
              <h1 className="text-xl font-bold">Testimony Review</h1>
              <p className="text-sm text-muted-foreground">Enter the access code to continue.</p>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                call(code.trim());
              }}
              className="space-y-3"
            >
              <div className="space-y-1.5">
                <Label htmlFor="code">Access code</Label>
                <Input id="code" type="password" value={code} onChange={(e) => setCode(e.target.value)} autoFocus />
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
              <Button type="submit" className="w-full" disabled={loading || !code.trim()}>
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Unlock"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  const shown = items.filter((i) => i.status === filter);
  const countOf = (s: string) => items.filter((i) => i.status === s).length;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-background/95 px-6 py-4">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            <span className="text-sm font-semibold text-muted-foreground">Testimony Review</span>
          </div>
          <Button variant="ghost" size="sm" asChild className="gap-1.5">
            <Link href="/">
              <ArrowLeft className="h-3.5 w-3.5" /> Boards
            </Link>
          </Button>
        </div>
      </header>

      <div className="mx-auto max-w-3xl space-y-5 px-6 py-8">
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <Button key={f} size="sm" variant={filter === f ? "default" : "outline"} onClick={() => setFilter(f)} className="capitalize">
              {f} ({countOf(f)})
            </Button>
          ))}
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}

        {shown.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted-foreground">Nothing here yet.</p>
        ) : (
          <div className="space-y-3">
            {shown.map((t) => (
              <Card key={t.id}>
                <CardContent className="space-y-3 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold">{t.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(t.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                        {t.contact ? ` · ${t.contact}` : ""}
                      </p>
                    </div>
                    <Badge variant="secondary">{t.kind === "business" ? "Business story" : "Member story"}</Badge>
                  </div>
                  <p className="whitespace-pre-line text-sm leading-relaxed">{t.message}</p>
                  <div className="flex flex-wrap gap-2">
                    {t.status !== "approved" && (
                      <Button size="sm" onClick={() => setStatus(t.id, "approved")} disabled={loading}>
                        Approve
                      </Button>
                    )}
                    {t.status !== "rejected" && (
                      <Button size="sm" variant="outline" onClick={() => setStatus(t.id, "rejected")} disabled={loading}>
                        Reject
                      </Button>
                    )}
                    {t.status !== "pending" && (
                      <Button size="sm" variant="ghost" onClick={() => setStatus(t.id, "pending")} disabled={loading}>
                        Back to pending
                      </Button>
                    )}
                    <Button size="sm" variant="outline" onClick={() => copy(t.id, `"${t.message}" — ${t.name}`)} className="gap-1.5">
                      {copied === t.id ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      Copy
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
