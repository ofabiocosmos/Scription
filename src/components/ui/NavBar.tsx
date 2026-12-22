"use client";

import { CalendarDays, LayoutGrid, List, Newspaper, SlidersHorizontal } from "lucide-react";
import { t } from "@/lib/i18n";
import { useRouter } from "@/lib/store";

const ITEMS = [
  { path: "/painel", label: "Painel", icon: LayoutGrid },
  { path: "/inscricoes", label: "Inscrições", icon: List },
  { path: "/calendario", label: "Calendário", icon: CalendarDays },
  { path: "/novidades", label: "Novidades", icon: Newspaper },
  { path: "/ajustes", label: "Ajustes", icon: SlidersHorizontal },
];

const SLOT = 48; // alvo de toque
const GAP = 6;

/**
 * Pílula curta: só ícones, no centro, com um círculo cheio que desliza até a tela atual. Os nomes ficam no aria-label
 * (leitores de tela) e no title (mouse). O fundo suave atrás dela apaga a lista antes de chegar aos ícones.
 */
export function NavBar({ active }: { active: string }) {
  const { go } = useRouter();
  const current = ITEMS.findIndex((i) => i.path === active);
  return (
    <div className="relative flex justify-center pb-6">
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-app from-55% to-transparent" />
      <nav aria-label={t("Principal")} className="pointer-events-auto relative flex rounded-full bg-card p-1.5 shadow-card" style={{ gap: GAP }}>
        {/* Tempo e curva de https://microinteractions.dev/tab-indicator/: trocar no meio do caminho vira dali mesmo. */}
        <span
          aria-hidden="true"
          className="absolute left-1.5 top-1.5 rounded-full bg-text transition-transform duration-[250ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
          style={{ width: SLOT, height: SLOT, transform: `translateX(${current * (SLOT + GAP)}px)` }}
        />
        {ITEMS.map(({ path, label, icon: Icon }, i) => {
          const on = i === current;
          return (
            <a
              key={path}
              href={`#${path}`}
              aria-label={t(label)}
              title={t(label)}
              aria-current={on ? "page" : undefined}
              data-tour={path === "/inscricoes" ? "nav-inscricoes" : undefined}
              onClick={(e) => {
                e.preventDefault();
                go(path, "tab");
              }}
              className={`relative flex cursor-pointer items-center justify-center rounded-full transition-colors duration-150 active:opacity-60 ${on ? "text-card" : "text-text-2"}`}
              style={{ width: SLOT, height: SLOT }}
            >
              <Icon size={22} strokeWidth={on ? 2 : 1.75} aria-hidden="true" />
            </a>
          );
        })}
      </nav>
    </div>
  );
}
