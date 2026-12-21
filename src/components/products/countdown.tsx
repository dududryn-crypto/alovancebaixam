"use client";

import { useEffect, useRef, useState } from "react";
import { Timer } from "lucide-react";
import { cn } from "@/lib/utils/format";

/** Contagem regressiva até a oferta sair do ar (temporizador definido no cadastro). */
function left(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return d > 0 ? `${d}d ${pad(h)}h ${pad(m)}m` : `${pad(h)}:${pad(m)}:${pad(sec)}`;
}

export function Countdown({ until, variant = "card", className }: { until: string | null; variant?: "card" | "page"; className?: string }) {
  const end = until ? new Date(until).getTime() : NaN;
  const [now, setNow] = useState<number | null>(null);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!Number.isFinite(end)) return;
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [end]);
  const over = now !== null && end - now <= 0;
  // No card: quando o tempo acaba, a oferta some da lista na hora (sem precisar recarregar)
  useEffect(() => {
    if (over && variant === "card") ref.current?.closest("article")?.setAttribute("hidden", "");
  }, [over, variant]);
  if (!Number.isFinite(end) || now === null) return null;
  const ms = end - now;
  if (variant === "card") {
    return (
      <span
        ref={ref}
        className={cn(
          "tabular inline-flex h-5 items-center gap-1 rounded-full px-2 text-[0.68rem] font-bold",
          over ? "bg-slate-200 text-muted" : "bg-[#b91c1c] text-white",
          className,
        )}
        title="Tempo até a oferta sair do ar"
      >
        <Timer className="size-3" aria-hidden />
        {over ? "Encerrada" : left(ms)}
      </span>
    );
  }
  return (
    <p
      className={cn(
        "tabular inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold",
        over ? "bg-slate-100 text-muted" : "bg-[#fef2f2] text-[#b91c1c]",
        className,
      )}
      role="timer"
    >
      <Timer className="size-4" aria-hidden />
      {over ? "Oferta encerrada" : <>Termina em {left(ms)}</>}
    </p>
  );
}
