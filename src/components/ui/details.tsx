"use client";

import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { money, monthlyValue, serviceColor, type Category, type Subscription } from "@/lib/data";
import { Mark } from "./Mark";
import { t } from "@/lib/i18n";

// Último total e últimas proporções mostrados no Painel. A inclusão ou exclusão acontece em outra tela; ao voltar,
// o Painel anima do valor que a pessoa viu por último até o novo.
let lastTotal: number | null = null;
let lastShares: Record<string, number> = {};

/**
 * Total do mês em destaque. Quando o valor muda (adicionar, excluir, desfazer), conta do antigo até o novo.
 * Com "reduzir movimento", só troca. Leitores de tela recebem só o valor final.
 */
export function GiantTotal({ value, invert = false }: { value: number; invert?: boolean }) {
  const reduce = useReducedMotion();
  const [from] = useState(() => lastTotal ?? value);
  const mv = useMotionValue(from);
  const [shown, setShown] = useState(from);
  useMotionValueEvent(mv, "change", (v) => setShown(v));

  useEffect(() => {
    lastTotal = value;
    if (reduce || mv.get() === value) {
      mv.jump(value);
      return;
    }
    const c = animate(mv, value, { duration: 0.6, ease: [0.22, 1, 0.36, 1] });
    return () => c.stop();
  }, [value, reduce, mv]);

  const text = money(Math.round(shown * 100) / 100);
  // Encolhe com valores longos para não estourar o card: 56px até 999,99/9.999,99, 44px para 12.345,67 e 34px de
  // 123.456,78 em diante (o total soma várias assinaturas, cada uma até R$ 9.999,99).
  const len = money(value).length;
  const size =
    len > 9 ? "text-[34px] font-display leading-[42px]" : len > 8 ? "text-[44px] font-display leading-[52px]" : "text-[56px] font-display leading-[62px]";
  return (
    <p className={`flex items-baseline gap-1 ${invert ? "text-card" : "text-text"}`}>
      <span className={`text-[20px] font-display font-semibold leading-none ${invert ? "text-card/70" : "text-text-2"}`}>R$</span>
      <span aria-hidden="true" className={`whitespace-nowrap font-semibold tabular-nums tracking-[-0.045em] ${size}`}>
        {text}
      </span>
      <span className="sr-only">{money(value)}</span>
    </p>
  );
}

/** Faixa de gastos: um pedaço por serviço, na cor dele, do tamanho do que pesa no mês. */
export function SpendStrip({ subs }: { subs: Subscription[] }) {
  const reduce = useReducedMotion();
  const [prev] = useState(() => lastShares);
  useEffect(() => {
    const t = subs.reduce((a, s) => a + monthlyValue(s), 0);
    lastShares = Object.fromEntries(subs.map((s) => [s.id, t > 0 ? monthlyValue(s) / t : 0]));
  });
  const items = [...subs].map((s) => ({ s, v: monthlyValue(s) })).sort((a, b) => b.v - a.v);
  const total = items.reduce((t, i) => t + i.v, 0);
  if (!items.length || total <= 0) return null;
  const legend = items.map(({ s, v }) => `${s.name} ${money(v)}`).join(" · ");
  // Na tela, só as 3 maiores e quantas sobram; o leitor de tela ouve a lista inteira.
  const shown = items.slice(0, 3).map(({ s, v }) => `${s.name} ${money(v)}`);
  const rest = items.length - shown.length;
  const short = rest > 0 ? `${shown.join(" · ")} ${t("e mais {n}", { n: rest })}` : shown.join(" · ");
  return (
    <div className="flex flex-col gap-1.5 pt-2">
      <div className="flex h-1.5 w-full gap-[2px]" role="img" aria-label={t("Gastos por serviço: {l}", { l: legend })}>
        {items.map(({ s, v }) => (
          <motion.span
            key={s.id}
            className="h-full min-w-1 rounded-[3px]"
            style={{ backgroundColor: serviceColor(s.serviceId) }}
            initial={{ flexGrow: prev[s.id] ?? 0 }}
            animate={{ flexGrow: v / total }}
            transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 32 }}
          />
        ))}
      </div>
      <p aria-hidden="true" className="t-caption text-text-2">
        {short}
      </p>
    </div>
  );
}

