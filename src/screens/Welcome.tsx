"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/ui/Logo";
import { Mark, ProgressMark } from "@/components/ui/Mark";
import { Button, IconButton, TextField } from "@/components/ui/primitives";
import { LANGS, t } from "@/lib/i18n";
import { ONBOARDED_KEY, useRouter, useStore, type Profile } from "@/lib/store";

/**
 * Onboarding (direção A): idioma, quatro passos que alternam escuro e claro, e o login preto.
 * Não há acesso de convidado: o app só abre com conta. Cada passo tem uma arte feita só de barras,
 * a mesma forma do logo (cada barra é um serviço).
 */

type Tone = "dark" | "light";
const STEPS: { title: string; body: string; tone: Tone; art: "all" | "data" | "notices" | "control" }[] = [
  {
    tone: "dark",
    art: "all",
    title: "Todas as suas assinaturas num só lugar",
    body: "Streaming, IA, academia e outros serviços: veja quanto gasta por mês e quando cada cobrança vence.",
  },
  {
    tone: "light",
    art: "data",
    title: "Seus dados ficam com você",
    body: "O Scription não pede senha do banco nem lê o seu cartão. Você digita só o que quiser acompanhar.",
  },
  {
    tone: "dark",
    art: "notices",
    title: "Avisos antes de cobrar",
    body: "Escolha quantos dias antes quer ser lembrado. Também avisamos quando um preço ou plano muda.",
  },
  {
    tone: "light",
    art: "control",
    title: "Você no controle",
    body: "Edite ou exclua qualquer inscrição quando quiser. Excluir aqui não cancela no serviço.",
  },
];

/* Cores fixas do onboarding: cada passo tem o seu fundo, independente do tema do app. */
const TONE = {
  dark: { bg: "#161616", ink: "#fafafa", muted: "#a3a3a3", line: "#2e2e2e", ctaBg: "#fafafa", ctaInk: "#161616" },
  light: { bg: "#fafafa", ink: "#161616", muted: "#666666", line: "#e2e2e2", ctaBg: "#161616", ctaInk: "#ffffff" },
} as const;

/** Login simulado: o protótipo não fala com Apple nem Google. */
const DEMO: Record<"apple" | "google", Profile> = {
  apple: { name: "Lia Souza", email: "lia.souza@icloud.com", provider: "apple" },
  google: { name: "Lia Souza", email: "lia.souza@gmail.com", provider: "google" },
};

type Step = "idioma" | 0 | 1 | 2 | 3 | "entrar" | "email";
const ORDER: Step[] = ["idioma", 0, 1, 2, 3, "entrar", "email"];

