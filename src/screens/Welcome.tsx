"use client";

import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { BudgetRuler } from "@/components/ui/BudgetRuler";
import { Logo } from "@/components/ui/Logo";
import { Mark, ProgressMark } from "@/components/ui/Mark";
import { Button, IconButton, TextField } from "@/components/ui/primitives";
import { getService } from "@/lib/data";
import { LANGS, plural, t } from "@/lib/i18n";
import { ONBOARDED_KEY, useRouter, useStore, type Profile } from "@/lib/store";

/**
 * Onboarding: idioma, três perguntas (orçamento, serviços e lembrete) e o login. Nenhum valor é adivinhado: plano e
 * data ficam para a lista "Complete as inscrições" do Painel. Não há acesso de convidado: o app só abre com conta.
 */

type Tone = "dark" | "light";

/* Cores fixas do onboarding: cada passo tem o seu fundo, independente do tema do app. */
const TONE = {
  dark: { bg: "var(--start-dark)", ink: "var(--start-light)", muted: "var(--start-muted-dark)", line: "var(--start-surface)", ctaBg: "var(--start-light)", ctaInk: "var(--start-dark)" },
  light: { bg: "var(--start-light)", ink: "var(--start-dark)", muted: "var(--start-muted-light)", line: "var(--start-line)", ctaBg: "var(--start-dark)", ctaInk: "var(--start-on-dark)" },
} as const;

/** Login simulado: o protótipo não fala com Apple nem Google. */
const DEMO: Record<"apple" | "google", Profile> = {
  apple: { name: "Lia Souza", email: "lia.souza@icloud.com", provider: "apple" },
  google: { name: "Lia Souza", email: "lia.souza@gmail.com", provider: "google" },
};

type Step = "idioma" | "orcamento" | "servicos" | "lembrete" | "entrar" | "email";
const ORDER: Step[] = ["idioma", "orcamento", "servicos", "lembrete", "entrar", "email"];

/** Serviços mostrados no onboarding (ids do catálogo). Os outros entram depois, em Adicionar inscrição. */
const PICKS = [
  "netflix", "spotify", "disney", "max",
  "primevideo", "chatgpt", "icloud", "smartfit",
  "globoplay", "claude", "xbox", "applemusic",
  "deezer", "notion", "ifood", "duolingo",
  "youtubemusic", "dropbox", "paramountplus", "psplus",
];
/** Nomes curtos, só para caber numa linha embaixo do logo. */
const SHORT_NAME: Record<string, string> = { xbox: "Xbox", duolingo: "Duolingo", ifood: "iFood", psplus: "PlayStation" };
const REMINDER_DAYS = [0, 1, 3, 7];

