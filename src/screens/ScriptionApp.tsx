"use client";

import { AnimatePresence, MotionConfig, motion, type Variants } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { AppHeader } from "@/components/ui/AppHeader";
import { Cover } from "@/components/ui/Cover";
import { NavBar } from "@/components/ui/NavBar";
import { Tour } from "@/components/ui/Tour";
import { LANG_KEY, LANGS, setCurrentLang, type Lang } from "@/lib/i18n";
import { NO_SUBS, ONBOARDED_KEY, PREFS_KEY, PROFILE_KEY, RouterProvider, SUBS_KEY, StoreProvider, useRouter, useStore, type Direction } from "@/lib/store";
import { Calendar } from "./Calendar";
import { Catalog } from "./Catalog";
import { News } from "./News";
import { NewsDetail } from "./NewsDetail";
import { Notices } from "./Notices";
import { Dashboard } from "./Dashboard";
import { Detail } from "./Detail";
import { Settings } from "./Settings";
import { Insights } from "./Insights";
import { Prints } from "./Prints";
import { Profile } from "./Profile";
import { SubscriptionForm } from "./SubscriptionForm";
import { Subscriptions } from "./Subscriptions";
import { Welcome } from "./Welcome";
import { startOfDay, TODAY } from "@/lib/data";
import { useDragScroll } from "@/lib/useDragScroll";

const TABS = ["/painel", "/inscricoes", "/calendario", "/novidades", "/ajustes"];

function resolve(path: string) {
  let m;
  if (path === "/painel") return <Dashboard />;
  if (path === "/inscricoes") return <Subscriptions />;
  if (path === "/calendario") return <Calendar />;
  if (path === "/novidades") return <News />;
  if (path === "/ajustes") return <Settings />;
  if (path === "/avisos") return <Notices />;
  if (path === "/insights" || path === "/estatisticas") return <Insights />;
  if (path === "/perfil") return <Profile />;
  if (path === "/adicionar") return <Catalog />;
  if (path === "/adicionar/prints") return <Prints />;
  if ((m = path.match(/^\/adicionar\/fila\/(\d+)\/([^/]+)$/))) {
    const ids = m[2].split(",");
    const i = Number(m[1]);
    return <SubscriptionForm serviceId={ids[i]} queue={{ ids, index: i }} />;
  }
  if ((m = path.match(/^\/adicionar\/outro(?:\/(.+))?$/)))
    return <SubscriptionForm serviceId="outro" presetName={m[1] ? decodeURIComponent(m[1]) : undefined} />;
  if ((m = path.match(/^\/adicionar\/([^/]+)$/))) return <SubscriptionForm serviceId={m[1]} />;
  if ((m = path.match(/^\/inscricao\/([^/]+)\/editar$/))) return <SubscriptionForm id={m[1]} />;
  if ((m = path.match(/^\/inscricao\/([^/]+)$/))) return <Detail id={m[1]} />;
  if ((m = path.match(/^\/novidades\/([^/]+)$/))) return <NewsDetail id={m[1]} />;
  return <Welcome />;
}

// Transições só com transform e opacity. Com "reduzir movimento", MotionConfig desliga o deslocamento.
const variants: Variants = {
  enter: (d: Direction) => ({
    opacity: 0,
    x: d === "forward" ? 32 : d === "back" ? -32 : 0,
    y: d === "up" ? 48 : 0,
  }),
  center: {
    opacity: 1,
    x: 0,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 420,
      damping: 40,
      opacity: { duration: 0.18 },
    },
  },
  exit: { opacity: 0, transition: { duration: 0.12 } },
};

