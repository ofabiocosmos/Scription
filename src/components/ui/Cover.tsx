"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { BAR } from "./Mark";
import { t } from "@/lib/i18n";

/**
 * Capa da primeira abertura: a barra do logo se preenche, um pedaço por vez, e entra o nome.
 * Passa sozinha em ~1,4 s; um toque (ou Enter/Espaço) pula. Com "reduzir movimento", só aparece e some.
 */
export function Cover({ onDone }: { onDone: () => void }) {
  const reduce = useReducedMotion();
  const doneRef = useRef(onDone);
  const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    doneRef.current = onDone;
  });
  useEffect(() => {
    btn.current?.focus({ preventScroll: true });
    const t = window.setTimeout(() => doneRef.current(), reduce ? 1000 : 1400);
    return () => window.clearTimeout(t);
  }, [reduce]);

  const rise = (delay: number) =>
    reduce
      ? { initial: { opacity: 0 }, animate: { opacity: 1, transition: { duration: 0.2 } } }
      : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0, transition: { delay, duration: 0.3, ease: [0.22, 1, 0.36, 1] as const } } };

  return (
    <motion.button
      ref={btn}
      type="button"
      onClick={onDone}
      aria-label={t("Scription. Toque para pular a abertura")}
      className="absolute inset-0 z-50 flex cursor-pointer flex-col items-center justify-center bg-brand text-on-brand outline-none"
      exit={{ opacity: 0, transition: { duration: 0.25 } }}
    >
      <svg width={110} height={110} viewBox="0 0 24 24" aria-hidden="true">
        {BAR.map((p, i) => (
          <g key={p.x}>
            <rect x={p.x} y={6.5} width={p.w} height={11} rx={p.r} fill="currentColor" opacity={0.25} />
            <motion.rect
              x={p.x}
              y={6.5}
              width={p.w}
              height={11}
              rx={p.r}
              fill="currentColor"
              initial={{ opacity: reduce ? 1 : 0 }}
              animate={{ opacity: 1 }}
              transition={reduce ? { duration: 0 } : { delay: 0.05 + i * 0.14, duration: 0.18 }}
            />
          </g>
        ))}
      </svg>
      <motion.span className="mt-5 text-[34px] font-black leading-tight tracking-[-0.045em]" {...rise(0.5)}>
        Scription
      </motion.span>
      <motion.span className="t-body mt-1 opacity-75" {...rise(0.58)}>
        {t("Suas assinaturas, sob controle.")}
      </motion.span>
      <motion.span className="t-caption absolute bottom-12 opacity-75" {...rise(0.7)}>
        {t("Toque para pular")}
      </motion.span>
    </motion.button>
  );
}
