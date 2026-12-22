"use client";

import type { LucideIcon } from "lucide-react";
import { Calendar, Check, ChevronDown } from "lucide-react";
import { useId, useState } from "react";
import { fullDate, parseDate } from "@/lib/data";
import { t } from "@/lib/i18n";

const press = "transition-transform duration-150 ease-out active:scale-[0.97] motion-reduce:active:scale-100";

export function Card({ className = "", children, as: Tag = "section", ...rest }: React.HTMLAttributes<HTMLElement> & { as?: "section" | "div" }) {
  return (
    <Tag className={`rounded-xl border border-border-card bg-card shadow-card ${className}`} {...rest}>
      {children}
    </Tag>
  );
}

/** Seção com o título fora do bloco: título em cima, conteúdo (cards) embaixo. */
export function Section({
  id,
  title,
  meta,
  className = "",
  children,
}: {
  id: string;
  title: string;
  meta?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={id} className={`flex flex-col gap-3 pt-2 ${className}`}>
      <div className="flex min-h-7 items-center justify-between gap-3 px-1">
        <h2 id={id} className="t-title-md text-text">
          {title}
        </h2>
        {meta}
      </div>
      {children}
    </section>
  );
}

type ButtonStyle = "primary" | "secondary" | "destructive";
export function Button({
  variant = "primary",
  className = "",
  ...rest
}: React.ComponentProps<"button"> & { variant?: ButtonStyle }) {
  // Principal: bloco escuro de 48 com raio 14. Secundário e destrutivo: só texto, sem caixa.
  const look =
    variant === "primary" ? "bg-action text-on-action" : variant === "destructive" ? "text-danger" : "text-text";
  return (
    <button
      type="button"
      className={`t-button inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-[14px] px-6 disabled:cursor-not-allowed disabled:opacity-40 ${press} ${look} ${className}`}
      {...rest}
    />
  );
}

export function IconButton({
  icon: Icon,
  label,
  variant = "surface",
  className = "",
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { icon: LucideIcon; label: string; variant?: "action" | "surface" | "ghost" }) {
  // Sem círculo: área de toque de 44, só o ícone de 22. `variant` fica por compatibilidade.
  void variant;
  return (
    <button
      type="button"
      aria-label={label}
      className={`inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-[12px] text-text disabled:cursor-not-allowed disabled:opacity-40 ${press} ${className}`}
      {...rest}
    >
      <Icon size={22} strokeWidth={1.75} aria-hidden="true" />
    </button>
  );
}

/** Ponto de 5px embaixo do item escolhido (chips, seletores e barra de navegação). */
export function SelectedDot({ on, className = "bottom-0.5" }: { on: boolean; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`absolute left-1/2 size-[5px] -translate-x-1/2 rounded-full bg-accent transition-opacity duration-200 ${on ? "opacity-100" : "opacity-0"} ${className}`}
    />
  );
}

/* Aba de filtro. O respiro de 10px de cada lado faz parte da área de toque; entre duas abas os respiros somam os
   20px do Figma. A fileira compensa o respiro da primeira aba (px-1.5 com -mx-4), então o texto dela começa na
   mesma linha do título e da lista. */
