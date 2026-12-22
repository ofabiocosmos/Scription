import { Logo } from "@/components/ui/Logo";
import { chargeDayInMonth, getService, inTrial, money, monthName, myPrice, type Subscription, TODAY } from "@/lib/data";
import { t } from "@/lib/i18n";

/** Distância mínima, em dias, para dois logos de 22px não se sobreporem na largura do celular. */
const MIN_GAP = 2;

/**
 * O mês numa régua: um traço por dia, os dias de cobrança mais altos e com o logo em cima, e hoje marcado. Embaixo,
 * o que já foi cobrado e o que ainda vem. Usa a mesma regra do Calendário (a cobrança de hoje ainda está por vir).
 * Testes grátis ficam fora, como no total. Dias iguais ou vizinhos dividem um logo só, com "+1".
 */
export function MonthRuler({ subs }: { subs: Subscription[] }) {
  const year = TODAY.getFullYear();
  const month = TODAY.getMonth();
  const today = TODAY.getDate();
  const days = new Date(year, month + 1, 0).getDate();
  const charges = subs
    .filter((s) => !inTrial(s))
    .map((s) => ({ s, day: chargeDayInMonth(s, year, month) }))
    .filter((c): c is { s: Subscription; day: number } => c.day !== null)
    .sort((a, b) => a.day - b.day || myPrice(b.s) - myPrice(a.s));
  const past = charges.filter((c) => c.day < today);
  const next = charges.filter((c) => c.day >= today);
  const sum = (list: typeof charges) => money(list.reduce((tot, c) => tot + myPrice(c.s), 0));
  const names = (list: typeof charges) => list.map((c) => `${c.s.name} ${c.day}`).join(", ");
  const chargeDays = new Set(charges.map((c) => c.day));

  const pins: { day: number; list: typeof charges }[] = [];
  for (const c of charges) {
    const prev = pins[pins.length - 1];
    if (prev && c.day - prev.day < MIN_GAP) prev.list.push(c);
    else pins.push({ day: c.day, list: [c] });
  }
  const at = (day: number) => `${((day - 1) / (days - 1)) * 100}%`;
  const label = [
    monthName(month),
    past.length > 0 && `${t("Já cobrada")}: ${names(past)}`,
    next.length > 0 && `${t("A cobrar")}: ${names(next)}`,
  ].filter(Boolean).join(". ");

  return (
    <div className="flex flex-col">
      <div role="img" aria-label={label} className="relative mx-2 h-[78px]">
        {pins.map((p) => {
          const { s } = p.list[0];
          const done = p.list.every((c) => c.day < today);
          return (
            <span key={p.day} className="absolute top-0 flex -translate-x-1/2" style={{ left: at(p.day) }}>
              <span className={`flex ${done ? "opacity-45" : ""}`}>
                <Logo logo={getService(s.serviceId)?.logo ?? null} name={s.name} size={22} />
              </span>
              {p.list.length > 1 && (
                <span className={`absolute inset-x-0 -top-[17px] text-center text-[12px] font-semibold leading-4 ${done ? "text-text-2" : "text-text"}`}>+{p.list.length - 1}</span>
              )}
            </span>
          );
        })}
        {Array.from({ length: days }, (_, i) => i + 1).map((d) => {
          const charge = chargeDays.has(d);
          const look =
            d === today ? "h-11 w-[3px] bg-text"
            : charge ? `h-7 w-0.5 ${d < today ? "bg-[#8a8a8a]" : "bg-text"}`
            : "h-5 w-0.5 bg-[#4a4a4a]";
          return <span key={d} className={`absolute top-[50px] -translate-x-1/2 -translate-y-1/2 rounded-full ${look}`} style={{ left: at(d) }} />;
        })}
      </div>
      <div className="relative flex justify-between">
        <p className="flex flex-col gap-0.5">
          <span className="t-caption text-text-2">{t("Já cobrada")}</span>
          <span className="t-strong tabular-nums text-text">{sum(past)}</span>
        </p>
        <span aria-hidden="true" className="absolute inset-x-2 top-0">
          <span className="absolute -translate-x-1/2 text-[13px] font-semibold leading-[18px] text-text" style={{ left: at(today) }}>
            {t("hoje")}
          </span>
        </span>
        <p className="flex flex-col gap-0.5 text-right">
          <span className="t-caption text-text-2">{t("A cobrar")}</span>
          <span className="t-strong tabular-nums text-text">{sum(next)}</span>
        </p>
      </div>
    </div>
  );
}
