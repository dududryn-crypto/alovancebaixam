"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Star, Timer, X } from "lucide-react";
import { getDefaultTimerAction, saveDefaultTimerAction } from "@/app/admin/(panel)/actions";

/**
 * Temporizador opcional da oferta: ao salvar, o servidor calcula "agora + tempo escolhido"
 * e grava como horário de saída. Quando o tempo acaba, a oferta sai do ar sozinha.
 */
const QUICK = [
  { label: "30 min", min: 30 },
  { label: "1 h", min: 60 },
  { label: "2 h", min: 120 },
  { label: "3 h", min: 180 },
  { label: "6 h", min: 360 },
  { label: "12 h", min: 720 },
  { label: "24 h", min: 1440 },
  { label: "2 dias", min: 2880 },
];

/** 90 -> "1 h 30 min" */
function label(min: number) {
  const d = Math.floor(min / 1440);
  const h = Math.floor((min % 1440) / 60);
  const m = min % 60;
  return [d ? `${d} d` : "", h ? `${h} h` : "", m ? `${m} min` : ""].filter(Boolean).join(" ");
}

export function TimerField({ currentEnd, isNew = false }: { currentEnd?: string | null; isNew?: boolean }) {
  const [minutes, setMinutes] = useState<number>(0);
  const [standard, setStandard] = useState<number>(0);
  const [saving, startSaving] = useTransition();
  const [savedMsg, setSavedMsg] = useState("");
  // Se o admin já mexeu no temporizador antes do padrão carregar, não sobrescreve
  const touched = useRef(false);
  useEffect(() => {
    getDefaultTimerAction()
      .then((v) => {
        setStandard(v);
        // Oferta nova já vem com o tempo padrão marcado; para tirar, é só clicar em "Tirar temporizador"
        if (isNew && v > 0 && !touched.current) setMinutes(v);
      })
      .catch(() => undefined);
  }, [isNew]);
  const saveStandard = (value: number) =>
    startSaving(async () => {
      const v = await saveDefaultTimerAction(value);
      setStandard(v);
      setSavedMsg(v ? `Padrão salvo: ${label(v)}.` : "Padrão removido.");
    });
  const [h, setH] = useState("");
  const [m, setM] = useState("");
  const custom = (hh: string, mm: string) => {
    const total = (Number(hh) || 0) * 60 + (Number(mm) || 0);
    setMinutes(total > 0 ? Math.min(total, 30 * 1440) : 0);
  };
  const endsAt = minutes > 0 ? new Date(Date.now() + minutes * 60_000) : null;
  const fmt = (d: Date) => d.toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
  const current = currentEnd ? new Date(currentEnd) : null;

  return (
    <fieldset className="rounded-xl border border-line p-4">
      <legend className="flex items-center gap-1.5 px-1 text-sm font-semibold">
        <Timer className="size-4 text-brand-600" aria-hidden /> Temporizador (opcional)
      </legend>
      <input type="hidden" name="timerMinutes" value={minutes > 0 ? String(minutes) : ""} />
      <p className="mb-3 text-xs text-muted">Quando o tempo acabar, a oferta sai do ar sozinha. O site mostra a contagem regressiva para o visitante.</p>
      <div className="flex flex-wrap gap-2">
        {standard > 0 && (
          <button
            type="button"
            onClick={() => { touched.current = true; setMinutes(standard); setH(""); setM(""); }}
            className={`inline-flex h-8 items-center gap-1 rounded-full border px-3 text-xs font-bold ${minutes === standard && !h && !m ? "border-accent-400 bg-accent-400 text-ink" : "border-accent-400 bg-accent-100 text-ink hover:bg-accent-400"}`}
            title="Seu tempo padrão"
          >
            <Star className="size-3.5" aria-hidden /> Padrão: {label(standard)}
          </button>
        )}
        {QUICK.map((q) => (
          <button
            key={q.min}
            type="button"
            onClick={() => { touched.current = true; setMinutes(q.min); setH(""); setM(""); }}
            className={`h-8 rounded-full border px-3 text-xs font-semibold ${minutes === q.min && !h && !m ? "border-brand-500 bg-brand-500 text-white" : "border-line bg-white hover:border-brand-300"}`}
          >
            {q.label}
          </button>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-end gap-2 text-sm">
        <label className="block">
          <span className="mb-1 block text-xs font-semibold">Horas</span>
          <input type="number" min={0} max={720} inputMode="numeric" value={h} onChange={(e) => { touched.current = true; setH(e.target.value); custom(e.target.value, m); }} className="field w-24 tabular" placeholder="0" />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold">Minutos</span>
          <input type="number" min={0} max={59} inputMode="numeric" value={m} onChange={(e) => { touched.current = true; setM(e.target.value); custom(h, e.target.value); }} className="field w-24 tabular" placeholder="0" />
        </label>
        {minutes > 0 && minutes !== standard && (
          <button
            type="button"
            disabled={saving}
            onClick={() => saveStandard(minutes)}
            className="inline-flex h-10 items-center gap-1 rounded-lg border border-accent-400 bg-accent-100 px-3 text-xs font-semibold text-ink hover:bg-accent-400 disabled:opacity-60"
          >
            <Star className="size-3.5" aria-hidden /> {saving ? "Salvando..." : `Usar ${label(minutes)} como padrão em toda oferta nova`}
          </button>
        )}
        {standard > 0 && minutes === standard && (
          <button type="button" disabled={saving} onClick={() => saveStandard(0)} className="inline-flex h-10 items-center rounded-lg px-3 text-xs font-semibold text-muted hover:text-ink">
            Remover padrão
          </button>
        )}
        {minutes > 0 && (
          <button type="button" onClick={() => { touched.current = true; setMinutes(0); setH(""); setM(""); }} className="inline-flex h-10 items-center gap-1 rounded-lg px-3 text-xs font-semibold text-muted hover:text-ink">
            <X className="size-3.5" aria-hidden /> Tirar temporizador
          </button>
        )}
      </div>
      {savedMsg && <p className="mt-2 text-xs font-semibold text-good" aria-live="polite">{savedMsg}</p>}
      <p className="mt-3 text-xs font-semibold" aria-live="polite">
        {endsAt
          ? <span className="text-[#b91c1c]">Sai do ar por volta de {fmt(endsAt)} (contando a partir do momento em que salvar).</span>
          : current && current.getTime() > Date.now()
            ? <span className="text-ink-soft">Temporizador atual: sai do ar em {fmt(current)}. Escolha um tempo acima para trocar.</span>
            : <span className="text-muted">Sem temporizador: a oferta fica no ar até você tirar.</span>}
      </p>
    </fieldset>
  );
}
