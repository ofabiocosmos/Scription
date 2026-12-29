"use client";

import { motion, useMotionValue, useMotionValueEvent } from "motion/react";
import { useRef } from "react";
import { t } from "@/lib/i18n";

/** Cada traço vale R$ 10 e fica a 12px do outro. A régua vai até R$ 2.000; acima disso, só digitando. */
const STEP = 10;
const GAP = 12;
const MAX_TICKS = 200;
const TICKS = Array.from({ length: MAX_TICKS + 1 }, (_, i) => i);

const show = (v: number) => `R$ ${v.toLocaleString("pt-BR")}`;
const toX = (v: number) => -Math.min(v / STEP, MAX_TICKS) * GAP;

/**
 * Orçamento em número grande, com uma régua embaixo: arrastar a régua muda de 10 em 10, tocar no número deixa digitar
 * qualquer valor (sem centavos). No teclado, as setas mudam 10 e Page Up/Down, 100. Só para o fundo escuro do onboarding.
 */
export function BudgetRuler({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const x = useMotionValue(toX(value));
  // Quando o número é digitado, a régua vai atrás dele: esse movimento não pode arredondar o que a pessoa digitou.
  const following = useRef(false);

  useMotionValueEvent(x, "change", (v) => {
    if (following.current) return;
    onChange(Math.min(MAX_TICKS, Math.max(0, Math.round(-v / GAP))) * STEP);
  });

  const set = (v: number) => {
    x.stop();
    following.current = true;
    x.set(toX(v));
    following.current = false;
    onChange(v);
  };

  const digits = String(value).length;
  return (
    <div className="flex flex-col">
      <input
        aria-label={t("Orçamento mensal")}
        inputMode="numeric"
        enterKeyHint="done"
        autoComplete="off"
        value={show(value)}
        onFocus={(e) => e.currentTarget.select()}
        onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
        onChange={(e) => {
          const d = e.target.value.replace(/\D/g, "").replace(/^0+/, "");
          if (d.length <= 5) set(Number(d || 0));
        }}
        className="h-[104px] w-full cursor-text rounded-control bg-transparent text-center font-display font-bold tracking-[-0.03em] tabular-nums text-start-light outline-none"
        style={{ fontSize: digits <= 3 ? 88 : digits === 4 ? 72 : 60 }}
      />
      <div
        role="slider"
        tabIndex={0}
        aria-label={t("Orçamento mensal")}
        aria-valuemin={0}
        aria-valuemax={MAX_TICKS * STEP}
        aria-valuenow={Math.min(value, MAX_TICKS * STEP)}
        aria-valuetext={show(value)}
        onKeyDown={(e) => {
          const by = { ArrowRight: STEP, ArrowUp: STEP, ArrowLeft: -STEP, ArrowDown: -STEP, PageUp: 100, PageDown: -100 }[e.key];
          const next = e.key === "Home" ? 0 : e.key === "End" ? MAX_TICKS * STEP : by ? value + by : null;
          if (next === null) return;
          e.preventDefault();
          set(Math.min(MAX_TICKS * STEP, Math.max(0, next)));
        }}
        className="relative -mx-4 mt-6 h-16 overflow-hidden"
      >
        <motion.div
          drag="x"
          dragConstraints={{ left: -MAX_TICKS * GAP, right: 0 }}
          dragElastic={0.08}
          dragTransition={{ power: 0.12, timeConstant: 180, modifyTarget: (v) => Math.round(v / GAP) * GAP }}
          className="absolute inset-y-0 left-1/2 -ml-[400px] flex cursor-grab items-center px-[400px] active:cursor-grabbing"
          style={{ x, touchAction: "pan-y" }}
        >
          {TICKS.map((i) => (
            <span key={i} aria-hidden="true" className="relative h-10 w-0 shrink-0" style={{ marginRight: i < MAX_TICKS ? GAP : 0 }}>
              <span className={`absolute left-0 top-1/2 w-0.5 -translate-x-1/2 -translate-y-1/2 rounded-full ${i % 5 === 0 ? "h-10 bg-start-mark" : "h-6 bg-start-mark-soft"}`} />
            </span>
          ))}
        </motion.div>
        <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-1/2 w-1 -translate-x-1/2 rounded-full bg-start-light" />
      </div>
    </div>
  );
}
