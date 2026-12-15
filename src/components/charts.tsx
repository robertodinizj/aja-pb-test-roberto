import { mil } from "@/lib/metrics";

export type Barra = { rotulo: string; valor: number; previsto?: number; papel: "selecionado" | "comparacao" | "outro"; nota?: string };
const COR = { selecionado: "bg-primary", comparacao: "bg-tertiary", outro: "bg-surface-highest" } as const;

/** Colunas por mês. Dezembro aparece como realizado + previsto (tracejado). */
export function GraficoMeses({ barras, legenda }: { barras: Barra[]; legenda: string }) {
  const max = Math.max(...barras.map((b) => b.valor + (b.previsto ?? 0)));
  const teto = Math.ceil(max / 50000) * 50000;
  const linhas = Array.from({ length: teto / 50000 + 1 }, (_, i) => i * 50000);
  return (
    <figure className="relative flex flex-col gap-3 overflow-hidden md:overflow-visible">
      <div className="relative h-72 pl-20" aria-hidden>
        {linhas.map((l) => (
          <div key={l} className="absolute inset-x-0 pl-20" style={{ bottom: `${32 + (l / teto) * 256}px` }}>
            <span className="absolute left-0 w-16 -translate-y-1/2 whitespace-nowrap pr-2 text-right text-label-sm text-on-surface-variant">{l === 0 ? "R$ 0" : `R$ ${l / 1000} mil`}</span>
            <div className="border-t border-dashed border-surface-highest" />
          </div>
        ))}
        <div className="absolute inset-x-0 bottom-0 top-0 grid pl-20 md:pr-36" style={{ gridTemplateColumns: `repeat(${barras.length}, minmax(0,1fr))` }}>
          {barras.map((b) => (
            <div key={b.rotulo} className="flex h-full flex-col items-center justify-end">
              <div className="relative flex h-64 w-full max-w-24 flex-col justify-end gap-1">
                {b.previsto ? (
                  <div className="hachura relative rounded-2xl" style={{ height: `${(b.previsto / teto) * 100}%` }}>
                    <span className="absolute left-full top-1/2 ml-2 hidden -translate-y-1/2 whitespace-nowrap text-label-md text-on-surface-variant md:block">+ {mil(b.previsto)} previsto</span>
                  </div>
                ) : (
                  <span className="mb-1 text-center font-display text-title-sm font-medium text-on-surface tabular-nums">{mil(b.valor)}</span>
                )}
                <div className={`relative rounded-2xl ${COR[b.papel]}`} style={{ height: `${(b.valor / teto) * 100}%` }}>
                  {b.previsto ? <span className="absolute left-full top-1/2 ml-2 hidden -translate-y-1/2 whitespace-nowrap text-label-md text-on-surface md:block">{mil(b.valor)} realizado</span> : null}
                </div>
              </div>
              <span className="mt-2 h-6 text-label-md text-on-surface-variant">{b.rotulo}</span>
            </div>
          ))}
        </div>
      </div>
      {barras.filter((b) => b.previsto).map((b) => (
        <p key={b.rotulo} className="text-body-sm text-on-surface-variant md:hidden">{b.rotulo}: {mil(b.valor)} realizado + {mil(b.previsto!)} previsto.</p>
      ))}
      <figcaption className="sr-only">{legenda}</figcaption>
      <table className="sr-only left-0">
        <caption>{legenda}</caption>
        <thead><tr><th scope="col">Mês</th><th scope="col">Faturamento</th><th scope="col">Previsto</th></tr></thead>
        <tbody>{barras.map((b) => <tr key={b.rotulo}><th scope="row">{b.rotulo}</th><td>{mil(b.valor)}</td><td>{b.previsto ? mil(b.previsto) : "—"}</td></tr>)}</tbody>
      </table>
    </figure>
  );
}

export function Legenda({ itens }: { itens: { cor: string; texto: string; tracejado?: boolean }[] }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1" aria-label="Legenda">
      {itens.map((i) => (
        <li key={i.texto} className="flex items-center gap-1.5 text-body-sm text-on-surface-variant">
          <span aria-hidden className={`size-3 rounded-full ${i.cor} ${i.tracejado ? "hachura" : ""}`} />
          {i.texto}
        </li>
      ))}
    </ul>
  );
}

/** Barras horizontais: período selecionado (barra) e comparado (barra fina ou marcador). */
export function BarrasComparadas({ itens, rotuloAtual, rotuloComparado, estilo = "duas" }: {
  itens: { nome: string; atual: number; anterior: number }[]; rotuloAtual: string; rotuloComparado: string; estilo?: "duas" | "marcador";
}) {
  const max = Math.max(...itens.flatMap((i) => [i.atual, i.anterior])) || 1;
  return (
    <ul className="flex flex-col gap-3.5">
      {itens.map((i) => {
        const v = i.anterior ? (i.atual - i.anterior) / i.anterior : 0;
        const txt = `${v > 0 ? "+" : ""}${Math.round(v * 100)}%`.replace("-", "−");
        return (
          <li key={i.nome} className="flex flex-col gap-1.5">
            <div className="flex items-baseline gap-2">
              <span className="flex-1 text-label-lg">{i.nome}</span>
              {estilo === "marcador" && <span className="text-label-lg tabular-nums">{mil(i.atual)}</span>}
              <span className={`w-16 text-right text-label-md tabular-nums ${v < 0 ? "text-error" : v > 0 ? "text-success" : "text-on-surface-variant"}`}>
                <span aria-hidden>{v < 0 ? "↓ " : "↑ "}</span>
                {txt}
              </span>
            </div>
            <span className="sr-only">{`${rotuloAtual}: ${mil(i.atual)}; ${rotuloComparado}: ${mil(i.anterior)}.`}</span>
            {estilo === "duas" ? (
              <div aria-hidden className="flex flex-col gap-1">
                {[[i.anterior, "bg-tertiary"], [i.atual, "bg-primary"]].map(([val, cor]) => (
                  <div key={cor as string} className="flex items-center gap-2">
                    <div className={`h-2.5 rounded-full ${cor}`} style={{ width: `calc(${((val as number) / max) * 100}% * 0.7)`, minWidth: 4 }} />
                    <span className="text-label-sm text-on-surface-variant tabular-nums">{mil(val as number)}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div aria-hidden className="relative h-2 rounded-full bg-surface-container">
                <div className="h-2 rounded-full bg-primary" style={{ width: `${(i.atual / max) * 100}%` }} />
                <div className="absolute -top-[3px] h-3.5 w-1 rounded-full bg-tertiary ring-2 ring-surface-lowest" style={{ left: `${(i.anterior / max) * 100}%` }} />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
