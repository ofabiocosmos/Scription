"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { animate, AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/ui/Logo";
import { Mark, ProgressMark } from "@/components/ui/Mark";
import { Button, IconButton, TextField } from "@/components/ui/primitives";
import { brl, monthName, monthShort, weekdayLetters } from "@/lib/data";
import { LANGS, t } from "@/lib/i18n";
import { ONBOARDED_KEY, useRouter, useStore, type Profile } from "@/lib/store";

/**
 * Onboarding: idioma, quatro passos escuros que mostram o app funcionando (total, adicionar, aviso,
 * insights) e o login. Não há acesso de convidado: o app só abre com conta.
 */

type Tone = "dark" | "light";
type ArtKind = "total" | "add" | "notice" | "insights";
/* Cada passo mostra uma função real do app funcionando, com pouco texto. Todos escuros. */
const STEPS: { title: string; body: string; tone: Tone; art: ArtKind }[] = [
  { tone: "dark", art: "total", title: "Quanto você gasta, de uma vez", body: "Some todas as assinaturas e veja o total do mês." },
  { tone: "dark", art: "add", title: "Adicione em segundos", body: "Escolha o serviço, o plano e o dia da cobrança." },
  { tone: "dark", art: "notice", title: "Aviso antes de cobrar", body: "Você escolhe quantos dias antes quer ser lembrado." },
  { tone: "dark", art: "insights", title: "Veja para onde vai o dinheiro", body: "Mês a mês, por categoria e quanto dá no ano." },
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
              <div className="min-h-[360px] flex-1 pt-6" aria-hidden="true">
                <Art kind={STEPS[step].art} />
              </div>
              <h1 tabIndex={-1} className="pt-6 text-[34px] font-display font-bold leading-[38px] tracking-[-0.035em] outline-none [text-wrap:balance]">
                {t(STEPS[step].title)}
              </h1>
              <p className="pt-3 text-[17px] leading-6" style={{ color: c.muted }}>
                {t(STEPS[step].body)}
              </p>
              <div className="min-h-8" aria-hidden="true" />
              <Cta tone={tone} onClick={() => to(step < STEPS.length - 1 ? ((step + 1) as Step) : "entrar")}>
                {step < STEPS.length - 1 ? t("Continuar") : t("Começar")}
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
                <span aria-hidden="true" className="pt-6 text-[48px] font-display font-black leading-none tracking-[-0.045em]">
                  Scription
                </span>
                <span aria-hidden="true" className="mt-6 block h-px w-16 bg-[#3a3a3a]" />
                <h1 tabIndex={-1} className="pt-5 text-[22px] font-display font-semibold leading-7 outline-none">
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
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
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
      <div className="absolute inset-0 bg-[#161616]/[0.86]" />
      <div className="absolute inset-x-0 bottom-0 h-[250px]" style={{ background: "linear-gradient(to bottom, transparent, #161616 35%)" }} />
    </div>
  );
}

const ctaBase =
  "inline-flex h-12 w-full cursor-pointer items-center gap-2 rounded-[14px] px-5 text-[16px] font-semibold transition-transform duration-150 active:scale-[0.98] motion-reduce:active:scale-100";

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

/* ---------- Arte dos passos: pedaços das telas reais, em movimento ---------- */

/** Conta de 0 até o valor (com "reduzir movimento", já mostra o valor final). */
function CountUp({ to: target, delay = 0 }: { to: number; delay?: number }) {
  const reduce = useReducedMotion();
  const [v, setV] = useState(reduce ? target : 0);
  useEffect(() => {
    if (reduce) return;
    const c = animate(0, target, { duration: 1.2, delay, ease: [0.16, 1, 0.3, 1], onUpdate: setV });
    return () => c.stop();
  }, [target, delay, reduce]);
  return <>{brl(v)}</>;
}

/** Entrada padrão: sobe 12 px e aparece, em sequência. */
function useEnter() {
  const reduce = useReducedMotion();
  return (i: number, from: { x?: number; y?: number } = { y: 12 }) =>
    reduce
      ? {}
      : { initial: { opacity: 0, ...from }, animate: { opacity: 1, x: 0, y: 0 }, transition: { type: "spring" as const, stiffness: 320, damping: 30, delay: 0.15 + i * 0.12 } };
}

const DEMO_SUBS: [string, string, number][] = [
  ["netflix", "Netflix", 44.9],
  ["spotify", "Spotify", 21.9],
  ["chatgpt", "ChatGPT", 110],
  ["smartfit", "Smart Fit", 119.9],
];
const SEG = ["#fafafa", "#d4d4d4", "#a3a3a3", "#666666"];

