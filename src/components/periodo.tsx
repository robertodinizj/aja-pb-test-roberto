"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./icon";

export type OpcaoPeriodo = { valor: string; rotulo: string; detalhe: string; href: string };

/** Seletor de período no mesmo estilo dos cards (caixa branca, cantos de 24 px, sombra suave). */
export function SeletorPeriodo({ atual, opcoes }: { atual: string; opcoes: OpcaoPeriodo[] }) {
  const [aberto, setAberto] = useState(false);
  const raiz = useRef<HTMLDivElement>(null);
  const botao = useRef<HTMLButtonElement>(null);
  const sel = opcoes.find((o) => o.valor === atual) ?? opcoes[0];

  useEffect(() => {
    if (!aberto) return;
    const fora = (e: MouseEvent) => { if (!raiz.current?.contains(e.target as Node)) setAberto(false); };
    const tecla = (e: KeyboardEvent) => { if (e.key === "Escape") { setAberto(false); botao.current?.focus(); } };
    document.addEventListener("mousedown", fora);
    document.addEventListener("keydown", tecla);
    raiz.current?.querySelector<HTMLAnchorElement>("[aria-current=true]")?.focus();
    return () => { document.removeEventListener("mousedown", fora); document.removeEventListener("keydown", tecla); };
  }, [aberto]);

  const setas = (e: React.KeyboardEvent<HTMLUListElement>) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const itens = [...e.currentTarget.querySelectorAll<HTMLAnchorElement>("a")];
    const i = itens.indexOf(document.activeElement as HTMLAnchorElement);
    itens[(i + (e.key === "ArrowDown" ? 1 : itens.length - 1)) % itens.length]?.focus();
  };

  return (
    <div ref={raiz} className="relative w-full sm:w-auto">
      <button
        ref={botao}
        type="button"
        aria-haspopup="true"
        aria-expanded={aberto}
        aria-controls="periodo-lista"
        onClick={() => setAberto((v) => !v)}
        className="state-layer flex h-14 w-full items-center gap-3 rounded-2xl bg-surface-lowest pl-4 pr-3 text-left shadow-soft sm:min-w-72"
      >
        <span className="flex size-9 items-center justify-center rounded-full bg-surface-container"><Icon name="calendar_month" size={18} /></span>
        <span className="flex flex-1 flex-col">
          <span className="text-label-sm text-on-surface-variant">Período</span>
          <span className="text-label-lg font-medium">{sel.rotulo} <span className="font-normal text-on-surface-variant">· {sel.detalhe}</span></span>
        </span>
        <Icon name="keyboard_arrow_down" className={`text-on-surface-variant transition-transform ${aberto ? "rotate-180" : ""}`} />
      </button>
      {aberto && (
        <ul id="periodo-lista" aria-label="Escolher período" onKeyDown={setas}
          className="absolute left-0 right-0 top-full z-30 mt-2 flex flex-col gap-1 rounded-2xl bg-surface-lowest p-2 shadow-[0_12px_40px_rgb(20_20_18/0.12)] sm:min-w-80">
          {opcoes.map((o) => {
            const on = o.valor === sel.valor;
            return (
              <li key={o.valor}>
                <Link href={o.href} scroll={false} aria-current={on ? "true" : undefined} onClick={() => setAberto(false)}
                  className={`state-layer flex items-center gap-3 rounded-xl px-3 py-2.5 ${on ? "bg-surface-container" : ""}`}>
                  <span className="flex flex-1 flex-col">
                    <span className="text-label-lg font-medium">{o.rotulo}</span>
                    <span className="text-body-sm text-on-surface-variant">{o.detalhe}</span>
                  </span>
                  {on && <Icon name="check" size={20} />}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/** Alternância da comparação, dentro do card que compara. */
export function AlternarComparacao({ opcoes }: { opcoes: { texto: string; href?: string; ativo: boolean; dica?: string }[] }) {
  return (
    <div role="group" aria-label="Comparar com" className="flex gap-1 rounded-full bg-surface-container p-1">
      {opcoes.map((o) =>
        o.href ? (
          <Link key={o.texto} href={o.href} scroll={false} aria-current={o.ativo ? "true" : undefined}
            className={`state-layer whitespace-nowrap rounded-full px-3 py-1.5 text-label-md ${o.ativo ? "bg-surface-lowest font-medium shadow-soft" : "text-on-surface-variant"}`}>
            {o.texto}
          </Link>
        ) : (
          <span key={o.texto} aria-disabled title={o.dica} className="whitespace-nowrap rounded-full px-3 py-1.5 text-label-md text-on-surface-variant opacity-50">{o.texto}</span>
        ),
      )}
    </div>
  );
}
