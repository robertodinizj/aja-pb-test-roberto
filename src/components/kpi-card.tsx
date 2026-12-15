import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "./icon";
import type { IconName } from "./icon-paths";

export function KpiCard({ icon, label, value, delta, note, href, attention = false }: {
  icon: IconName; label: string; value: string; delta: ReactNode; note: ReactNode; href?: string; attention?: boolean;
}) {
  const base = `flex h-full flex-col gap-2 rounded-xl border p-5 ${attention ? "border-warning bg-warning-container text-on-warning-container" : "border-outline-variant bg-surface-lowest"}`;
  const body = (
    <>
      <span className={`flex items-center gap-2 text-label-lg ${attention ? "" : "text-on-surface-variant"}`}>
        <Icon name={icon} size={20} className={attention ? "text-warning" : "text-primary"} />
        {label}
      </span>
      <span className="font-display text-display-sm font-semibold tabular-nums">{value}</span>
      <span>{delta}</span>
      <span className={`text-body-sm ${attention ? "" : "text-on-surface-variant"}`}>{note}</span>
    </>
  );
  return href ? (
    <Link href={href} className={`state-layer ${base}`}>{body}</Link>
  ) : (
    <div className={base}>{body}</div>
  );
}
