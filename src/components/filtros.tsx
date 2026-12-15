"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Icon } from "./icon";

export type Comparar = "anterior" | "periodo";

export function Filtros({ mes, comparar, opcoesMes, rotuloAnterior, rotuloPeriodo, somentePeriodo }: {
  mes: string; comparar: Comparar; opcoesMes: { valor: string; rotulo: string }[];
  rotuloAnterior: string; rotuloPeriodo: string; somentePeriodo: boolean;
}) {
  const router = useRouter();
  const url = (m: string, c: Comparar) => `/?mes=${m}&comparar=${c}`;
  const seg = [
    { id: "anterior" as const, texto: rotuloAnterior, desabilitado: somentePeriodo },
    { id: "periodo" as const, texto: rotuloPeriodo, desabilitado: false },
  ];
  return (
    <div className="flex flex-wrap items-end gap-4">
      <label className="relative flex h-14 w-full flex-col justify-center rounded border border-outline bg-surface-lowest pl-4 pr-10 focus-within:outline-3 focus-within:outline-primary sm:w-80">
        <span className="text-body-sm text-on-surface-variant">Período</span>
        <select
          value={mes}
          onChange={(e) => router.push(url(e.target.value, e.target.value === "2026-12" ? "periodo" : comparar))}
          className="appearance-none bg-transparent text-body-lg outline-none"
        >
          {opcoesMes.map((o) => <option key={o.valor} value={o.valor}>{o.rotulo}</option>)}
        </select>
        <Icon name="arrow_drop_down" className="pointer-events-none absolute right-3 text-on-surface-variant" />
      </label>
      <div className="flex w-full flex-col gap-1 sm:w-auto">
        <span id="comparar-rotulo" className="text-body-sm text-on-surface-variant">Comparar com</span>
        <div role="group" aria-labelledby="comparar-rotulo" className="flex min-h-10 overflow-hidden rounded-full border border-outline">
          {seg.map((s, i) => {
            const ativo = comparar === s.id;
            const cls = `state-layer flex flex-1 items-center justify-center gap-2 px-4 py-2 text-center text-label-lg sm:flex-none ${i ? "border-l border-outline" : ""} ${ativo ? "bg-secondary-container text-on-secondary-container" : "text-on-surface"}`;
            return s.desabilitado ? (
              <span key={s.id} aria-disabled className={`${cls} opacity-40`} title="Dezembro ainda não acabou: só dá para comparar o mesmo período.">{s.texto}</span>
            ) : (
              <Link key={s.id} href={url(mes, s.id)} aria-current={ativo ? "true" : undefined} className={cls} scroll={false}>
                {ativo && <Icon name="check" size={18} />}
                {s.texto}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
