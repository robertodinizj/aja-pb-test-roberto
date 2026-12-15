import { aReceber, devedores, resumoMes, FAIXAS, mil, pct } from "@/lib/metrics";
import { CentralCobranca } from "@/components/central-cobranca";
import { Suspense } from "react";
import { Carregando } from "@/components/carregando";

export const metadata = { title: "A receber" };

export default function Page({ searchParams }: PageProps<"/a-receber">) {
  return (
    <Suspense fallback={<Carregando />}>
      <AReceber searchParams={searchParams} />
    </Suspense>
  );
}

async function AReceber({ searchParams }: { searchParams: PageProps<"/a-receber">["searchParams"] }) {
  const sp = await searchParams;
  const itens = aReceber();
  const total = itens.reduce((s, i) => s + i.valor, 0);
  const devs = devedores();
  const comConsulta = devs.filter((d) => d.proxima).length;
  const fatNov = resumoMes("2026-11").faturamento;
  const faixas = FAIXAS.map((f) => {
    const x = itens.filter((i) => i.faixa === f.id);
    return { ...f, valor: x.reduce((s, i) => s + i.valor, 0), qtd: x.length };
  });
  const porProf = Object.entries(
    itens.reduce<Record<string, { valor: number; qtd: number }>>((acc, i) => {
      acc[i.profissional] ??= { valor: 0, qtd: 0 };
      acc[i.profissional].valor += i.valor;
      acc[i.profissional].qtd++;
      return acc;
    }, {}),
  ).sort((a, b) => b[1].valor - a[1].valor);

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <p className="text-body-md text-on-surface-variant">Dinheiro de consultas já realizadas e ainda não pagas</p>
        <h1 className="font-display text-[2.5rem] font-medium leading-[3rem] tracking-tight">A receber: {mil(total)}</h1>
        <p className="max-w-3xl text-body-lg text-on-surface-variant">
          {itens.length} consultas de {devs.length} pacientes, sem forma de pagamento registrada. Equivale a {pct(total / fatNov, false)} do faturamento de novembro.
          É serviço já entregue: dá para cobrar hoje.
        </p>
      </header>
      <CentralCobranca itens={itens} faixas={faixas} porProf={porProf} comConsulta={comConsulta} totalPacientes={devs.length} abrirPaciente={typeof sp.cobrar === "string" ? sp.cobrar : null} />
    </div>
  );
}
