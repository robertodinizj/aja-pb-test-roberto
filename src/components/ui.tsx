import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "./icon";
import type { IconName } from "./icon-paths";

export function Card({ title, subtitle, children, className = "", action, as: Tag = "section", id }: {
  title: string; subtitle?: ReactNode; children: ReactNode; className?: string; action?: ReactNode; as?: "section" | "div"; id?: string;
}) {
  const hid = id ?? `t-${title.toLowerCase().replace(/[^a-z0-9]+/gi, "-")}`;
  return (
    <Tag data-camada={`Card · ${title}`} aria-labelledby={hid} className={`flex flex-col gap-4 rounded-3xl bg-surface-lowest p-5 shadow-soft sm:p-6 ${className}`}>
      <header className="flex items-start gap-4">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h2 id={hid} className="font-display text-[1.0625rem] font-medium leading-6">{title}</h2>
          {subtitle && <p className="text-body-sm text-on-surface-variant">{subtitle}</p>}
        </div>
        {action}
      </header>
      {children}
    </Tag>
  );
}

type Tone = "info" | "attention" | "neutral" | "positive";
const TONES: Record<Tone, string> = {
  info: "bg-tertiary-container text-on-tertiary-container",
  attention: "bg-warning-container text-on-warning-container",
  neutral: "bg-surface-high text-on-surface-variant",
  positive: "bg-success-container text-on-success-container",
};
export function Badge({ tone = "neutral", icon, children }: { tone?: Tone; icon?: IconName; children: ReactNode }) {
  return (
    <span className={`inline-flex h-6 items-center gap-1 whitespace-nowrap rounded-full pl-2 pr-2.5 text-label-md ${TONES[tone]}`}>
      {icon && <Icon name={icon} size={16} />}
      {children}
    </span>
  );
}

type BtnStyle = "filled" | "tonal" | "outlined" | "text";
const BTN: Record<BtnStyle, string> = {
  filled: "bg-primary text-on-primary",
  tonal: "bg-surface-container text-on-surface",
  outlined: "bg-surface-lowest text-on-surface shadow-soft",
  text: "text-on-surface underline-offset-4 hover:underline",
};
export const btnClass = (s: BtnStyle = "filled", extra = "") =>
  `state-layer inline-flex h-10 min-w-12 items-center justify-center gap-2 whitespace-nowrap rounded-full ${s === "text" ? "px-3" : "pl-4 pr-6"} text-label-lg font-medium disabled:opacity-40 disabled:pointer-events-none ${BTN[s]} ${extra}`;

export function LinkButton({ href, style = "text", icon, children }: { href: string; style?: BtnStyle; icon?: IconName; children: ReactNode }) {
  return (
    <Link href={href} className={btnClass(style)}>
      {icon && <Icon name={icon} size={18} />}
      {children}
    </Link>
  );
}

/** Variação com seta + texto (nunca só cor, WCAG 1.4.1). */
export function Delta({ valor, texto, inverter = false }: { valor: number; texto: string; inverter?: boolean }) {
  const ruim = inverter ? valor > 0 : valor < 0;
  const neutro = valor === 0;
  const tom = neutro ? "bg-surface-container text-on-surface-variant" : ruim ? "bg-error-container text-on-error-container" : "bg-success-container text-on-success-container";
  return (
    <span className={`inline-flex items-center gap-1 rounded-full py-0.5 pl-1.5 pr-2.5 text-label-md ${tom}`}>
      <Icon name={valor < 0 ? "trending_down" : "trending_up"} size={16} />
      {texto}
    </span>
  );
}
