"use client";

import { Bell, Plus } from "lucide-react";
import { Mark } from "@/components/ui/Mark";
import { IconButton } from "@/components/ui/primitives";
import { plural, t } from "@/lib/i18n";
import { useNotices, useRouter } from "@/lib/store";

/**
 * Header fixo das abas: marca à esquerda, Avisos e Adicionar à direita.
 * Vidro fechado (85% do fundo): o conteúdo passa por trás com desfoque, mas o cartão do total, que é invertido em
 * relação ao tema, não apaga o logo nem os ícones.
 * Sem suporte a desfoque, ou com "reduzir transparência", fica opaco.
 * No Painel (`dark`), continua o topo escuro da tela: mesma cor, sem linha nem brilho embaixo.
 */
export function AppHeader({ dark = false }: { dark?: boolean }) {
  const { go } = useRouter();
  const { unread } = useNotices();
  return (
    <header
      data-theme={dark ? "dark" : undefined}
      className={`pointer-events-auto flex items-center justify-between border-b px-4 pb-2 pt-[52px] ${
        dark
          ? "border-transparent bg-(--top)"
          : "border-divider/80 bg-app supports-[backdrop-filter]:bg-app/85 supports-[backdrop-filter]:backdrop-blur-2xl supports-[backdrop-filter]:backdrop-saturate-150 [@media(prefers-reduced-transparency:reduce)]:bg-app [@media(prefers-reduced-transparency:reduce)]:backdrop-blur-none"
      }`}
      style={dark ? undefined : { boxShadow: "inset 0 -1px 0 var(--glass-edge)" }}
    >
      <span className="flex items-center gap-2.5 text-text">
        <Mark size={26} />
        <span className="text-[20px] font-display font-black leading-none tracking-[-0.045em]">Scription</span>
      </span>
      <div className="flex items-center gap-2">
        <span className="relative">
          <IconButton
            icon={Bell}
            label={unread ? plural(unread, "Avisos, 1 novo", "Avisos, {n} novos") : t("Avisos")}
            onClick={() => go("/avisos")}
          />
          {unread > 0 && (
            <span
              aria-hidden="true"
              className="t-nav pointer-events-none absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1 text-on-danger ring-2"
              style={{ "--tw-ring-color": dark ? "var(--top)" : "var(--app)" } as React.CSSProperties}
            >
              {unread}
            </span>
          )}
        </span>
        <IconButton data-tour="add" icon={Plus} label={t("Adicionar inscrição")} variant="action" onClick={() => go("/adicionar", "up")} />
      </div>
    </header>
  );
}
