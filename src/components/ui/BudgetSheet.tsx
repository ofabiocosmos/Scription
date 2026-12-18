"use client";

import { useEffect, useId, useRef, useState } from "react";
import { BudgetBar } from "@/components/ui/blocks";
import { Button } from "@/components/ui/primitives";
import { RollingCounter } from "@/components/ui/RollingCounter";
import { Sheet } from "@/components/ui/Sheet";
import { brl, MAX_BUDGET, maskMoney, money, parseMoney } from "@/lib/data";
import { t } from "@/lib/i18n";

const STEP = 50;

/** Separador de milhar do idioma atual, tirado da própria formatação de dinheiro (1.000,00 → "."). */
const GROUP = money(1000).replace(/\d/g, "").charAt(0) || ".";

/**
 * Folha inferior para ajustar o orçamento mensal. O valor rola como odômetro (RollingCounter): − / + de R$ 50,
 * segurar repete mais rápido, arrastar o número para cima ou para baixo também muda. Um toque no número abre o
 * campo para digitar qualquer valor, com centavos.
 */
export function BudgetSheet({
  budget,
  used,
  onSave,
  onClose,
}: {
  budget: number;
  used: number;
  onSave: (v: number) => void;
  onClose: () => void;
}) {
  const [value, setValue] = useState(budget);
  const [draft, setDraft] = useState(money(budget));
  const [error, setError] = useState<string>();
  const [typing, setTyping] = useState(false);
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (typing) inputRef.current?.select();
  }, [typing]);

  const set = (v: number) => {
    const n = Math.min(MAX_BUDGET, Math.max(0, Math.round(v * 100) / 100));
    setValue(n);
    setDraft(money(n));
    setError(undefined);
  };
  const cents = money(value).slice(-3); // ",00", ",90"…

  function save() {
    const v = parseMoney(draft);
    if (v === null || v <= 0) return setError(t("Informe um valor maior que zero, por exemplo 500,00."));
    onSave(v);
  }

  return (
    <Sheet title={t("Orçamento mensal")} description={t("Quanto você quer gastar por mês com assinaturas.")} onClose={onClose}>
      <form
        noValidate
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        {typing ? (
          <label htmlFor={inputId} className="flex h-[74px] min-w-0 items-center justify-center gap-1.5 rounded-[16px] bg-subtle">
            <span className="sr-only">{t("Valor do orçamento em reais")}</span>
            <span aria-hidden="true" className="t-strong text-text-2">
              R$
            </span>
            <input
              ref={inputRef}
              id={inputId}
              inputMode="numeric"
              placeholder="0,00"
              value={draft}
              // Máscara de moeda, como no valor da assinatura, mas até R$ 99.999,99 (a soma de várias).
              onChange={(e) => {
                const masked = maskMoney(e.target.value, MAX_BUDGET);
                if (masked === null) return;
                setDraft(masked);
                const v = parseMoney(masked);
                if (v !== null) setValue(v);
              }}
              onBlur={() => {
                const v = parseMoney(draft);
                if (v !== null) set(v);
                setTyping(false);
              }}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? `${inputId}-err` : `${inputId}-hint`}
              className="w-[7ch] min-w-0 rounded-sm bg-transparent text-center text-[42px] font-display font-medium leading-[64px] tracking-[-0.02em] text-text tabular-nums outline-none"
              style={{ fieldSizing: "content" } as React.CSSProperties}
            />
          </label>
        ) : (
          <RollingCounter
            value={value}
            onChange={set}
            step={STEP}
            min={STEP}
            max={MAX_BUDGET}
            cell={64}
            corner={21}
            group={GROUP}
            prefix="R$"
            suffix={cents}
            onTap={() => setTyping(true)}
            labels={{
              less: t("Diminuir R$ {n}", { n: STEP }),
              more: t("Aumentar R$ {n}", { n: STEP }),
              count: t("Valor do orçamento. Arraste para cima ou para baixo, ou aperte Enter para digitar."),
              valueText: brl(value),
            }}
          />
        )}
        {error ? (
          <p id={`${inputId}-err`} role="alert" className="t-caption -mt-2 text-center text-danger">
            {error}
          </p>
        ) : (
          <p id={`${inputId}-hint`} className="t-caption -mt-2 text-center text-text-2">
            {typing ? t("Digite o valor e toque fora para voltar.") : t("Arraste o valor ou use − e +. Toque nele para digitar.")}
          </p>
        )}

        <BudgetBar used={used} budget={value} />

        <Button type="submit">{t("Salvar orçamento")}</Button>
      </form>
    </Sheet>
  );
}
