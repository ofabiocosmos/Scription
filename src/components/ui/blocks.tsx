"use client";

import { Check, ChevronRight, TrendingDown, type LucideIcon } from "lucide-react";
import { motion } from "motion/react";
import { Logo } from "./Logo";
import { brl, budgetLevel, money } from "@/lib/data";
import { t } from "@/lib/i18n";

export function SubscriptionRow({
  logo,
  name,
  meta,
  price,
  badge,
  onClick,
}: {
  logo: string | null;
  name: string;
  meta: string;
  /** Sem preço: inscrição que ainda falta completar. */
  price?: number;
  /** Etiqueta curta embaixo do nome, por exemplo "Teste grátis · termina em 2 dias". */
  badge?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${name}, ${meta}${badge ? `, ${badge}` : ""}${price === undefined ? "" : `, R$ ${money(price)}`}`}
      className="flex min-h-16 w-full cursor-pointer items-center gap-3 rounded-md py-3 text-left transition-opacity duration-150 active:opacity-60"
    >
      <Logo logo={logo} name={name} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="t-strong truncate text-text">{name}</span>
        <span className="t-caption truncate text-text-2">{meta}</span>
        {badge && <span className="t-caption mt-1 self-start whitespace-nowrap rounded-full bg-subtle px-2 py-0.5 text-text">{badge}</span>}
      </span>
      {price !== undefined && <span className="t-number text-text">{money(price)}</span>}
      <ChevronRight size={24} strokeWidth={1.75} aria-hidden="true" className="shrink-0 text-text-2" />
    </button>
  );
}

const LEVEL_COLOR = { ok: "bg-status-ok", warn: "bg-status-warn", over: "bg-status-over" } as const;
const LEVEL_STROKE = { ok: "stroke-status-ok", warn: "stroke-status-warn", over: "stroke-status-over" } as const;

/** Quanto do orçamento já foi usado, num anel de 18px. Decorativo: o texto ao lado diz o mesmo. */
export function BudgetRing({ used, budget }: { used: number; budget: number }) {
  const pct = Math.min(used / budget, 1);
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" strokeWidth="3" aria-hidden="true" className="shrink-0 -rotate-90">
      <circle cx="9" cy="9" r="7" className="stroke-[#5a5a5a]" />
      {pct > 0 && <circle cx="9" cy="9" r="7" pathLength={1} strokeDasharray={`${pct} 1`} className={LEVEL_STROKE[budgetLevel(used, budget)]} />}
    </svg>
  );
}

export function BudgetBar({ used, budget }: { used: number; budget: number }) {
  const level = budgetLevel(used, budget);
  const pct = budget > 0 ? Math.round((used / budget) * 100) : 0;
  const status =
    level === "over" ? t("{v} acima do orçamento", { v: brl(used - budget) }) : t("{p}% usado · {v} livres", { p: pct, v: brl(budget - used) });
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between">
        <span className="t-caps text-text-2">{t("Orçamento")}</span>
        <span className="t-number text-text">{brl(budget)}</span>
      </div>
      <div
        role="progressbar"
        aria-label={t("Uso do orçamento mensal")}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.min(pct, 100)}
        aria-valuetext={status}
        className="h-2 w-full overflow-hidden rounded-full bg-divider"
      >
        <motion.div
          className={`h-full w-full origin-left rounded-full ${LEVEL_COLOR[level]}`}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: Math.min(pct, 100) / 100 }}
          transition={{ type: "spring", stiffness: 120, damping: 22 }}
        />
      </div>
      <p className="flex items-center gap-1.5">
        <span aria-hidden="true" className={`size-2 shrink-0 rounded-full ${LEVEL_COLOR[level]}`} />
        <span className={`t-caption ${level === "ok" ? "text-text-2" : "font-medium text-text"}`}>{status}</span>
      </p>
    </div>
  );
}

export function PlanOption({ name, price, isCurrent, delta, shared = false }: { name: string; price: number; isCurrent: boolean; delta: number; shared?: boolean }) {
  return (
    <li
      className={`flex items-center gap-3 rounded-md bg-card p-4 ${
        isCurrent ? "border-2 border-action" : "border border-divider"
      }`}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="t-strong text-text">
          {name}
          {isCurrent && <span className="sr-only"> {t("(seu plano)")}</span>}
        </span>
        <span className={`t-caption flex items-center gap-1 ${isCurrent ? "text-text" : "text-text-2"}`}>
          {isCurrent ? (
            <>
              <Check size={16} strokeWidth={1.75} aria-hidden="true" /> {t("Seu plano")}
            </>
          ) : delta < 0 ? (
            <>
              <TrendingDown size={16} strokeWidth={1.75} aria-hidden="true" className="text-text" /> {t(shared ? "Economize {v}/mês na sua parte" : "Economize {v}/mês", { v: brl(-delta) })}
            </>
          ) : (
            <>{t(shared ? "+ {v}/mês na sua parte" : "+ {v}/mês", { v: brl(delta) })}</>
          )}
        </span>
      </div>
      <span className="t-number text-text">{money(price)}</span>
    </li>
  );
}

export function SettingsRow({
  icon: Icon,
  title,
  value,
  trailing,
}: {
  icon: LucideIcon;
  title: string;
  value?: string;
  trailing?: React.ReactNode;
}) {
  return (
    <div className="flex min-h-16 items-center gap-3 py-3">
      <span aria-hidden="true" className="flex size-6 shrink-0 items-center justify-center text-text">
        <Icon size={24} strokeWidth={1.75} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="t-strong text-text">{title}</span>
        {value && <span className="t-caption text-text-2">{value}</span>}
      </span>
      {trailing}
    </div>
  );
}