/**
 * O mês na forma da marca: as três barras do logo, com os raios e o vão dele (grid 24: altura 11, raios 3 / 2,5 / 1,2,
 * vão 1,5), cada uma do tamanho de uma parte do total. Com mais de três categorias, as duas maiores e "Outros".
 */
const MARK_H = 96;
const MARK_K = MARK_H / 11;
const MARK_RADII = [3, 2.5, 1.2].map((r) => r * MARK_K);
export function MarkBars({ subs }: { subs: Subscription[] }) {
  const reduce = useReducedMotion();
  const byCat = new Map<Category, Subscription[]>();
  for (const s of subs) byCat.set(s.category, [...(byCat.get(s.category) ?? []), s]);
  const cats = [...byCat.entries()]
    .map(([c, list]) => ({ name: t(c), list, v: list.reduce((a, s) => a + monthlyValue(s), 0) }))
    .filter((c) => c.v > 0)
    .sort((a, b) => b.v - a.v);
  const groups =
    cats.length > 3
      ? [...cats.slice(0, 2), { name: t("Outros"), list: cats.slice(2).flatMap((c) => c.list), v: cats.slice(2).reduce((a, c) => a + c.v, 0) }]
      : cats;
  const total = groups.reduce((a, g) => a + g.v, 0);
  if (!groups.length || total <= 0) return null;
  const who = (list: Subscription[]) =>
    list.length <= 2 ? list.map((s) => s.name).join(t(" e ")) : t("{n} serviços", { n: list.length });
  const label = groups.map((g) => `${g.name} ${money(g.v)}`).join(" · ");
  return (
    <div className="flex w-full" style={{ height: MARK_H, gap: 1.5 * MARK_K }} role="img" aria-label={t("Gastos por categoria: {l}", { l: label })}>
      {groups.map((g, i) => {
        const share = g.v / total;
        const wide = share > 0.4;
        const tiny = share < 0.16;
        return (
          <motion.div
            key={g.name}
            className={`flex min-w-12 flex-col overflow-hidden bg-card text-text ${wide ? "items-start p-4" : "items-center px-1 py-4"}`}
            style={{ borderRadius: MARK_RADII[i] }}
            initial={reduce ? false : { flexGrow: 0, flexBasis: 0 }}
            animate={{ flexGrow: g.v / total, flexBasis: 0 }}
            transition={{ type: "spring", stiffness: 140, damping: 24, delay: reduce ? 0 : i * 0.08 }}
          >
            <span className={`w-full truncate font-semibold ${wide ? "text-[15px] leading-5" : `text-center ${tiny ? "text-[11px]" : "text-[12px]"} leading-4`}`}>{g.name}</span>
            {wide && <span className="t-caption w-full truncate text-text-2">{who(g.list)}</span>}
            <span className={`mt-auto font-medium tabular-nums ${wide ? "text-[15px] leading-5" : "text-[13px] leading-4"}`}>
              {wide ? money(g.v) : Math.round(g.v)}
            </span>
          </motion.div>
        );
      })}
    </div>
  );
}

/** Três cartões na diagonal de 14° da abertura, com a marca no meio. Usado nas telas vazias. */
export function DiagonalArt() {
  const tile = "absolute size-[52px] rotate-[14deg] rounded-[14px] shadow-card";
  return (
    <span aria-hidden="true" className="relative block h-[72px] w-[184px]">
      <span className={`${tile} left-1 top-2 border border-border-card bg-card`} />
      <span className={`${tile} right-1 top-2 border border-border-card bg-card`} />
      <span className={`${tile} left-1/2 top-1 flex -translate-x-1/2 items-center justify-center bg-brand text-on-brand`}>
        <Mark size={28} />
      </span>
    </span>
  );
}