function Art({ kind }: { kind: ArtKind }) {
  const reduce = useReducedMotion();
  const enter = useEnter();

  if (kind === "total") {
    const total = DEMO_SUBS.reduce((a, [, , v]) => a + v, 0);
    return (
      <div className="flex flex-col">
        <span className="pt-6 text-[15px] text-[#a3a3a3]">{t("Total do mês")}</span>
        <span className="pt-1 text-[56px] font-display font-black leading-[64px] tracking-[-0.045em] tabular-nums">
          <CountUp to={total} />
        </span>
        <div className="flex gap-1 pt-5">
          {DEMO_SUBS.map(([k, , v], i) => (
            <motion.span
              key={k}
              className="h-3.5 rounded-full"
              style={{ width: `${(v / total) * 100}%`, background: SEG[i], transformOrigin: "0 50%" }}
              initial={reduce ? false : { scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.5, delay: 0.2 + i * 0.25, ease: [0.16, 1, 0.3, 1] }}
            />
          ))}
        </div>
        <ul className="flex flex-col gap-3 pt-8">
          {DEMO_SUBS.map(([k, n, v], i) => (
            <motion.li key={k} {...enter(i * 2 + 1)} className="flex items-center gap-3 text-[16px] font-medium">
              <Logo logo={k} name={n} size={32} />
              <span className="flex-1">{n}</span>
              <span className="tabular-nums">{brl(v)}</span>
            </motion.li>
          ))}
        </ul>
      </div>
    );
  }

  if (kind === "add") {
    const row: [string, string][] = [["netflix", "Netflix"], ["disney", "Disney+"], ["spotify", "Spotify"], ["claude", "Claude"], ["max", "HBO Max"]];
    return (
      <div className="flex flex-col">
        <motion.div
          className="-mx-1 flex gap-3.5 pt-4"
          initial={reduce ? false : { x: 120 }}
          animate={{ x: 0 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        >
          {row.map(([k, n]) => (
            <motion.span
              key={k}
              className="rounded-md"
              initial={reduce ? false : { opacity: 1, scale: 1 }}
              animate={k === "spotify" ? { opacity: 1, scale: [1, 1.12, 1] } : { opacity: 0.35 }}
              transition={{ delay: 0.9, duration: 0.45 }}
            >
              <Logo logo={k} name={n} size={64} />
            </motion.span>
          ))}
        </motion.div>
        <motion.div
          className="mt-8 rounded-[20px] bg-[#262626] p-5"
          initial={reduce ? false : { opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 30, delay: 1.3 }}
        >
          <div className="flex items-center gap-3">
            <Logo logo="spotify" name="Spotify" size={40} />
            <span className="flex flex-col">
              <span className="text-[18px] font-semibold">Spotify</span>
              <span className="text-[14px] text-[#a3a3a3]">{t("Música")}</span>
            </span>
          </div>
          {[
            [t("Plano"), t("Individual")],
            [t("Valor"), `${brl(21.9)} / ${t("mês")}`],
            [t("Dia da cobrança"), "8"],
          ].map(([k, v], i) => (
            <motion.div key={k} {...enter(i + 12)} className="mt-4 flex justify-between border-t border-[#3a3a3a] pt-3 text-[15px]">
              <span className="text-[#a3a3a3]">{k}</span>
              <span className="font-semibold">{v}</span>
            </motion.div>
          ))}
        </motion.div>
      </div>
    );
  }

  if (kind === "notice") {
    const charges = new Set([8, 15, 22]);
    const week = weekdayLetters();
    const first = 2; // dezembro de 2026 começa numa terça
    return (
      <div className="flex flex-col">
        <motion.div
          className="flex items-center gap-3 rounded-[20px] bg-[#262626] p-4"
          initial={reduce ? false : { opacity: 0, y: -40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 26, delay: 1.1 }}
        >
          <Logo logo="netflix" name="Netflix" size={40} />
          <span className="flex flex-col">
            <span className="text-[15px] font-semibold">{t("Netflix cobra em 3 dias")}</span>
            <span className="text-[14px] text-[#a3a3a3]">{t("{v} no dia {d}", { v: brl(44.9), d: 12 })}</span>
          </span>
        </motion.div>
        <span className="pt-6 text-[20px] font-display font-bold capitalize">{monthName(11)}</span>
        <div className="grid grid-cols-7 gap-y-2 pt-3 text-center text-[15px]">
          {week.map((d, i) => (
            <span key={i} className="pb-1 text-[13px] font-medium text-[#666666]">{d}</span>
          ))}
          {Array.from({ length: first }, (_, i) => <span key={`v${i}`} />)}
          {Array.from({ length: 31 }, (_, i) => {
            const d = i + 1;
            const on = d === 12;
            return (
              <span key={d} className="relative mx-auto flex size-9 items-center justify-center">
                {on && (
                  <motion.span
                    className="absolute inset-0 rounded-full bg-[#fafafa]"
                    initial={reduce ? false : { scale: 0 }}
                    animate={reduce ? { scale: 1 } : { scale: [0, 1.15, 1, 1.1, 1] }}
                    transition={{ duration: 1.2, delay: 0.5, times: [0, 0.3, 0.5, 0.75, 1] }}
                  />
                )}
                <span className={`relative ${on ? "font-bold text-[#161616]" : "text-[#d4d4d4]"}`}>{d}</span>
                {charges.has(d) && (
                  <motion.span
                    className="absolute bottom-0 size-[5px] rounded-full bg-[#fafafa]"
                    initial={reduce ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 + d * 0.01 }}
                  />
                )}
              </span>
            );
          })}
        </div>
      </div>
    );
  }

  const months = [240, 252, 252, 268, 268, 281, 281, 281, 296, 296, 296, 297];
  return (
    <div className="flex flex-col">
      <span className="pt-6 text-[15px] text-[#a3a3a3]">{t("Por ano")}</span>
      <span className="pt-1 text-[56px] font-display font-black leading-[64px] tracking-[-0.045em] tabular-nums">
        <CountUp to={3560.4} delay={0.3} />
      </span>
      {/* Como no Figma: barras de 114 a 222px, a 26px do número, com a letra do mês 12px abaixo. */}
      <div className="flex items-end gap-2 pt-[26px]">
        {months.map((v, i) => (
          <span key={i} className="flex flex-1 flex-col items-center gap-3">
            <motion.span
              className="w-full rounded-[6px]"
              style={{ height: Math.round((v - 180) * 1.9), background: i === 11 ? "#fafafa" : "#3a3a3a", transformOrigin: "50% 100%" }}
              initial={reduce ? false : { scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ type: "spring", stiffness: 220, damping: 26, delay: 0.1 + i * 0.06 }}
            />
            <span className="text-[12px] font-medium text-[#666666]">{monthShort(i).charAt(0).toUpperCase()}</span>
          </span>
        ))}
      </div>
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
