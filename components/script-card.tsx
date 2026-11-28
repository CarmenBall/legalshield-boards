"use client";

import { useEffect, useState } from "react";
import { ScriptItem, Language } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Copy, Check, Share2, MessageSquare, Mail, MessageCircle } from "lucide-react";

interface ScriptCardProps {
  item: ScriptItem;
  language: Language;
}

export function ScriptCard({ item, language }: ScriptCardProps) {
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);

  useEffect(() => {
    setCanShare(typeof navigator !== "undefined" && typeof navigator.share === "function");
  }, []);

  const title = item.title[language];
  const body = item.body[language];
  const encodedBody = encodeURIComponent(body);
  const encodedTitle = encodeURIComponent(title);
  const hasPlaceholders = body.includes("[");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(body);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard permission denied — no-op, button just won't confirm
    }
  };

  const handleShare = async () => {
    try {
      await navigator.share({ title, text: body });
    } catch {
      // User cancelled the share sheet
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-4 pb-3">
        <div>
          <CardTitle className="text-base">{title}</CardTitle>
          {item.tags && item.tags.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {item.tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="text-xs font-normal">
                  {tag}
                </Badge>
              ))}
            </div>
          )}
        </div>
        <Button
          size="sm"
          variant={copied ? "default" : "outline"}
          onClick={handleCopy}
          className="shrink-0 gap-1.5"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5" />
              {language === "en" ? "Copied" : "Copiado"}
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              {language === "en" ? "Copy" : "Copiar"}
            </>
          )}
        </Button>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
          {body}
        </p>

        <div className="flex flex-wrap items-center gap-2 border-t pt-3">
          <span className="text-xs text-muted-foreground">
            {language === "en" ? "Send via:" : "Enviar por:"}
          </span>
          <Button size="sm" variant="outline" asChild className="h-8 gap-1.5 px-2.5 text-xs">
            <a href={`sms:?&body=${encodedBody}`}>
              <MessageSquare className="h-3.5 w-3.5" />
              {language === "en" ? "Text" : "Mensaje"}
            </a>
          </Button>
          <Button size="sm" variant="outline" asChild className="h-8 gap-1.5 px-2.5 text-xs">
            <a href={`https://wa.me/?text=${encodedBody}`} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="h-3.5 w-3.5" />
              WhatsApp
            </a>
          </Button>
          <Button size="sm" variant="outline" asChild className="h-8 gap-1.5 px-2.5 text-xs">
            <a href={`mailto:?subject=${encodedTitle}&body=${encodedBody}`}>
              <Mail className="h-3.5 w-3.5" />
              {language === "en" ? "Email" : "Correo"}
            </a>
          </Button>
          {canShare && (
            <Button size="sm" variant="outline" onClick={handleShare} className="h-8 gap-1.5 px-2.5 text-xs">
              <Share2 className="h-3.5 w-3.5" />
              {language === "en" ? "More (Facebook, etc.)" : "Más (Facebook, etc.)"}
            </Button>
          )}
        </div>

        {hasPlaceholders && (
          <p className="text-[11px] text-muted-foreground">
            {language === "en"
              ? "Tip: replace anything in [brackets] with the real name, date, or link before sending."
              : "Consejo: reemplaza lo que esté en [corchetes] con el nombre, fecha o enlace real antes de enviar."}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
