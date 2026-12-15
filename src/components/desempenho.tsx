"use client";
import { useState } from "react";
import { BarrasComparadas } from "./charts";

type Item = { nome: string; atual: number; anterior: number };

/** Um card só para "por profissional" e "por procedimento", com alternância. */
export function Desempenho({ profissional, procedimento, rotuloAtual, rotuloComparado, subtitulo }: {
  profissional: Item[]; procedimento: Item[]; rotuloAtual: string; rotuloComparado: string; subtitulo: string;
}) {
  const [vista, setVista] = useState<"prof" | "proc">("prof");
  const abas = [{ id: "prof" as const, texto: "Profissional" }, { id: "proc" as const, texto: "Procedimento" }];
  return (
    <section aria-labelledby="t-desempenho" data-camada="Card · Faturamento por profissional ou procedimento" className="flex flex-col gap-4 rounded-3xl bg-surface-lowest p-5 shadow-soft sm:p-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 id="t-desempenho" className="font-display text-[1.0625rem] font-medium leading-6">Quem e o que faturou</h2>
          <p className="text-body-sm text-on-surface-variant">{subtitulo}</p>
        </div>
        <div role="group" aria-label="Ver por" className="flex gap-1 rounded-full bg-surface-container p-1">
          {abas.map((a) => (
            <button key={a.id} type="button" aria-pressed={vista === a.id} onClick={() => setVista(a.id)}
              className={`state-layer rounded-full px-3 py-1.5 text-label-md ${vista === a.id ? "bg-surface-lowest font-medium shadow-soft" : "text-on-surface-variant"}`}>
              {a.texto}
            </button>
          ))}
        </div>
      </header>
      <BarrasComparadas estilo="marcador" itens={vista === "prof" ? profissional : procedimento} rotuloAtual={rotuloAtual} rotuloComparado={rotuloComparado} />
      <p className="mt-auto flex items-center gap-1.5 text-body-sm text-on-surface-variant">
        <span aria-hidden className="h-3 w-1 rounded-full bg-tertiary" />
        Marca = {rotuloComparado.toLowerCase()}{vista === "proc" ? ". Avaliação e Retorno não têm valor." : ""}
      </p>
    </section>
  );
}
