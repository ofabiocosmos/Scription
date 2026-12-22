"use client";

import { useRef, useState } from "react";
import { Logo } from "@/components/ui/Logo";
import { chargeDayInMonth, getService, inTrial, money, myPrice, shortDate, type Subscription, TODAY } from "@/lib/data";
import { t } from "@/lib/i18n";

/** Distância mínima, em dias, para dois logos de 22px não se sobreporem na largura do celular. */
const MIN_GAP = 2;

/** Perto de um dia de cobrança (em dias), o marcador encaixa nele. */
const MAGNET = 0.8;

/**
 * O mês numa régua: um traço por dia, os dias de cobrança mais altos e com o logo em cima, e hoje marcado. Embaixo,
 * o que já foi cobrado e o que ainda vem. Arrastar, tocar num dia ou usar as setas leva o marcador até outro dia, e as
 * somas passam a ser até ele (incluído) e depois dele; "hoje" volta ao começo. Usa a mesma regra do Calendário (a cobrança de hoje ainda está por vir).
 * Testes grátis ficam fora, como no total. Dias iguais ou vizinhos dividem um logo só, com "+1".
 */
export function MonthRuler({ subs }: { subs: Subscription[] }) {
  const year = TODAY.getFullYear();
  const month = TODAY.getMonth();
  const today = TODAY.getDate();
  const days = new Date(year, month + 1, 0).getDate();
  const charges = subs
    .filter((s) => !inTrial(s))
    .map((s) => ({ s, day: chargeDayInMonth(s, year, month) }))
    .filter((c): c is { s: Subscription; day: number } => c.day !== null)
    .sort((a, b) => a.day - b.day || myPrice(b.s) - myPrice(a.s));
  const [day, setDay] = useState(today);
  const drag = useRef<{ x: number; from: number; moved: boolean } | null>(null);
  const moved = day !== today;
  const before = charges.filter((c) => (moved ? c.day <= day : c.day < today));
  const after = charges.filter((c) => !before.includes(c));
  const sum = (list: typeof charges) => money(list.reduce((tot, c) => tot + myPrice(c.s), 0));
  const chargeDays = new Set(charges.map((c) => c.day));

  const pins: { day: number; list: typeof charges }[] = [];
  for (const c of charges) {
    const prev = pins[pins.length - 1];
    if (prev && c.day - prev.day < MIN_GAP) prev.list.push(c);
    else pins.push({ day: c.day, list: [c] });
  }
  const at = (day: number) => `${((day - 1) / (days - 1)) * 100}%`;
  const date = shortDate(new Date(year, month, day));
  const beforeLabel = moved ? t("Até {n}", { n: date }) : t("Já cobrada");
  const afterLabel = moved ? t("Depois") : t("A cobrar");
  const names = charges.filter((c) => c.day === day).map((c) => c.s.name).join(", ");

  const pick = (e: React.PointerEvent<HTMLElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const raw = 1 + ((e.clientX - box.left) / box.width) * (days - 1);
    const near = [...chargeDays].sort((a, b) => Math.abs(a - raw) - Math.abs(b - raw))[0];
    const next = near !== undefined && Math.abs(near - raw) <= MAGNET ? near : Math.round(raw);
    setDay(Math.min(days, Math.max(1, next)));
  };

  return (
    <div className="flex flex-col">
      <div
        role="slider"
        tabIndex={0}
        aria-label={t("Dia do mês")}
        aria-valuemin={1}
        aria-valuemax={days}
        aria-valuenow={day}
        aria-valuetext={`${moved ? date : t("hoje")}${names ? `, ${names}` : ""}. ${beforeLabel}: ${sum(before)}. ${afterLabel}: ${sum(after)}`}
        onKeyDown={(e) => {
          const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 7, PageDown: -7 }[e.key];
          const next = e.key === "Home" ? 1 : e.key === "End" ? days : by ? day + by : null;
          if (next === null) return;
          e.preventDefault();
          setDay(Math.min(days, Math.max(1, next)));
        }}
        // O dia só muda ao arrastar para o lado ou ao soltar: rolar a tela começando pela régua não mexe nela.
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { x: e.clientX, from: day, moved: false };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d || (!d.moved && Math.abs(e.clientX - d.x) < 4)) return;
          d.moved = true;
          pick(e);
        }}
        onPointerUp={(e) => {
          if (drag.current) pick(e);
          drag.current = null;
        }}
        onPointerCancel={() => {
          if (drag.current) setDay(drag.current.from);
          drag.current = null;
        }}
        className="relative mx-2 h-[78px] cursor-grab touch-pan-y select-none rounded-sm active:cursor-grabbing"
      >
        {pins.map((p) => {
          // Num logo dividido, aparece o do dia escolhido.
          const here = p.list.find((c) => c.day === day);
          const { s } = here ?? p.list[0];
          const on = moved && !!here;
          const done = !on && p.list.every((c) => before.includes(c));
          return (
            <span key={p.day} aria-hidden="true" className={`absolute top-0 flex -translate-x-1/2 ${on ? "z-10" : ""}`} style={{ left: at(p.day) }}>
              <span className={`flex origin-bottom transition duration-150 ${on ? "scale-[1.35]" : ""} ${done ? "opacity-45" : ""}`}>
                <Logo logo={getService(s.serviceId)?.logo ?? null} name={s.name} size={22} />
              </span>
              {p.list.length > 1 && (
                <span className={`absolute inset-x-0 transition-transform duration-150 ${on ? "-translate-y-2" : ""} -top-[17px] text-center text-[12px] font-semibold leading-4 ${done ? "text-text-2" : "text-text"}`}>+{p.list.length - 1}</span>
              )}
            </span>
          );
        })}
        {Array.from({ length: days }, (_, i) => i + 1).map((d) => {
          const charge = chargeDays.has(d);
          const look =
            d === today ? "h-9 w-[3px] bg-text-2"
            : charge ? `h-7 w-0.5 ${(moved ? d <= day : d < today) ? "bg-[#8a8a8a]" : "bg-text"}`
            : "h-5 w-0.5 bg-[#4a4a4a]";
          return <span key={d} aria-hidden="true" className={`absolute top-[50px] -translate-x-1/2 -translate-y-1/2 rounded-full ${look}`} style={{ left: at(d) }} />;
        })}
        <span
          aria-hidden="true"
          className="absolute top-[50px] h-11 w-[3px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-text transition-[left] duration-100 ease-out"
          style={{ left: at(day) }}
        />
      </div>
      <div className="relative flex justify-between">
        <p className="flex flex-col gap-0.5">
          <span className="t-caption text-text-2">{beforeLabel}</span>
          <span className="t-strong tabular-nums text-text">{sum(before)}</span>
        </p>
        <span className="pointer-events-none absolute inset-x-2 top-0">
          <span className="absolute -translate-x-1/2 text-[13px] font-semibold leading-[18px] text-text" style={{ left: at(today) }}>
            {moved ? (
              <button
                type="button"
                onClick={() => setDay(today)}
                className="pointer-events-auto flex h-11 min-w-11 cursor-pointer justify-center rounded-sm px-1 underline underline-offset-4"
              >
                {t("hoje")}
              </button>
            ) : (
              <span aria-hidden="true">{t("hoje")}</span>
            )}
          </span>
        </span>
        <p className="flex flex-col gap-0.5 text-right">
          <span className="t-caption text-text-2">{afterLabel}</span>
          <span className="t-strong tabular-nums text-text">{sum(after)}</span>
        </p>
      </div>
    </div>
  );
}
