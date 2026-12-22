"use client";

import { AnimatePresence } from "motion/react";
import { useState } from "react";
import { BudgetSheet } from "@/components/ui/BudgetSheet";
import { MonthRuler } from "@/components/ui/MonthRuler";
import { GiantTotal } from "@/components/ui/details";
import { BudgetRing, SubscriptionRow } from "@/components/ui/blocks";
import { Card, Section } from "@/components/ui/primitives";
import { brl, budgetLevel, cap, daysUntil, getService, inTrial, trialBadge, money, monthName, monthlyTotal, myPrice, parseDate, relative, shortDate, type Subscription, TODAY, upcoming } from "@/lib/data";
import { plural, t } from "@/lib/i18n";
import { useRouter, useStore } from "@/lib/store";
import { EmptyStart, PendingRow, Screen } from "./shared";

const LIST_MAX = 5;

/** Próximas cobranças por prazo: já passou, esta semana (7 dias), resto do mês e cada mês seguinte. Mostra até
    LIST_MAX linhas; a soma só aparece quando o grupo está inteiro na tela, para bater com as linhas. */
function groupByDue(subs: Subscription[]) {
  const all = new Map<string, { key: string; label: string; subs: Subscription[] }>();
  for (const s of subs) {
    const d = parseDate(s.nextDate);
    const n = daysUntil(d);
    const thisMonth = d.getMonth() === TODAY.getMonth() && d.getFullYear() === TODAY.getFullYear();
    const m = monthName(d.getMonth());
    const [key, label] =
      n < 0 ? ["antes", t("Antes de hoje")]
      : n <= 7 ? ["semana", t("Esta semana")]
      : thisMonth ? ["mes", t("Ainda em {m}", { m })]
      : [`${d.getFullYear()}-${d.getMonth()}`, t("Em {m}", { m: d.getFullYear() > TODAY.getFullYear() + 1 ? `${m} ${d.getFullYear()}` : m })];
    const g = all.get(key) ?? { key, label, subs: [] };
    g.subs.push(s);
    all.set(key, g);
  }
  let left = LIST_MAX;
  return [...all.values()].flatMap((g) => {
    const shown = g.subs.slice(0, Math.max(left, 0));
    left -= shown.length;
    if (!shown.length) return [];
    return [{ ...g, subs: shown, sum: shown.length === g.subs.length ? g.subs.reduce((tot, s) => tot + myPrice(s), 0) : null }];
  });
}