export function Welcome() {
  const { state, dispatch } = useStore();
  const { go } = useRouter();
  const [step, setStep] = useState<Step>("idioma");
  const [dir, setDir] = useState(1);
  const [budget, setBudget] = useState(300);
  const [picks, setPicks] = useState<string[]>([]);
  const [days, setDays] = useState(3);
  // Perguntas respondidas com "Continuar". O que a pessoa pula não é gravado.
  const [answered, setAnswered] = useState({ budget: false, days: false });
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
    dispatch({ type: "start", budget: answered.budget ? budget : null, services: picks, reminderDays: answered.days ? days : null });
    go("/painel");
    // Quem escolheu serviços já encontra no Painel o que fazer; o tour fica para quem chega sem nada.
    if (picks.length === 0) dispatch({ type: "tour", step: 0 });
  };

  const tone: Tone = step === "idioma" || step === "email" ? "light" : "dark";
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
                        style={on ? { background: c.ink, borderColor: c.ink } : { borderColor: "var(--start-mark)" }}
                      />
                    </button>
                  );
                })}
              </div>
              <Spacer />
              <Cta tone={tone} onClick={() => to("orcamento")}>
                {t("Continuar")}
              </Cta>
            </>
          )}

          {step === "orcamento" && (
            <>
              <SkipBar
                onSkip={() => {
                  setAnswered((a) => ({ ...a, budget: false }));
                  to("servicos");
                }}
              />
              <Question>{t("Quanto você quer gastar por mês com assinaturas?")}</Question>
              <div className="flex flex-1 flex-col justify-center py-8">
                <BudgetRuler value={budget} onChange={setBudget} />
                <p className="pt-7 text-center text-[16px] leading-6" style={{ color: c.muted }}>
                  {t("Toque no valor para digitar.")}
                  <br />
                  {t("Dá para mudar depois.")}
                </p>
              </div>
              <Next
                onClick={() => {
                  setAnswered((a) => ({ ...a, budget: true }));
                  to("servicos");
                }}
              >
                {t("Continuar")}
              </Next>
            </>
          )}

          {step === "servicos" && (
            <>
              <SkipBar
                onSkip={() => {
                  setPicks([]);
                  to("entrar");
                }}
              />
              <Question>{t("Escolha alguns serviços que você assina")}</Question>
              <p className="px-2 pt-3 text-[16px] leading-6" style={{ color: c.muted }}>
                {t("Você pode adicionar outros depois.")}
              </p>
              <ul className="grid grid-cols-[repeat(4,64px)] justify-between gap-y-3.5 px-2 pb-6 pt-8">
                {PICKS.map((id) => {
                  const svc = getService(id)!;
                  const on = picks.includes(id);
                  return (
                    <li key={id} className="flex">
                      <button
                        type="button"
                        aria-pressed={on}
                        onClick={() => setPicks((p) => (on ? p.filter((x) => x !== id) : [...p, id]))}
                        className="flex w-16 cursor-pointer flex-col items-center gap-2 rounded-[16px] transition-transform duration-150 active:scale-95 motion-reduce:active:scale-100"
                      >
                        <span className="relative flex">
                          <Logo logo={svc.logo} name={svc.name} size={64} />
                          <span
                            aria-hidden="true"
                            className={`absolute -inset-[5px] rounded-[20px] border-[2.5px] border-start-light transition-opacity duration-150 ${on ? "opacity-100" : "opacity-0"}`}
                          />
                          <span
                            aria-hidden="true"
                            className={`absolute -right-2.5 -top-2.5 flex size-[26px] items-center justify-center rounded-full bg-start-light text-start-dark transition duration-150 ${on ? "scale-100 opacity-100" : "scale-75 opacity-0"}`}
                          >
                            <Check size={14} strokeWidth={3.5} />
                          </span>
                        </span>
                        <span className="-mx-3 w-[88px] text-center text-[12px] font-medium leading-4">{SHORT_NAME[id] ?? svc.name}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              <Spacer />
              {/* Sem nenhum serviço não há lembrete a escolher: segue para o login, como em Pular. */}
              <Next onClick={() => to(picks.length ? "lembrete" : "entrar")}>
                {picks.length ? t("Continuar com {n}", { n: picks.length }) : t("Continuar")}
              </Next>
            </>
          )}

          {step === "lembrete" && (
            <>
              <SkipBar
                onSkip={() => {
                  setAnswered((a) => ({ ...a, days: false }));
                  to("entrar");
                }}
              />
              <Question>{t("Quando você quer o lembrete?")}</Question>
              <div className="flex flex-1 flex-col justify-center px-2 py-6">
                <div className="flex flex-col items-center text-center" aria-hidden="true">
                  <span
                    className={`flex h-[230px] items-center whitespace-nowrap font-display font-bold tracking-[-0.03em] ${days > 0 ? "text-[220px]" : t("No dia").length > 6 ? "text-[64px]" : "text-[104px]"}`}
                  >
                    {days === 0 ? t("No dia") : days}
                  </span>
                  <span className="text-[19px] leading-[26px]">
                    {days === 0 ? t("da cobrança") : plural(days, "dia antes da cobrança", "dias antes da cobrança")}
                  </span>
                </div>
                <div role="group" aria-label={t("Quando você quer o lembrete?")} className="grid grid-cols-4 gap-1.5 pt-7">
                  {REMINDER_DAYS.map((d) => (
                    <button
                      key={d}
                      type="button"
                      aria-pressed={days === d}
                      onClick={() => setDays(d)}
                      className={`h-12 cursor-pointer rounded-[16px] text-[15px] font-semibold transition-colors ${days === d ? "bg-start-light text-start-dark" : "bg-start-surface text-start-light"}`}
                    >
                      {d === 0 ? t("No dia") : plural(d, "1 dia", "{n} dias")}
                    </button>
                  ))}
                </div>
                <ReminderExample serviceId={picks[0]} days={days} />
              </div>
              <Next
                onClick={() => {
                  setAnswered((a) => ({ ...a, days: true }));
                  to("entrar");
                }}
              >
                {t("Continuar")}
              </Next>
            </>
          )}

          {step === "entrar" && (
            <>
              <LoginArt />
              <div className="relative flex flex-col items-center pt-[128px] text-center">
                <span aria-hidden="true" className="flex size-[120px] items-center justify-center rounded-[30px] bg-start-light text-start-dark">
                  <Mark size={84} />
                </span>
                <span aria-hidden="true" className="pt-6 text-[48px] font-display font-black leading-none tracking-[-0.045em]">
                  Scription
                </span>
                <span aria-hidden="true" className="mt-6 block h-px w-16 bg-start-rule" />
                <h1 tabIndex={-1} className="pt-5 text-[22px] font-display font-semibold leading-7 outline-none">
                  {t("Entre para começar")}
                </h1>
              </div>
              <Spacer />
              <div className="relative flex flex-col gap-2">
                <button type="button" onClick={() => login(DEMO.apple)} className={`${ctaBase} justify-center bg-start-light text-start-dark`}>
                  <AppleIcon />
                  {t("Continuar com Apple")}
                </button>
                <button type="button" onClick={() => login(DEMO.google)} className={`${ctaBase} justify-center bg-start-button text-start-light`}>
                  <GoogleIcon />
                  {t("Continuar com Google")}
                </button>
                <button type="button" onClick={() => to("email")} className="h-12 cursor-pointer rounded-control text-[16px] font-semibold text-start-light">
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

/* Fundo do login: 34 serviços diferentes em fileiras na diagonal de 14°, em cinza e escurecidos para o logo e o
   texto lerem bem. Cada fileira corre sem parar, uma em cada sentido, em loop contínuo (as contas estão em LoginArt). */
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
  return (
    // Os logos ficam a 14% sobre o fundo escuro, e a máscara os apaga atrás dos botões. Uma camada escura por cima de
    // logos claros daria o mesmo visual, mas o branco deles vazaria na borda da moldura.
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden opacity-[0.14]"
      style={{ maskImage: "linear-gradient(to top, transparent 162px, #000 250px)" }}
    >
      <div className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 rotate-[14deg] flex-col gap-5">
        {LOGIN_ROWS.map((row, r) => {
          // A fileira vai e vem por um "período" (a largura de uma volta dela: 5 logos × 144px = 720, ou 576 na do meio).
          // Ela tem 3 cópias seguidas e fica centrada; o loop anda de +meio período a −meio período. Assim, em qualquer
          // instante a fileira cobre pelo menos um período para cada lado do centro (576px ou mais), mais que a metade
          // da diagonal do celular (~480px): nunca sobra um pedaço vazio. E como cada cópia está a um período inteiro
          // da outra, mais longe que o trecho que uma fileira mostra na tela (~415px), nenhum serviço aparece duas vezes.
          const period = row.length * 144;
          const duration = period / (30 + (r % 3) * 5); // 30 a 40px por segundo
          return (
            <div key={r} className="flex justify-center">
              {/* Animação em CSS (login-marquee, no globals.css): roda no compositor, então não engasga quando a página
                  está ocupada. Só transform anima, e o cinza fica dentro da camada que se move: o navegador pinta a
                  fileira uma vez e só a desloca. Cada fileira começa num ponto diferente do loop (atraso negativo),
                  para as colunas de ícones não ficarem alinhadas. */}
              <div
                className="login-marquee flex w-max shrink-0"
                style={{
                  animationDuration: `${duration}s`,
                  animationDelay: `${-((r * 0.37) % 1) * duration}s`,
                  animationDirection: r % 2 ? "reverse" : "normal",
                }}
              >
                <div className="flex grayscale">
                  {[0, 1, 2].flatMap((copy) =>
                    row.map(([k, n]) => (
                      // espaço à direita de cada um (não gap), para as cópias terem a mesma largura e o loop não pular
                      <span key={`${k}-${copy}`} className="shrink-0 pr-5">
                        <Logo logo={k} name={n} size={124} />
                      </span>
                    )),
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const ctaBase =
  "inline-flex h-12 w-full cursor-pointer items-center gap-2 rounded-control px-5 text-[16px] font-semibold transition-transform duration-150 active:scale-[0.98] motion-reduce:active:scale-100";

function Title({ children }: { children: React.ReactNode }) {
  return (
    <h1 tabIndex={-1} className="pt-7 text-[44px] font-display font-bold leading-[1.06] tracking-[-0.04em] outline-none [text-wrap:balance]">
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

/** Pular, no alto à direita das três perguntas. */
function SkipBar({ onSkip }: { onSkip: () => void }) {
  return (
    <div className="flex h-11 justify-end">
      <button type="button" onClick={onSkip} className="h-11 cursor-pointer rounded-[10px] px-2 text-[15px] font-semibold">
        {t("Pular")}
      </button>
    </div>
  );
}

function Question({ children }: { children: React.ReactNode }) {
  return (
    <h1 tabIndex={-1} className="px-2 pt-1 font-display text-[32px] font-bold leading-[38px] tracking-[-0.03em] outline-none [text-wrap:balance]">
      {children}
    </h1>
  );
}

/** Botão das três perguntas: fica preso embaixo, para não sumir em telas baixas. */
function Next({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <div className="sticky bottom-0 -mx-4 -mb-[34px] bg-start-dark px-4 pb-[34px] pt-3">
      <button type="button" onClick={onClick} className={`${ctaBase} justify-center bg-start-light text-start-dark`}>
        {children}
      </button>
    </div>
  );
}

/** Como o lembrete vai chegar, com o primeiro serviço que a pessoa escolheu. */
function ReminderExample({ serviceId, days }: { serviceId?: string; days: number }) {
  const svc = getService(serviceId ?? "");
  if (!svc) return null;
  const when = days === 0 ? t("hoje") : days === 1 ? t("amanhã") : t("em {n} dias", { n: days });
  return (
    <div className="mt-10 flex min-h-[84px] items-center gap-4 rounded-[22px] bg-start-surface p-4" aria-live="polite">
      <Logo logo={svc.logo} name={svc.name} size={40} />
      <span className="flex min-w-0 flex-col">
        <span className="text-[16px] font-semibold leading-[22px]">{t("{name} cobra {when}", { name: svc.name, when })}</span>
        <span className="text-[13px] leading-[18px] text-start-surface-text">{t("Vale para todos. Dá para mudar depois.")}</span>
      </span>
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
      <h1 tabIndex={-1} className="pt-4 text-[32px] font-display font-bold leading-[1.1] tracking-[-0.035em] text-text outline-none">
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
