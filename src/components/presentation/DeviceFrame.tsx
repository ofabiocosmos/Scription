"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";

const W = 402;
const H = 874;
const PAD = 15;

/**
 * Camada de apresentação (separada do app). Um único app montado:
 * - celular (<768px): tela cheia, sem moldura;
 * - tablet/desktop: iPhone 16 Pro desenhado em código, centralizado e escalado para caber, com cursor de toque.
 */
export function DeviceFrame({ children }: { children: React.ReactNode }) {
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const fit = () =>
      setScale(Math.min(1, (window.innerHeight - 48) / (H + PAD * 2), (window.innerWidth - 48) / (W + PAD * 2)));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  return (
    <div
      className="h-dvh w-full bg-[#d4d4d4] md:flex md:items-center md:justify-center"
      style={{ "--s": scale, "--ti-light": "#8a8783", "--ti": "#5c5a57", "--ti-dark": "#3a3937" } as React.CSSProperties}
    >
      <div className="h-full w-full md:h-[calc(904px*var(--s))] md:w-[calc(432px*var(--s))]">
        <div className="relative h-full w-full md:h-[904px] md:w-[432px] md:origin-top-left md:scale-(--s) md:p-[15px]">
          <Body />
          <div className="relative h-full w-full overflow-hidden md:rounded-[62px]">
            <TapArea>{children}</TapArea>
            {/* Dynamic Island, com a lente da câmera à direita */}
            <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-[14px] z-50 hidden h-[37px] w-[126px] -translate-x-1/2 rounded-full bg-black md:block">
              <span className="absolute right-[12px] top-1/2 size-[13px] -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_40%_35%,#26304a_0,#10131c_45%,#08090c_100%)]" />
            </div>
            <div aria-hidden="true" className="pointer-events-none absolute bottom-2 left-1/2 z-50 hidden h-[5px] w-[134px] -translate-x-1/2 rounded-full bg-black/25 md:block" />
          </div>
          {/* A moldura encolhe para caber na janela, e a borda da tela cai no meio de um pixel: o fundo claro aparecia ali
              como uma linha. Este aro, da cor da borda preta, cobre a emenda (2px para dentro e 2px para fora). */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-[13px] z-[70] hidden rounded-[64px] border-4 border-[#050505] md:block" />
        </div>
      </div>
    </div>
  );
}

// Botões do iPhone 16 Pro: lado, distância do topo e altura. O controle da câmera (o último) é rente ao aro.
const BUTTONS = [
  { side: "left", top: 172, height: 34 }, // Ação
  { side: "left", top: 236, height: 64 }, // volume +
  { side: "left", top: 316, height: 64 }, // volume −
  { side: "right", top: 272, height: 104 }, // lateral
  { side: "right", top: 586, height: 68, flush: true }, // controle da câmera
] as const;

/** Corpo do iPhone 16 Pro (432×904 para a tela de 402×874): aro de titânio, borda preta, botões e linhas das antenas. */
function Body() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden md:block">
      {BUTTONS.map((b) => (
        <span
          key={b.side + b.top}
          className={`absolute w-[6px] bg-[linear-gradient(to_bottom,var(--ti-dark),var(--ti)_8%,var(--ti)_92%,var(--ti-dark))] ${b.side === "left" ? "rounded-l-[2px]" : "rounded-r-[2px]"}`}
          style={{ [b.side]: "flush" in b ? -1 : -3, top: b.top, height: b.height }}
        />
      ))}
      <div className="absolute inset-0 rounded-[77px] bg-[linear-gradient(100deg,var(--ti-light),var(--ti)_12%,var(--ti-dark)_50%,var(--ti)_88%,var(--ti-light))] shadow-[0_30px_80px_rgba(0,0,0,0.22),inset_0_0_0_1px_var(--ti-dark),inset_0_0_2px_1.5px_var(--ti-light)]" />
      {["left-0 top-[96px]", "right-0 top-[96px]", "bottom-[96px] left-0", "bottom-[96px] right-0"].map((at) => (
        <span key={at} className={`absolute h-[5px] w-[5px] bg-(--ti-dark) ${at}`} />
      ))}
      <div className="absolute inset-[5px] rounded-[72px] bg-[#050505]" />
    </div>
  );
}

/** Cursor de toque (só com mouse): círculo no lugar da seta + onda no clique. Nunca intercepta eventos. */
function TapArea({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const [inside, setInside] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);

  const local = (e: React.PointerEvent) => {
    const el = ref.current!;
    const r = el.getBoundingClientRect();
    const s = r.width / el.offsetWidth || 1;
    return { x: (e.clientX - r.left) / s, y: (e.clientY - r.top) / s };
  };

  return (
    <div
      ref={ref}
      className="relative h-full w-full [@media(pointer:fine)]:cursor-none [@media(pointer:fine)]:[&_*]:cursor-none"
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const { x, y } = local(e);
        if (dot.current) dot.current.style.transform = `translate(${x - 14}px, ${y - 14}px)`;
        if (!inside) setInside(true);
      }}
      onPointerLeave={() => setInside(false)}
      onPointerDown={(e) => {
        if (e.pointerType !== "mouse") return;
        setPressed(true);
        const { x, y } = local(e);
        setRipples((r) => [...r, { id: e.timeStamp, x, y }]);
      }}
      onPointerUp={() => setPressed(false)}
    >
      {children}
      <div
        ref={dot}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 z-[60] size-7 rounded-full border border-white/80 bg-black/25"
        style={{ opacity: inside ? 1 : 0 }}
      >
        <div className={`size-full rounded-full transition-transform duration-150 ${pressed ? "scale-75" : "scale-100"}`} />
      </div>
      <AnimatePresence>
        {ripples.map((r) => (
          <motion.span
            key={r.id}
            aria-hidden="true"
            className="pointer-events-none absolute z-[59] size-10 rounded-full bg-black/20"
            style={{ left: r.x - 20, top: r.y - 20 }}
            initial={{ scale: 0.4, opacity: 0.6 }}
            animate={{ scale: 1.6, opacity: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            onAnimationComplete={() => setRipples((all) => all.filter((x) => x.id !== r.id))}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