export function Welcome() {
  const { state, dispatch } = useStore();
  const { go } = useRouter();
  const [step, setStep] = useState<Step>("idioma");
  const [dir, setDir] = useState(1);
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    root.current?.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
  }, [step]);

  const to = (s: Step) => {
    setDir(ORDER.indexOf(s) >= ORDER.indexOf(step) ? 1 : -1);
    setStep(s);
  };
  const login = (profile: Profile) => {
    dispatch({ type: "profile", profile });
    window.localStorage.setItem(ONBOARDED_KEY, "1");
    go("/painel");
    dispatch({ type: "tour", step: 0 });
  };

  const tone: Tone = typeof step === "number" ? STEPS[step].tone : step === "entrar" ? "dark" : "light";
  const c = TONE[tone];

  return (
    <main
      ref={root}
      aria-label={t("Boas-vindas")}
      className="no-scrollbar absolute inset-0 overflow-y-auto overscroll-contain transition-colors duration-300"
      style={{ background: c.bg, color: c.ink, ["--focus" as string]: c.ink }}
    >
      <AnimatePresence initial={false} mode="wait" custom={dir}>
        <motion.div
          key={String(step)}
          initial={{ opacity: 0, x: 32 * dir }}
          animate={{ opacity: 1, x: 0, transition: { type: "spring", stiffness: 420, damping: 40 } }}
          exit={{ opacity: 0, transition: { duration: 0.12 } }}
          className="relative flex min-h-full flex-col px-4 pb-[34px] pt-[62px]"
        >
          {step === "idioma" && (
            <>
              <span className="flex h-11 items-center">
                <ProgressMark step={0} steps={5} size={32} />
              </span>
              <Title>{t("Escolha o idioma")}.</Title>
              <p className="pt-4 text-[15px] leading-[22px]" style={{ color: c.muted }}>
                {t("Dá para trocar depois no Perfil.")}
              </p>
              <div role="radiogroup" aria-label={t("Idioma")} className="flex flex-col pt-8">
                {LANGS.map((l) => {
                  const on = state.lang === l.value;
                  return (
                    <button
                      key={l.value}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      lang={l.htmlLang}
                      onClick={() => dispatch({ type: "lang", lang: l.value })}
                      className={`flex min-h-[60px] cursor-pointer items-center justify-between border-b text-left text-[17px] leading-6 transition-colors ${
                        on ? "font-semibold" : "font-medium"
                      }`}
                      style={{ borderColor: c.line, color: on ? c.ink : c.muted }}
                    >
                      {l.label}
                      <span
                        aria-hidden="true"
                        className="size-5 rounded-full border-2 transition-colors"
                        style={on ? { background: c.ink, borderColor: c.ink } : { borderColor: "#8a8a8a" }}
                      />
                    </button>
                  );
                })}
              </div>
              <Spacer />
              <Cta tone={tone} onClick={() => to(0)}>
                {t("Continuar")}
              </Cta>
            </>
          )}

          {typeof step === "number" && (
            <>
              <StepBar step={step} tone={tone} onSkip={step < STEPS.length - 1 ? () => to("entrar") : undefined} />
              <Title>{t(STEPS[step].title)}.</Title>
              <p className="max-w-[320px] pt-4 text-[15px] leading-[21px]" style={{ color: c.muted }}>
                {t(STEPS[step].body)}
              </p>
              <div className="flex min-h-[200px] flex-1 items-end pb-[112px]" aria-hidden="true">
                <Art kind={STEPS[step].art} tone={tone} />
              </div>
              <Cta tone={tone} onClick={() => to(step < STEPS.length - 1 ? ((step + 1) as Step) : "entrar")}>
                {step < STEPS.length - 1 ? t("Próximo") : t("Começar")}
              </Cta>
            </>
          )}

          {step === "entrar" && (
            <>
              <LoginArt />
              <div className="relative flex flex-col items-center pt-[128px] text-center">
                <span aria-hidden="true" className="flex size-[120px] items-center justify-center rounded-[30px] bg-[#fafafa] text-[#161616]">
                  <Mark size={84} />
                </span>
                <span aria-hidden="true" className="pt-6 text-[48px] font-black leading-none tracking-[-0.03em]">
                  Scription
                </span>
                <span aria-hidden="true" className="mt-6 block h-px w-16 bg-[#3a3a3a]" />
                <h1 tabIndex={-1} className="pt-5 text-[22px] font-semibold leading-7 outline-none">
                  {t("Entre para começar")}
                </h1>
                <p className="max-w-[300px] pt-2 text-[15px] leading-[21px]" style={{ color: c.muted }}>
                  {t("Seus dados ficam na sua conta e aparecem em qualquer aparelho.")}
                </p>
              </div>
              <Spacer />
              <div className="relative flex flex-col gap-2">
                <button type="button" onClick={() => login(DEMO.apple)} className={`${ctaBase} justify-center bg-[#fafafa] text-[#161616]`}>
                  <AppleIcon />
                  {t("Continuar com Apple")}
                </button>
                <button type="button" onClick={() => login(DEMO.google)} className={`${ctaBase} justify-center bg-[#262626] text-[#fafafa]`}>
                  <GoogleIcon />
                  {t("Continuar com Google")}
                </button>
                <button type="button" onClick={() => to("email")} className="h-12 cursor-pointer rounded-[14px] text-[16px] font-semibold text-[#fafafa]">
                  {t("Continuar com e-mail")}
                </button>
              </div>
            </>
          )}

          {step === "email" && (
            <>
              <span className="-ml-3 flex">
                <IconButton icon={ChevronLeft} label={t("Voltar")} onClick={() => to("entrar")} />
              </span>
              <EmailLogin onDone={login} />
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </main>
  );
}

/* Fundo do login: 34 serviços diferentes, cada um uma vez só, em fileiras na diagonal de 14°.
   Em cinza e escurecidos, para o logo e o texto lerem bem. As fileiras vão e voltam devagar,
   uma em cada sentido (vai e volta em vez de girar em loop, assim nada se repete na tela). */
const LOGIN_LOGOS: [string, string][] = [
  ["tidal", "Tidal"], ["netflix", "Netflix"], ["spotify", "Spotify"], ["disney", "Disney+"], ["chatgpt", "ChatGPT"],
  ["crunchyroll", "Crunchyroll"], ["applemusic", "Apple Music"], ["max", "HBO Max"], ["claude", "Claude"], ["xbox", "Xbox"],
  ["notion", "Notion"], ["playstation", "PlayStation"], ["appletv", "Apple TV+"], ["smartfit", "Smart Fit"], ["deezer", "Deezer"],
  ["icloud", "iCloud+"], ["duolingo", "Duolingo"], ["dropbox", "Dropbox"], ["youtubemusic", "YouTube Music"], ["ifood", "iFood"],
  ["perplexity", "Perplexity"], ["primevideo", "Prime Video"], ["paramountplus", "Paramount+"], ["globoplay", "Globoplay"], ["youtube", "YouTube"],
  ["mubi", "MUBI"], ["githubcopilot", "GitHub Copilot"], ["cursor", "Cursor"], ["nintendoswitch", "Nintendo Switch"], ["uber", "Uber"],
  ["linkedin", "LinkedIn"], ["midjourney", "Midjourney"], ["googleone", "Google One"], ["totalpass", "TotalPass"],
];
const LOGIN_ROWS = (() => {
  const rows: [string, string][][] = [];
  let k = 0;
  for (let r = 0; r < 7; r++) {
    const n = r === 3 ? 4 : 5; // a fileira do meio tem um a menos: o logo do Scription fica ali
    rows.push(LOGIN_LOGOS.slice(k, k + n));
    k += n;
  }
  return rows;
})();

function LoginArt() {
  const reduce = useReducedMotion();
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 rotate-[14deg] flex-col gap-5 grayscale">
        {LOGIN_ROWS.map((row, r) => (
          <motion.div
            key={r}
            className="flex gap-5"
            style={{ paddingLeft: r % 2 ? 72 : 0, paddingRight: r % 2 ? 0 : 72 }}
            animate={reduce ? undefined : { x: r % 2 ? [-36, 36] : [36, -36] }}
            transition={{ duration: 16 + (r % 3) * 3, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
          >
            {row.map(([k, n]) => (
              <Logo key={k} logo={k} name={n} size={124} />
            ))}
          </motion.div>
        ))}
      </div>
      <div className="absolute inset-0 bg-[#161616]/[0.86]" />
      <div className="absolute inset-x-0 bottom-0 h-[250px]" style={{ background: "linear-gradient(to bottom, transparent, #161616 35%)" }} />
    </div>
  );
}

const ctaBase =
  "inline-flex h-12 w-full cursor-pointer items-center gap-2 rounded-[14px] px-5 text-[16px] font-semibold transition-transform duration-150 active:scale-[0.98] motion-reduce:active:scale-100";

function Title({ children }: { children: React.ReactNode }) {
  return (
    <h1 tabIndex={-1} className="pt-7 text-[44px] font-bold leading-[1.06] tracking-[-0.025em] outline-none [text-wrap:balance]">
      {children}
    </h1>
  );
}

const Spacer = () => <div className="min-h-8 flex-1" aria-hidden="true" />;

/** Botão principal do onboarding: bloco de 48 com raio 14, texto à esquerda e seta à direita. */
function Cta({ tone, onClick, children }: { tone: Tone; onClick: () => void; children: React.ReactNode }) {
  const c = TONE[tone];
  return (
    <button type="button" onClick={onClick} className={`${ctaBase} justify-between`} style={{ background: c.ctaBg, color: c.ctaInk }}>
      {children}
      <ChevronRight size={20} strokeWidth={2} aria-hidden="true" />
    </button>
  );
}

/** Contador e quatro traços de progresso, com Pular à direita. */
function StepBar({ step, tone, onSkip }: { step: number; tone: Tone; onSkip?: () => void }) {
  const c = TONE[tone];
  return (
    <div className="flex h-11 items-center gap-3">
      <span className="w-6 text-[13px] font-semibold tabular-nums" aria-label={t("Passo {a} de {b}", { a: step + 1, b: STEPS.length })}>
        {step + 1}/{STEPS.length}
      </span>
      <span className="flex flex-1 gap-1.5" aria-hidden="true">
        {STEPS.map((_, i) => (
          <span key={i} className="h-1 w-14 rounded-[2px] transition-opacity duration-300" style={{ background: c.ink, opacity: i <= step ? 1 : 0.2 }} />
        ))}
      </span>
      {onSkip ? (
        <button type="button" onClick={onSkip} className="-mr-2 h-11 cursor-pointer rounded-[10px] px-2 text-[14px] font-semibold">
          {t("Pular")}
        </button>
      ) : (
        <span className="w-11" aria-hidden="true" />
      )}
    </div>
  );
}

/** Arte de cada passo: só barras, como o logo. Entram de baixo para cima, uma depois da outra. */
function Art({ kind, tone }: { kind: (typeof STEPS)[number]["art"]; tone: Tone }) {
  const reduce = useReducedMotion();
  const grow = (i: number) =>
    reduce
      ? {}
      : {
          initial: { scaleY: 0.2, opacity: 0 },
          animate: { scaleY: 1, opacity: 1 },
          transition: { type: "spring" as const, stiffness: 260, damping: 24, delay: 0.1 + i * 0.07 },
        };
  const bar = (key: string | number, i: number, w: number, h: number, css: React.CSSProperties, r = 18) => (
    <motion.span key={key} {...grow(i)} className="block shrink-0" style={{ width: w, height: h, borderRadius: r, ...css, ...(reduce ? {} : { transformOrigin: "50% 100%" }) }} />
  );
  const dashed = (ink: string): React.CSSProperties => ({ border: `1.5px dashed ${ink}`, opacity: 0.45 });

  if (kind === "all") {
    const fills = ["#fafafa", "#d4d4d4", "#a3a3a3", "#7a7a7a", "#555555", "#3d3d3d"];
    const widths = [112, 72, 52, 36, 22, 14];
    return <div className="flex gap-2">{widths.map((w, i) => bar(i, i, w, 120, { background: fills[i] }, Math.min(18, w / 2)))}</div>;
  }
  if (kind === "data") {
    return (
      <div className="flex gap-3">
        {bar("a", 0, 160, 160, { background: TONE[tone].ink }, 24)}
        {bar("b", 1, 96, 160, dashed(TONE[tone].ink), 22)}
        {bar("c", 2, 44, 160, dashed(TONE[tone].ink), 16)}
      </div>
    );
  }
  if (kind === "notices") {
    return (
      <div className="relative pt-[88px]">
        <motion.span
          className="absolute left-[146px] top-0 flex items-center gap-2"
          initial={reduce ? false : { opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, type: "spring", stiffness: 300, damping: 24 }}
        >
          <span className="size-[18px] rounded-full bg-[#fafafa]" />
          <span className="text-[13px] font-semibold">{t("1 dia antes")}</span>
        </motion.span>
        <span className="absolute left-[154px] top-[8px] h-20 w-0.5 bg-[#fafafa]" />
        <div className="flex gap-2">
          {bar("a", 0, 150, 110, { background: "#fafafa" })}
          {bar("b", 1, 80, 110, { background: "#a3a3a3" })}
          {bar("c", 2, 34, 110, { background: "#555555" }, 14)}
        </div>
      </div>
    );
  }
  return (
    <div className="flex gap-2">
      {bar("a", 0, 150, 120, { background: TONE[tone].ink })}
      {bar("b", 1, 80, 120, dashed(TONE[tone].ink))}
      {bar("c", 2, 34, 120, { background: "#666666" }, 14)}
    </div>
  );
}

function EmailLogin({ onDone }: { onDone: (p: Profile) => void }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  return (
    <form
      noValidate
      className="flex flex-1 flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        const er: typeof errors = {};
        if (!name.trim()) er.name = t("Informe seu nome.");
        if (!/^\S+@\S+\.\S+$/.test(email.trim())) er.email = t("Informe um e-mail válido, por exemplo voce@email.com.");
        setErrors(er);
        if (!er.name && !er.email) onDone({ name: name.trim(), email: email.trim(), provider: "email" });
      }}
    >
      <h1 tabIndex={-1} className="pt-4 text-[32px] font-bold leading-[1.1] tracking-[-0.02em] text-text outline-none">
        {t("Entrar com e-mail")}
      </h1>
      <TextField label={t("Nome")} value={name} onChange={(e) => setName(e.target.value)} error={errors.name} autoComplete="name" />
      <TextField
        label={t("E-mail")}
        type="email"
        inputMode="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={errors.email}
        autoComplete="email"
        hint={t("Enviamos um link para confirmar.")}
      />
      <div className="min-h-6 flex-1" aria-hidden="true" />
      <Button type="submit" className="w-full">{t("Continuar")}</Button>
    </form>
  );
}

function AppleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <path d="M16.37 12.62c-.02-2.4 1.96-3.56 2.05-3.62-1.12-1.64-2.86-1.86-3.48-1.89-1.48-.15-2.89.87-3.64.87-.75 0-1.91-.85-3.14-.83-1.61.02-3.1.94-3.93 2.38-1.68 2.91-.43 7.21 1.2 9.57.8 1.15 1.75 2.45 2.99 2.4 1.2-.05 1.65-.78 3.1-.78 1.45 0 1.86.78 3.13.75 1.29-.02 2.11-1.17 2.9-2.33.92-1.34 1.29-2.63 1.31-2.7-.03-.01-2.51-.96-2.49-3.82zM13.98 5.58c.66-.8 1.1-1.91.98-3.02-.95.04-2.1.63-2.78 1.43-.61.7-1.15 1.84-1 2.92 1.06.08 2.14-.54 2.8-1.33z" />
    </svg>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5c-.3 1.5-1.1 2.7-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.7z" />
      <path fill="#34A853" d="M12 24c3.2 0 6-1.1 7.9-2.9l-3.9-3c-1.1.7-2.4 1.2-4 1.2-3.1 0-5.7-2.1-6.7-4.9h-4v3.1C3.3 21.3 7.3 24 12 24z" />
      <path fill="#FBBC05" d="M5.3 14.4c-.2-.7-.4-1.5-.4-2.4s.1-1.6.4-2.4V6.5h-4C.5 8.2 0 10 0 12s.5 3.8 1.3 5.5l4-3.1z" />
      <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4C17.9 1.2 15.2 0 12 0 7.3 0 3.3 2.7 1.3 6.5l4 3.1c1-2.8 3.6-4.8 6.7-4.8z" />
    </svg>
  );
}