function Shell() {
  const { path, dir } = useRouter();
  const { state, dispatch } = useStore();
  useDragScroll();
  const tab = TABS.find((t) => t === path);
  // Antes de desenhar: datas, avisos e textos fora de componentes leem o idioma daqui.
  setCurrentLang(state.lang);
  const loaded = useRef(false);
  // "pending" até ler o localStorage: cobre a tela para o onboarding não piscar antes da capa.
  const [cover, setCover] = useState<"pending" | "show" | "hide">("pending");

  // Primeira abertura: capa e depois o onboarding. Nas próximas, abre direto no Painel.
  useEffect(() => {
    const atStart = (window.location.hash.replace(/^#/, "") || "/") === "/";
    const first = atStart && !window.localStorage.getItem(ONBOARDED_KEY);
    if (atStart && !first) window.location.replace("#/painel");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- depende do localStorage, só existe no navegador
    setCover(first ? "show" : "hide");
    // Idioma e conta salvos neste navegador.
    const lang = window.localStorage.getItem(LANG_KEY) as Lang | null;
    if (lang && LANGS.some((l) => l.value === lang)) dispatch({ type: "lang", lang });
    try {
      const p = window.localStorage.getItem(PROFILE_KEY);
      if (p) dispatch({ type: "profile", profile: JSON.parse(p) });
    } catch {}
    try {
      const subs = window.localStorage.getItem(SUBS_KEY);
      if (subs) dispatch({ type: "load", subs: JSON.parse(subs) });
    } catch {}
    try {
      const p = JSON.parse(window.localStorage.getItem(PREFS_KEY) ?? "null");
      if (p && typeof p.budget === "number" && Array.isArray(p.pending) && typeof p.reminderDays === "number")
        dispatch({ type: "loadPrefs", prefs: { budget: p.budget, pending: p.pending, reminderDays: p.reminderDays } });
    } catch {}
    loaded.current = true;
  }, [dispatch]);

  useEffect(() => {
    document.documentElement.lang = LANGS.find((l) => l.value === state.lang)!.htmlLang;
    if (!loaded.current) return;
    try {
      window.localStorage.setItem(LANG_KEY, state.lang);
      if (state.profile) window.localStorage.setItem(PROFILE_KEY, JSON.stringify(state.profile));
      else window.localStorage.removeItem(PROFILE_KEY);
    } catch {}
  }, [state.lang, state.profile]);

  // O app ficou aberto e o dia virou: ao voltar para ele, recarrega para "hoje" ser o dia certo.
  useEffect(() => {
    const onShow = () => {
      if (!document.hidden && startOfDay(new Date()).getTime() !== TODAY.getTime()) window.location.reload();
    };
    document.addEventListener("visibilitychange", onShow);
    return () => document.removeEventListener("visibilitychange", onShow);
  }, []);

  // As inscrições ficam guardadas: recarregar a página não apaga o que a pessoa adicionou. Enquanto a lista ainda é
  // a vazia do começo (NO_SUBS, a mesma referência), nada é gravado: senão a abertura apagaria a lista salva antes de
  // ela ser lida. Qualquer mudança (adicionar, excluir, ler a salva) cria uma lista nova, e aí grava.
  useEffect(() => {
    if (state.subs === NO_SUBS) return;
    try {
      window.localStorage.setItem(SUBS_KEY, JSON.stringify(state.subs));
    } catch {}
  }, [state.subs]);

  // Orçamento, serviços a completar e lembrete padrão, com o mesmo cuidado: só grava depois da primeira mudança.
  useEffect(() => {
    if (!state.prefsReady) return;
    try {
      window.localStorage.setItem(PREFS_KEY, JSON.stringify({ budget: state.budget, pending: state.pending, reminderDays: state.reminderDays }));
    } catch {}
  }, [state.prefsReady, state.budget, state.pending, state.reminderDays]);

  // Na moldura do computador a borda da tela cai no meio de um pixel, e o navegador mistura nela a cor de trás. Por isso
  // o fundo é escuro na abertura e no primeiro acesso, e as telas ficam escondidas enquanto a abertura as cobre.
  const covered = cover !== "hide";
  const darkBehind = covered || path === "/";

  return (
    <div data-app-root data-theme={state.theme} className={`relative h-full w-full overflow-hidden text-text transition-colors duration-300 ${darkBehind ? "bg-brand" : "bg-app"}`}>
      {/* Trocar o idioma remonta as telas, para todos os textos saírem no idioma novo. */}
      <div key={state.lang} className={covered ? "invisible contents" : "contents"}>
      <AnimatePresence initial={false} mode="wait" custom={dir}>
        <motion.div key={path} className="absolute inset-0" custom={dir} variants={variants} initial="enter" animate="center" exit="exit">
          {resolve(path)}
        </motion.div>
      </AnimatePresence>
      {tab && (
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20">
          <AppHeader dark={tab === "/painel"} />
        </div>
      )}
      {tab && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20">
          <NavBar active={tab} />
        </div>
      )}
      {state.tour !== null && path === "/painel" && <Tour step={state.tour} />}
      </div>
      <div id="scription-overlay" className="pointer-events-none absolute inset-0 z-40" />
      <AnimatePresence>
        {cover === "pending" && (
          <motion.div key="pending" aria-hidden="true" className="absolute inset-0 z-50 bg-brand" exit={{ opacity: 0, transition: { duration: 0.15 } }} />
        )}
        {cover === "show" && <Cover key="cover" onDone={() => setCover("hide")} />}
      </AnimatePresence>
    </div>
  );
}

export function ScriptionApp() {
  return (
    <MotionConfig reducedMotion="user">
      <StoreProvider>
        <RouterProvider>
          <Shell />
        </RouterProvider>
      </StoreProvider>
    </MotionConfig>
  );
}
