"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./icon";

export type OpcaoPeriodo = { valor: string; rotulo: string; detalhe: string; href: string };

/** Seletor de período no mesmo estilo dos cards (caixa branca, cantos de 24 px, sombra suave). */
export function SeletorPeriodo({ atual, opcoes, titulo = "Período", compacto = false, id = "periodo" }: { atual: string; opcoes: OpcaoPeriodo[]; titulo?: string; compacto?: boolean; id?: string }) {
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
        aria-controls={`${id}-lista`}
        onClick={() => setAberto((v) => !v)}
        className={compacto
          ? "state-layer flex h-12 w-full items-center gap-2 rounded-2xl bg-surface-container pl-4 pr-2 text-left sm:min-w-60"
          : "state-layer flex h-14 w-full items-center gap-3 rounded-2xl bg-surface-lowest pl-4 pr-3 text-left shadow-soft sm:min-w-72"}
      >
        {!compacto && <span className="flex size-9 items-center justify-center rounded-full bg-surface-container"><Icon name="calendar_month" size={18} /></span>}
        <span className="flex flex-1 flex-col">
          <span className="text-label-sm text-on-surface-variant">{titulo}</span>
          <span className="text-label-lg font-medium">{sel.rotulo} <span className="font-normal text-on-surface-variant">· {sel.detalhe}</span></span>
        </span>
        <Icon name="keyboard_arrow_down" className={`text-on-surface-variant transition-transform ${aberto ? "rotate-180" : ""}`} />
      </button>
      {aberto && (
        <ul id={`${id}-lista`} aria-label={`Escolher: ${titulo.toLowerCase()}`} onKeyDown={setas}
          className="absolute right-0 top-full z-30 min-w-full mt-2 flex flex-col gap-1 rounded-2xl bg-surface-lowest p-2 shadow-[0_12px_40px_rgb(20_20_18/0.12)] sm:min-w-80">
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
