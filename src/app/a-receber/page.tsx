import { aReceber, devedores, resumoMes, FAIXAS } from "@/lib/metrics";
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
      <header className="flex flex-col gap-0.5">
        <p className="text-body-sm text-on-surface-variant">Consultas já realizadas e ainda sem pagamento registrado</p>
        <h1 className="font-display text-[1.75rem] font-medium leading-9 tracking-tight">A receber</h1>
      </header>
      <CentralCobranca faturamentoNovembro={fatNov} itens={itens} faixas={faixas} porProf={porProf} comConsulta={comConsulta} totalPacientes={devs.length} abrirPaciente={typeof sp.cobrar === "string" && devs.some((d) => d.paciente === sp.cobrar) ? sp.cobrar : null} />
    </div>
  );
}
