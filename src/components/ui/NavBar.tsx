"use client";

import { CalendarDays, LayoutGrid, List, Newspaper, SlidersHorizontal } from "lucide-react";
import { SelectedDot } from "@/components/ui/primitives";
import { t } from "@/lib/i18n";
import { useRouter } from "@/lib/store";

const ITEMS = [
  { path: "/painel", label: "Painel", icon: LayoutGrid },
  { path: "/inscricoes", label: "Inscrições", icon: List },
  { path: "/calendario", label: "Calendário", icon: CalendarDays },
  { path: "/novidades", label: "Novidades", icon: Newspaper },
  { path: "/ajustes", label: "Ajustes", icon: SlidersHorizontal },
];

/** Barra flutuante: ícone + texto em todos os itens; a tela atual fica em tinta forte com o ponto embaixo e tem aria-current. */
export function NavBar({ active }: { active: string }) {
  const { go } = useRouter();
  return (
    <nav
      aria-label={t("Principal")}
      // Vidro total (Glass do Figma): fundo quase transparente, desfoque forte, refração imitada com saturação
      // e brilho, e borda de luz. Sem suporte a desfoque, ou com "reduzir transparência", fica opaco.
      className="pointer-events-auto mx-4 mb-4 flex h-20 items-center justify-between rounded-xl border border-[var(--glass-edge)] bg-card px-1 py-2 supports-[backdrop-filter]:bg-card/20 supports-[backdrop-filter]:backdrop-blur-2xl supports-[backdrop-filter]:backdrop-brightness-110 supports-[backdrop-filter]:backdrop-saturate-200 [@media(prefers-reduced-transparency:reduce)]:bg-card [@media(prefers-reduced-transparency:reduce)]:backdrop-blur-none"
      style={{
        boxShadow:
          "inset 0 1px 0 var(--glass-edge), inset 0 -1px 0 rgb(255 255 255 / 0.1), inset 1px 0 0 rgb(255 255 255 / 0.12), inset -1px 0 0 rgb(255 255 255 / 0.12), var(--shadow-card)",
      }}
    >
      {ITEMS.map(({ path, label, icon: Icon }) => {
        const on = path === active;
        return (
          <a
            key={path}
            href={`#${path}`}
            aria-current={on ? "page" : undefined}
            data-tour={path === "/inscricoes" ? "nav-inscricoes" : undefined}
            onClick={(e) => {
              e.preventDefault();
              go(path, "tab");
            }}
            className="relative flex h-16 flex-1 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg"
          >
            <Icon size={22} strokeWidth={on ? 2 : 1.75} aria-hidden="true" className={on ? "text-text" : "text-text-2"} />
            <span className={`t-nav ${on ? "font-semibold text-text" : "text-text-2"}`}>{t(label)}</span>
            <SelectedDot on={on} className="bottom-0" />
          </a>
        );
      })}
    </nav>
  );
}
