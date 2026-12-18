"use client";

import { Undo2 } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

/**
 * Aviso curto acima da barra de navegação: uma pílula pequena e centralizada, com a frase e o ícone da ação
 * (ex.: Desfazer) separados por um traço fino. `action` é o nome da ação, lido pelos leitores de tela.
 * Some sozinho depois de `duration` ms; não rouba o foco (leitores de tela ouvem pelo role="status").
 * Use dentro de <AnimatePresence> e troque a `key` a cada aviso novo.
 */
export function Toast({
  message,
  action,
  onAction,
  onDone,
  duration = 5000,
}: {
  message: string;
  action: string;
  onAction: () => void;
  onDone: () => void;
  duration?: number;
}) {
  const doneRef = useRef(onDone);
  useEffect(() => {
    doneRef.current = onDone;
  });
  useEffect(() => {
    const t = window.setTimeout(() => doneRef.current(), duration);
    return () => window.clearTimeout(t);
  }, [duration]);

  const host = typeof document !== "undefined" ? document.getElementById("lure-overlay") : null;
  const toast = (
    <div className="pointer-events-none absolute inset-x-4 bottom-[112px] flex justify-center">
      <motion.div
        role="status"
        className="pointer-events-auto flex h-11 min-w-0 items-center gap-2.5 rounded-full bg-text pl-4 pr-1 text-app shadow-[0_6px_20px_rgb(0_0_0/0.18)]"
        initial={{ opacity: 0, y: 16, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, transition: { duration: 0.15 } }}
        transition={{ type: "spring", stiffness: 520, damping: 34 }}
      >
        {/* Texto regular e um pouco apagado (85% da cor do fundo da tela sobre a pílula, ~11:1): sutil, mas legível. */}
        <span className="min-w-0 truncate text-[14px] leading-5 text-app/85">{message}</span>
        <span aria-hidden="true" className="h-5 w-px shrink-0 bg-app/20" />
        <button
          type="button"
          onClick={onAction}
          aria-label={action}
          className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-app"
        >
          <Undo2 size={18} strokeWidth={2} aria-hidden="true" />
        </button>
      </motion.div>
    </div>
  );
  return host ? createPortal(toast, host) : toast;
}