export function Chip({ selected, className = "", ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { selected: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={`relative h-11 cursor-pointer px-2.5 text-[15px] leading-5 ${press} ${
        selected ? "font-semibold text-text" : "font-medium text-text-2"
      } ${className}`}
      {...rest}
    >
      {rest.children}
      <SelectedDot on={selected} />
    </button>
  );
}

export function Divider() {
  return <div aria-hidden="true" className="h-px w-full bg-divider" />;
}

export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
  showLabel = true,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  showLabel?: boolean;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-2">
      <span id={id} className={showLabel ? "t-strong text-text" : "sr-only"}>
        {label}
      </span>
      <div role="radiogroup" aria-labelledby={id} className="flex gap-1">
        {options.map((o) => {
          const on = o.value === value;
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange(o.value)}
              className={`relative h-11 flex-1 cursor-pointer text-[15px] leading-5 transition-colors duration-200 ${
                on ? "font-semibold text-text" : "font-medium text-text-2"
              }`}
            >
              {o.label}
              <SelectedDot on={on} />
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-8 w-[52px] shrink-0 cursor-pointer items-center rounded-full px-1 transition-colors duration-200 ${
        checked ? "bg-action" : "bg-text-2"
      }`}
    >
      <span
        aria-hidden="true"
        className={`size-6 rounded-full transition-transform duration-200 ease-out ${
          checked ? "translate-x-5 bg-on-action" : "translate-x-0 bg-logo"
        }`}
      />
    </button>
  );
}

const fieldBox = "field flex h-12 items-center gap-2 rounded-[14px] border border-divider bg-card px-4";

export function TextField({
  label,
  hint,
  error,
  prefix,
  ...rest
}: Omit<React.InputHTMLAttributes<HTMLInputElement>, "prefix"> & { label: string; hint?: string; error?: string; prefix?: string }) {
  const id = useId();
  const desc = error ? `${id}-err` : hint ? `${id}-hint` : undefined;
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="t-strong text-text">
        {label}
      </label>
      <div className={fieldBox} style={error ? { borderColor: "var(--danger)" } : undefined}>
        {prefix && (
          <span aria-hidden="true" className="t-body shrink-0 text-[16px] text-text-2">
            {prefix}
          </span>
        )}
        <input
          id={id}
          aria-describedby={desc}
          aria-invalid={error ? true : undefined}
          className="t-body min-w-0 flex-1 bg-transparent text-[16px] text-text outline-none placeholder:text-text-2"
          {...rest}
        />
      </div>
      {error ? (
        <p id={`${id}-err`} role="alert" className="t-caption -mt-1 text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="t-caption -mt-1 text-text-2">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/** Data no idioma do app. O campo nativo (que segue o idioma do navegador) fica invisível por cima: o toque abre o
 * calendário do aparelho. Quem digita vê o campo nativo, porque a ordem de dia e mês ao digitar é a do navegador. */
export function DateField({
  label,
  hint,
  error,
  value,
  onChange,
}: {
  label: string;
  hint?: string;
  error?: string;
  value: string;
  onChange: (iso: string) => void;
}) {
  const id = useId();
  const [typing, setTyping] = useState(false);
  const desc = error ? `${id}-err` : hint ? `${id}-hint` : undefined;
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="t-strong text-text">
        {label}
      </label>
      <div className={`${fieldBox} relative`} style={error ? { borderColor: "var(--danger)" } : undefined}>
        <span aria-hidden="true" className={`t-body flex-1 text-[16px] ${typing ? "invisible" : value ? "text-text" : "text-text-2"}`}>
          {value ? fullDate(parseDate(value)) : t("Escolha a data")}
        </span>
        <input
          id={id}
          type="date"
          value={value}
          aria-describedby={desc}
          aria-invalid={error ? true : undefined}
          onChange={(e) => onChange(e.target.value)}
          onClick={(e) => {
            setTyping(false);
            try {
              e.currentTarget.showPicker();
            } catch {
              // Sem showPicker, o navegador abre o calendário do jeito dele.
            }
          }}
          onKeyDown={(e) => {
            if (/^(\d|Arrow(Up|Down|Left|Right)|Backspace|Delete)$/.test(e.key)) setTyping(true);
          }}
          onBlur={() => setTyping(false)}
          className={`t-body absolute inset-0 size-full cursor-pointer appearance-none bg-transparent pl-4 pr-12 text-[16px] text-text outline-none [&::-webkit-calendar-picker-indicator]:hidden ${typing ? "" : "opacity-0"}`}
        />
        <Calendar size={20} strokeWidth={1.75} aria-hidden="true" className="pointer-events-none shrink-0 text-text-2" />
      </div>
      {error ? (
        <p id={`${id}-err`} role="alert" className="t-caption -mt-1 text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="t-caption -mt-1 text-text-2">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function SelectField({
  label,
  hint,
  children,
  ...rest
}: React.SelectHTMLAttributes<HTMLSelectElement> & { label: string; hint?: string }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="t-strong text-text">
        {label}
      </label>
      <div className={`${fieldBox} relative`}>
        <select
          id={id}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className="t-body h-full min-w-0 flex-1 cursor-pointer appearance-none bg-transparent pr-8 text-[16px] text-text outline-none"
          {...rest}
        >
          {children}
        </select>
        <ChevronDown size={24} strokeWidth={1.75} aria-hidden="true" className="pointer-events-none absolute right-4 text-text-2" />
      </div>
      {hint && (
        <p id={`${id}-hint`} className="t-caption -mt-1 text-text-2">
          {hint}
        </p>
      )}
    </div>
  );
}

/** Caixa de seleção nativa (24px) com marca. O rótulo clicável fica com quem usa. */
export function Checkbox({ className = "", ...rest }: Omit<React.InputHTMLAttributes<HTMLInputElement>, "type">) {
  return (
    <span className={`relative flex size-6 shrink-0 ${className}`}>
      <input
        type="checkbox"
        className="peer absolute inset-0 cursor-pointer appearance-none rounded-[6px] border-2 border-text-2 checked:border-action checked:bg-action"
        {...rest}
      />
      <Check
        size={16}
        strokeWidth={2.5}
        aria-hidden="true"
        className="pointer-events-none absolute left-1 top-1 text-on-action opacity-0 peer-checked:opacity-100"
      />
    </span>
  );
}
