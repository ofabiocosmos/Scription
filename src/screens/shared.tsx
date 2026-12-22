"use client";

import { useEffect, useRef } from "react";
import { DiagonalArt } from "@/components/ui/details";
import { SubscriptionRow } from "@/components/ui/blocks";
import { Button, Card } from "@/components/ui/primitives";
import { getService } from "@/lib/data";
import { t } from "@/lib/i18n";
import { useRouter } from "@/lib/store";

/** Área rolável de uma tela. Move o foco para o título ao entrar (leitores de tela). */
/** `tab`: tela de aba (header fixo em cima e barra embaixo). `withNav`: só reserva espaço embaixo. */
export function Screen({
  children,
  withNav = false,
  tab = false,
  label,
}: {
  children: React.ReactNode;
  withNav?: boolean;
  tab?: boolean;
  label: string;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const h = ref.current?.querySelector<HTMLElement>("h1");
    h?.focus({ preventScroll: true });
  }, []);
  return (
    <main
      ref={ref}
      aria-label={label}
      className={`no-scrollbar absolute inset-0 overflow-y-auto overscroll-contain px-4 ${tab ? "pt-[120px]" : "pt-[60px]"} ${withNav || tab ? "pb-28" : "pb-10"}`}
    >
      <div className="flex flex-col gap-3">{children}</div>
    </main>
  );
}

export function Title({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <h1 tabIndex={-1} className={`t-title-lg text-text outline-none ${className}`}>
      {children}
    </h1>
  );
}

export function TopBar({ left, title, right }: { left: React.ReactNode; title: string; right?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between">
      {left}
      <h1 tabIndex={-1} className="t-strong text-text-2 outline-none">
        {title}
      </h1>
      {right ?? <span className="size-12" aria-hidden="true" />}
    </div>
  );
}

/** Serviço escolhido no onboarding que ainda não tem plano nem data: tocar abre o formulário já com ele. */
export function PendingRow({ serviceId }: { serviceId: string }) {
  const { go } = useRouter();
  const svc = getService(serviceId);
  if (!svc) return null;
  return <SubscriptionRow logo={svc.logo} name={svc.name} meta={t("Falta plano e data")} onClick={() => go(`/adicionar/${serviceId}`)} />;
}

/** Começo sem inscrições (Painel e Inscrições): a arte da marca, um texto e os dois caminhos para adicionar.
    Os prints são o atalho: com um toque o app encontra várias assinaturas de uma vez. */
export function EmptyStart({ title, text }: { title: string; text?: string }) {
  const { go } = useRouter();
  return (
    <Card className="flex flex-col items-center gap-3 px-5 pb-4 pt-8 text-center">
      <DiagonalArt />
      <p className="t-strong text-text">{title}</p>
      {text && <p className="t-caption text-text-2">{text}</p>}
      <Button className="w-full" onClick={() => go("/adicionar", "up")}>
        {t("Adicionar inscrição")}
      </Button>
      <Button variant="secondary" className="h-11 underline underline-offset-4" onClick={() => go("/adicionar/prints", "up")}>
        {t("Ou envie prints das cobranças")}
      </Button>
    </Card>
  );
}
