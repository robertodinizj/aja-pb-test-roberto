import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "./icon";
import type { IconName } from "./icon-paths";

export function KpiCard({ icon, label, value, delta, note, href, attention = false }: {
  icon: IconName; label: string; value: string; delta: ReactNode; note: ReactNode; href?: string; attention?: boolean;
}) {
  const base = `flex h-full flex-col gap-3 rounded-3xl p-6 shadow-soft ${attention ? "bg-warning-container text-on-warning-container" : "bg-surface-lowest"}`;
  const body = (
    <>
      <span className={`flex items-center gap-2.5 text-label-lg ${attention ? "" : "text-on-surface-variant"}`}>
        <span className={`flex size-9 items-center justify-center rounded-full ${attention ? "bg-warning text-white" : "bg-surface-container text-on-surface"}`}><Icon name={icon} size={18} /></span>
        {label}
      </span>
      <span className="mt-1 font-display text-[2.5rem] font-medium leading-[3rem] tracking-tight tabular-nums">{value}</span>
      <span>{delta}</span>
      <span className={`text-body-sm ${attention ? "" : "text-on-surface-variant"}`}>{note}</span>
    </>
  );
  return href ? (
    <Link data-camada={`KPI · ${label}`} href={href} className={`state-layer ${base}`}>{body}</Link>
  ) : (
    <div data-camada={`KPI · ${label}`} className={base}>{body}</div>
  );
}
