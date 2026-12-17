"use client";

import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { useEffect, useId } from "react";

/**
 * Marca do Scription: a "Barra do total". Três pedaços que diminuem, como a barra dividida do Painel:
 * cada pedaço é um serviço. Desenhada numa grade de 24.
 */
export const BAR: { x: number; w: number; r: number }[] = [
  { x: 1.5, w: 11, r: 3 },
  { x: 14, w: 5, r: 2.5 },
  { x: 20.3, w: 2.4, r: 1.2 },
];
const BAR_Y = 6.5;
const BAR_H = 11;
const BAR_START = BAR[0].x;
const BAR_SPAN = BAR[2].x + BAR[2].w - BAR_START;

function Pieces({ opacity = 1 }: { opacity?: number }) {
  return (
    <>
      {BAR.map((p) => (
        <rect key={p.x} x={p.x} y={BAR_Y} width={p.w} height={BAR_H} rx={p.r} fill="currentColor" opacity={opacity} />
      ))}
    </>
  );
}

export function Mark({ size = 28, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <Pieces />
    </svg>
  );
}

/**
 * Marca que enche: a barra começa apagada e se preenche da esquerda para a direita conforme `step` vai de 0 a `steps`.
 * `from` é a etapa anterior, para a animação continuar de onde parou.
 */
export function ProgressMark({ step, from = step, steps = 4, size = 28 }: { step: number; from?: number; steps?: number; size?: number }) {
  const reduce = useReducedMotion();
  const id = useId();
  const k = useMotionValue(from);
  useEffect(() => {
    const c = animate(k, step, reduce ? { duration: 0 } : { type: "spring", stiffness: 120, damping: 20 });
    return () => c.stop();
  }, [k, step, reduce]);
  const width = useTransform(k, (v) => BAR_START + (BAR_SPAN * Math.max(0, Math.min(v, steps))) / steps);
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <clipPath id={id}>
          <motion.rect x={0} y={0} height={24} width={width} />
        </clipPath>
      </defs>
      <Pieces opacity={0.18} />
      <g clipPath={`url(#${id})`}>
        <Pieces />
      </g>
    </svg>
  );
}
