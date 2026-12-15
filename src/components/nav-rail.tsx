"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./icon";
import type { IconName } from "./icon-paths";

const ITENS: { href: string; label: string; icon: IconName; comContagem?: boolean }[] = [
  { href: "/", label: "Dashboard", icon: "dashboard" },
  { href: "/a-receber", label: "A receber", icon: "request_quote", comContagem: true },
];

/** M3 Navigation rail (≥ 600 px) e Navigation bar inferior (< 600 px). */
export function NavRail({ aReceber }: { aReceber: number }) {
  const path = usePathname();
  return (
    <nav
      aria-label="Principal"
      className="fixed inset-x-0 bottom-0 z-40 flex h-20 items-center justify-around bg-surface-lowest shadow-soft sm:sticky sm:top-0 sm:h-dvh sm:flex-col sm:justify-start sm:w-24 sm:gap-4 sm:pt-6"
    >
      <div aria-hidden className="mb-3 hidden size-12 items-center justify-center rounded-2xl bg-primary font-display text-headline-sm text-on-primary sm:flex">
        A
      </div>
      {ITENS.map((i) => {
        const ativo = i.href === "/" ? path === "/" : path.startsWith(i.href);
        return (
          <Link
            key={i.href}
            href={i.href}
            aria-current={ativo ? "page" : undefined}
            className="group flex min-h-12 w-20 flex-col items-center gap-1 rounded-lg py-1 text-label-md"
          >
            <span
              className={`state-layer relative flex h-10 w-14 items-center justify-center rounded-full ${
                ativo ? "bg-primary text-on-primary" : "text-on-surface-variant"
              }`}
            >
              <Icon name={i.icon} />
              {i.comContagem && aReceber > 0 && (
                <span className="absolute -right-0.5 -top-1 min-w-5 rounded-full bg-warning px-1 text-center text-label-sm text-white">
                  {aReceber}
                  <span className="sr-only"> consultas a receber</span>
                </span>
              )}
            </span>
            <span className={ativo ? "font-medium text-on-surface" : "text-on-surface-variant"}>{i.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