export function Dashboard() {
  const { state, dispatch } = useStore();
  const { go } = useRouter();
  const [sheet, setSheet] = useState(false);
  const subs = upcoming(state.subs);
  const pending = state.pending;
  const started = subs.length > 0 || pending.length > 0;
  const total = monthlyTotal(state.subs);
  const trials = upcoming(state.subs.filter(inTrial));
  const month = cap(monthName(TODAY.getMonth()));
  const level = budgetLevel(total, state.budget);
  const groups = groupByDue(subs);
  const budgetText =
    state.budget <= 0
      ? t("Sem orçamento")
      : level === "over"
        ? t("{v} acima do orçamento", { v: brl(total - state.budget) })
        : t("{v} livres de {b}", { v: brl(state.budget - total), b: brl(state.budget) });
  // Na etiqueta só o que sobra (ou passou); a frase inteira vai para o leitor de tela e para a folha do orçamento.
  const budgetShort =
    state.budget <= 0
      ? budgetText
      : level === "over"
        ? t("{v} acima", { v: money(total - state.budget) })
        : t("{v} livres", { v: money(state.budget - total) });

  return (
    <>
    <Screen label={t("Painel")} tab>
      <h1 tabIndex={-1} className="sr-only">
        {t("Painel")} · {month}
      </h1>

      {/* Topo escuro de ponta a ponta, que continua o header: o mês, o total e a régua com as cobranças do mês.
          Tocar no total abre os Insights; tocar na etiqueta do orçamento abre o ajuste. */}
      <div data-theme="dark" className={`-mx-4 -mt-[120px] rounded-b-[32px] bg-(--top) px-5 pb-5 pt-[118px] text-text ${started ? "" : "mb-3"}`}>
        <div data-tour="total" className="rounded-lg">
          <div className="flex min-h-[54px] flex-wrap items-center justify-between gap-x-3">
            <p aria-hidden="true" className="font-display text-[34px] font-bold leading-[42px] tracking-[-0.03em]">
              {month}
            </p>
            {started && (
              <button
                type="button"
                onClick={() => setSheet(true)}
                aria-haspopup="dialog"
                aria-label={`${budgetText}. ${t("Ajustar orçamento")}`}
                className="flex min-h-11 cursor-pointer items-center rounded-full transition-opacity duration-150 active:opacity-60"
              >
                <span className="flex h-9 items-center gap-2 rounded-full bg-[#2e2e2e] pl-2.5 pr-3.5 text-[14px] font-semibold tabular-nums leading-5">
                  {state.budget > 0 && <BudgetRing used={total} budget={state.budget} />}
                  <span className={state.budget > 0 ? "" : "pl-1"}>{budgetShort}</span>
                </span>
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => go("/insights")}
            aria-label={t("Total mensal: {v}. Abrir Insights", { v: brl(total) })}
            className="block w-full cursor-pointer rounded-md text-left transition-transform duration-150 active:scale-[0.98] motion-reduce:active:scale-100"
          >
            <GiantTotal value={total} />
          </button>
        </div>
        <div className="pt-8">
          <MonthRuler subs={state.subs} />
        </div>
        {trials.length > 0 && (
          // Testes grátis ficam fora do total e da régua até acabarem; aqui mostra quanto passam a custar e quando.
          <button
            type="button"
            onClick={() => go(`/inscricao/${trials[0].id}`)}
            className="t-strong -mb-2 mt-2 min-h-11 cursor-pointer rounded-sm text-left"
          >
            {plural(trials.length, "+ 1 teste grátis · vira {v} em {d}", "+ {n} testes grátis · o primeiro vira {v} em {d}", { v: brl(myPrice(trials[0])), d: shortDate(parseDate(trials[0].nextDate)) })}
          </button>
        )}
      </div>

      {!started ? (
        <EmptyStart
          title={t("Nenhuma inscrição ainda")}
        />
      ) : (
        <>
          {subs.length > 0 && (
          <Section
            id="proximas"
            title={t("Próximas cobranças")}
            meta={
              <button type="button" onClick={() => go("/inscricoes", "tab")} className="t-strong -mr-2 h-11 cursor-pointer rounded-full px-2 text-text">
                {t("Ver todas")}
              </button>
            }
          >
          <Card as="div" className="px-4 py-2">
            {groups.map((g) => (
              <section key={g.label} aria-labelledby={`prazo-${g.key}`}>
                <h3 id={`prazo-${g.key}`} className="t-caption flex justify-between pb-1 pt-3 text-text-2">
                  <span>{g.label}</span>
                  {g.sum !== null && <span className="tabular-nums">{money(g.sum)}</span>}
                </h3>
                {g.subs.map((s) => (
                  <SubscriptionRow
                    key={s.id}
                    logo={getService(s.serviceId)?.logo ?? null}
                    name={s.name}
                    meta={[shortDate(parseDate(s.nextDate)), relative(parseDate(s.nextDate))].join(" · ")}
                    price={myPrice(s)}
                    badge={trialBadge(s)}
                    onClick={() => go(`/inscricao/${s.id}`)}
                  />
                ))}
              </section>
            ))}
          </Card>
          </Section>
          )}
          {pending.length > 0 && (
            <Section id="completar" title={t("Complete as inscrições")}>
              <Card as="div" className="px-4 py-2">
                {pending.map((id) => (
                  <PendingRow key={id} serviceId={id} />
                ))}
              </Card>
            </Section>
          )}
        </>
      )}
    </Screen>
    <AnimatePresence>
      {sheet && (
        <BudgetSheet
          budget={state.budget}
          used={total}
          onClose={() => setSheet(false)}
          onSave={(value) => {
            dispatch({ type: "budget", value });
            setSheet(false);
          }}
        />
      )}
    </AnimatePresence>
    </>
  );
}
