import {
  CONSULTAS, DIA_HOJE, HOJE, MESES, type Mes, NomeMes, nomeMes, mesAnterior, mesEmCurso,
  resumoMes, faturamentoPor, variacao, devedores, aReceber, agenda, novosRecorrentes, taxaRetorno, canaisDeAquisicao,
  brl, mil, pct, dataBR, diaSemana,
} from "@/lib/metrics";
import { Filtros, type Comparar } from "@/components/filtros";
import { KpiCard } from "@/components/kpi-card";
import { Card, Badge, Delta, LinkButton } from "@/components/ui";
import { GraficoMeses, Legenda, BarrasComparadas, type Barra } from "@/components/charts";
import { Icon } from "@/components/icon";
import { Suspense } from "react";
import { Carregando } from "@/components/carregando";

export const metadata = { title: "Dashboard" };

const ORDEM_ORIGEM = ["Indicação", "Instagram", "Google", "WhatsApp", "Tráfego pago"];

export default function Page({ searchParams }: PageProps<"/">) {
  return (
    <Suspense fallback={<Carregando />}>
      <Dashboard searchParams={searchParams} />
    </Suspense>
  );
}

async function Dashboard({ searchParams }: { searchParams: PageProps<"/">["searchParams"] }) {
  const sp = await searchParams;
  const mes: Mes = (MESES as readonly string[]).includes(String(sp.mes)) && sp.mes !== "2026-10" ? (sp.mes as Mes) : "2026-11";
  const emCurso = mesEmCurso(mes);
  const comparar: Comparar = emCurso ? "periodo" : sp.comparar === "periodo" ? "periodo" : "anterior";
  const ant = mesAnterior(mes)!;
  const ateDia = comparar === "periodo" ? DIA_HOJE : undefined;

  const a = resumoMes(mes, ateDia);
  const b = resumoMes(ant, ateDia);
  const recorte = ateDia ? ` (1 a ${DIA_HOJE})` : "";
  const nAnt = nomeMes(ant);
  const NAtual = NomeMes(mes);

  // Frase-resumo: responde "o mês foi mais fraco? por quê?"
  const vFat = variacao(a.faturamento, b.faturamento);
  const origA = faturamentoPor(mes, "origem", ateDia);
  const origB = faturamentoPor(ant, "origem", ateDia);
  const difs = ORDEM_ORIGEM.map((o) => ({ o, d: (origA[o] ?? 0) - (origB[o] ?? 0) })).sort((x, y) => x.d - y.d);
  const motor = vFat < 0 ? difs[0] : difs[difs.length - 1];
  const frase = `${NAtual}${recorte} faturou ${mil(a.faturamento)}, ${pct(Math.abs(vFat), false)} ${vFat < 0 ? "a menos" : "a mais"} que ${nAnt}${recorte}. ${
    vFat < 0 ? `A queda veio de menos pacientes por ${motor.o.toLowerCase()}.` : `O crescimento veio principalmente de ${motor.o === "Indicação" ? "indicações" : motor.o}.`
  }`;
  const vVol = variacao(a.procedimentosPagos, b.procedimentosPagos);
  const vTic = variacao(a.ticketMedio, b.ticketMedio);
  const leitura =
    vVol < 0 && vTic > 0
      ? `Você atendeu menos, mas cada atendimento rendeu mais: ${a.procedimentosPagos} procedimentos pagos contra ${b.procedimentosPagos} (${pct(vVol)}), com ticket médio de ${brl(a.ticketMedio)} (${pct(vTic)}). O preço não é o problema; o volume é.`
      : vVol > 0 && vTic < 0
        ? `Mais atendimentos, mas de menor valor: ${a.procedimentosPagos} procedimentos pagos contra ${b.procedimentosPagos} (${pct(vVol)}), com ticket médio de ${brl(a.ticketMedio)} (${pct(vTic)}).`
        : `${a.procedimentosPagos} procedimentos pagos contra ${b.procedimentosPagos} (${pct(vVol)}), e ticket médio de ${brl(a.ticketMedio)} (${pct(vTic)}). Volume e valor andaram juntos.`;

  // A receber (independe do período: é dinheiro parado hoje)
  const itens = aReceber();
  const totalRec = itens.reduce((s, i) => s + i.valor, 0);
  const mais30 = itens.filter((i) => i.dias > 30).reduce((s, i) => s + i.valor, 0);
  const devs = devedores();

  // Gráfico de meses
  const barras: Barra[] = MESES.map((m) => {
    const r = resumoMes(m, ateDia);
    const papel = m === mes ? "selecionado" : m === ant ? "comparacao" : "outro";
    return { rotulo: `${NomeMes(m)}${mesEmCurso(m) ? ` (até ${dataBR(HOJE)})` : ""}`, valor: r.faturamento, previsto: mesEmCurso(m) && !ateDia ? r.previsto : undefined, papel };
  });
  const decPrev = resumoMes("2026-12").previsto;

  const prof = faturamentoPor(mes, "profissional", ateDia), profB = faturamentoPor(ant, "profissional", ateDia);
  const proc = faturamentoPor(mes, "procedimento", ateDia), procB = faturamentoPor(ant, "procedimento", ateDia);
  const lista = (x: Record<string, number>, y: Record<string, number>) =>
    Object.keys({ ...x, ...y }).filter((k) => (x[k] ?? 0) + (y[k] ?? 0) > 0).map((k) => ({ nome: k, atual: x[k] ?? 0, anterior: y[k] ?? 0 })).sort((p, q) => q.atual - p.atual);

  // Abaixo da dobra
  const ag = agenda(7);
  const primeiraVez = ag.filter((c) => c.visita === 1).length;
  const nr = novosRecorrentes();
  const ret = taxaRetorno();
  const canais = canaisDeAquisicao();
  const melhorCanal = canais[0];
  const porDia = ag.reduce<Record<string, typeof ag>>((acc, c) => ((acc[c.data] ??= []).push(c), acc), {});

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-col gap-1">
          <p className="text-body-md text-on-surface-variant">Clínica Aurora · hoje, {diaSemana(HOJE)} {dataBR(HOJE)}/2026</p>
          <h1 className="font-display text-[2.5rem] font-medium leading-[3rem] tracking-tight">{emCurso ? `Como está ${nomeMes(mes)} até agora` : `Como foi ${nomeMes(mes)}`}</h1>
        </div>
        <Filtros
          mes={mes}
          comparar={comparar}
          somentePeriodo={emCurso}
          opcoesMes={[{ valor: "2026-11", rotulo: "Novembro (último mês fechado)" }, { valor: "2026-12", rotulo: `Dezembro (até ${dataBR(HOJE)})` }]}
          rotuloAnterior={`Mês anterior (${nAnt})`}
          rotuloPeriodo={`Mesmo período (1 a ${DIA_HOJE})`}
        />
      </header>

      <section aria-label="Resumo do período" className={`flex gap-4 rounded-3xl p-6 sm:p-7 ${vFat < 0 ? "bg-error-container text-on-error-container" : "bg-success-container text-on-success-container"}`}>
        <span className={`hidden size-12 shrink-0 items-center justify-center rounded-full text-white sm:flex ${vFat < 0 ? "bg-error" : "bg-success"}`}><Icon name={vFat < 0 ? "trending_down" : "trending_up"} size={26} /></span>
        <div className="flex flex-col gap-2">
          <p className="font-display text-headline-sm font-medium">{frase}</p>
          <p className="text-body-lg text-on-surface">{leitura}</p>
        </div>
      </section>

      <section aria-label="Indicadores" className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 xl:grid-cols-4">
        <KpiCard icon="payments" label="Faturamento" value={mil(a.faturamento)}
          delta={<Delta valor={vFat} texto={`${pct(vFat)} vs ${nAnt}${recorte} (${mil(b.faturamento)})`} />}
          note="Só consultas realizadas e pagas" />
        <KpiCard icon="event_available" label="Consultas realizadas" value={String(a.realizadas)}
          delta={<Delta valor={variacao(a.realizadas, b.realizadas)} texto={`${pct(variacao(a.realizadas, b.realizadas))} vs ${nAnt}${recorte} (${b.realizadas})`} />}
          note={`${nr[mes]?.novos ?? 0} pacientes de primeira vez no mês`} />
        <KpiCard icon="sell" label="Ticket médio" value={brl(a.ticketMedio)}
          delta={<Delta valor={vTic} texto={`${pct(vTic)} vs ${nAnt} (${brl(b.ticketMedio)})`} />}
          note="Por procedimento pago com valor" />
        <KpiCard attention href="/a-receber" icon="schedule" label="A receber" value={mil(totalRec)}
          delta={<span className="inline-flex items-center gap-1 text-label-md"><Icon name="arrow_forward" size={16} />{itens.length} consultas · {devs.length} pacientes</span>}
          note={<>{mil(mais30)} há mais de 30 dias. <span className="font-medium underline">Ver e cobrar</span></>} />
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <Card className="xl:col-span-8" title="Faturamento por mês"
          subtitle={ateDia ? `Mesmo período em todos os meses: dias 1 a ${DIA_HOJE}.` : `Realizado e pago. Dezembro ainda está em curso: mostra o realizado até ${dataBR(HOJE)} e o previsto das consultas agendadas (${mil(decPrev)}).`}>
          <Legenda itens={[
            { cor: "bg-primary", texto: `${NAtual} (selecionado)` },
            { cor: "bg-tertiary", texto: `${NomeMes(ant)} (comparação)` },
            ...(mes !== "2026-12" ? [{ cor: "bg-surface-highest", texto: ateDia ? "Dezembro (1 a 11)" : "Dezembro realizado" }] : [{ cor: "bg-surface-highest", texto: "Outubro" }]),
            ...(!ateDia ? [{ cor: "", texto: "Dezembro previsto", tracejado: true }] : []),
          ]} />
          <GraficoMeses barras={barras} legenda={`Faturamento por mês${recorte}`} />
        </Card>
        <Card className="xl:col-span-4" title="O porquê: faturamento por origem" subtitle={`${NomeMes(ant)} × ${nomeMes(mes)}${recorte}`}>
          <Legenda itens={[{ cor: "bg-tertiary", texto: NomeMes(ant) }, { cor: "bg-primary", texto: NAtual }]} />
          <BarrasComparadas itens={ORDEM_ORIGEM.map((o) => ({ nome: o, atual: origA[o] ?? 0, anterior: origB[o] ?? 0 }))} rotuloAtual={NAtual} rotuloComparado={NomeMes(ant)} />
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        <Card title="Quem cobrar primeiro" subtitle={`Maiores valores a receber · total ${mil(totalRec)}`} className="md:col-span-2 xl:col-span-1">
          <ul className="flex flex-col">
            {devs.slice(0, 5).map((d) => (
              <li key={d.paciente} className="flex items-center gap-3 border-b border-outline-variant py-2.5 last:border-0">
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="flex flex-wrap items-center gap-2 text-label-lg">
                    {d.paciente}
                    {d.proxima && <Badge tone="info" icon="event">Consulta {dataBR(d.proxima.data)}</Badge>}
                  </span>
                  <span className="text-body-sm text-on-surface-variant">{brl(d.valor)} · {d.consultas} {d.consultas > 1 ? "consultas" : "consulta"} · há {d.maisAntiga} dias</span>
                </div>
                <LinkButton href={`/a-receber?cobrar=${encodeURIComponent(d.paciente)}`} style="tonal" icon="send">Cobrar<span className="sr-only"> {d.paciente}</span></LinkButton>
              </li>
            ))}
          </ul>
          <div><LinkButton href="/a-receber">Ver os {devs.length} pacientes</LinkButton></div>
        </Card>
        <Card title="Por profissional" subtitle={`${NAtual}${recorte}, comparado a ${nAnt}`}>
          <BarrasComparadas estilo="marcador" itens={lista(prof, profB)} rotuloAtual={NAtual} rotuloComparado={NomeMes(ant)} />
          <MarcaLegenda texto={`Marca = ${nAnt}`} />
        </Card>
        <Card title="Por procedimento" subtitle={`${NAtual}${recorte}, comparado a ${nAnt}`}>
          <BarrasComparadas estilo="marcador" itens={lista(proc, procB)} rotuloAtual={NAtual} rotuloComparado={NomeMes(ant)} />
          <MarcaLegenda texto={`Marca = ${nAnt}. Avaliação e Retorno não têm valor.`} />
        </Card>
      </div>

      <section aria-labelledby="t-faltas" className="flex flex-col gap-4 rounded-3xl bg-surface-lowest p-6 shadow-soft sm:flex-row sm:items-center sm:gap-8 sm:px-7">
        <span className="hidden size-12 shrink-0 items-center justify-center rounded-full bg-surface-container sm:flex"><Icon name="event_busy" /></span>
        <div className="flex flex-1 flex-col gap-0.5">
          <h2 id="t-faltas" className="font-display text-title-sm font-medium">Faltas e cancelamentos em {nomeMes(mes)}{recorte}</h2>
          <p className="text-body-sm text-on-surface-variant">{mil(a.valorPerdido)} em horários que não viraram atendimento ({nAnt}: {mil(b.valorPerdido)}). Próximo passo: confirmação automática na véspera.</p>
        </div>
        <dl className="flex gap-8">
          {[["Faltas", a.faltas, a.taxaFalta, b.taxaFalta], ["Cancelamentos", a.cancelamentos, a.taxaCancelamento, b.taxaCancelamento]].map(([n, q, t, tb]) => (
            <div key={n as string} className="flex flex-col">
              <dt className="text-body-sm text-on-surface-variant">{n}</dt>
              <dd className="font-display text-headline-sm font-medium tabular-nums">{q} · {pct(t as number, false)}</dd>
              <dd className="text-label-sm text-on-surface-variant">{nAnt}: {pct(tb as number, false)}</dd>
            </div>
          ))}
        </dl>
      </section>

      <h2 className="mt-8 font-display text-headline-sm font-medium">Pacientes e canais</h2>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <Card className="xl:col-span-8" title="Agenda dos próximos 7 dias"
          subtitle={`${ag.length} consultas marcadas · ${primeiraVez} de primeira vez. O número mostra qual visita é essa para o paciente.`}>
          <div className="flex flex-col gap-4">
            {Object.entries(porDia).slice(0, 2).map(([d, cs]) => (
              <div key={d} className="flex flex-col gap-1">
                <h3 className="text-label-lg text-on-surface-variant">{diaSemana(d)}, {dataBR(d)} · {cs.length} consultas</h3>
                <ul className="divide-y divide-outline-variant">
                  {cs.map((c) => (
                    <li key={c.id} className="grid grid-cols-[3.5rem_1fr_auto] items-center gap-3 py-2 sm:grid-cols-[3.5rem_9rem_1fr_8rem_auto]">
                      <span className="text-label-lg tabular-nums">{c.hora}</span>
                      <span className="text-body-md">{c.paciente}</span>
                      <span className="hidden text-body-md text-on-surface-variant sm:block">{c.procedimento}</span>
                      <span className="hidden text-body-sm text-on-surface-variant sm:block">{c.profissional}</span>
                      <Badge tone={c.visita === 1 ? "positive" : "neutral"} icon={c.visita === 1 ? "person" : undefined}>
                        {c.visita === 1 ? "1ª vez" : `${Math.min(c.visita, 9)}ª visita`}
                      </Badge>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <p className="text-body-sm text-on-surface-variant">Mostrando os 2 próximos dias com consulta. A contagem de visitas começa em outubro/2026, início da base.</p>
          </div>
        </Card>
        <Card className="xl:col-span-4" title="Taxa de retorno" subtitle="Pacientes atendidos que voltaram ao menos mais uma vez">
          <p className="font-display text-display-sm font-semibold tabular-nums">{pct(ret.taxa, false)}</p>
          <p className="text-body-sm text-on-surface-variant">{ret.voltaram} de {ret.total} pacientes atendidos desde outubro.</p>
          <h3 className="mt-2 text-label-lg">Novos × recorrentes por mês</h3>
          <ul className="flex flex-col gap-3">
            {MESES.map((m) => {
              const v = nr[m] ?? { novos: 0, recorrentes: 0 };
              const t = v.novos + v.recorrentes || 1;
              return (
                <li key={m} className="flex flex-col gap-1">
                  <span className="flex justify-between text-body-sm"><span>{NomeMes(m)}{mesEmCurso(m) ? " (até 11/12)" : ""}</span><span className="text-on-surface-variant">{v.novos} novos · {v.recorrentes} recorrentes</span></span>
                  <div aria-hidden className="flex h-2.5 overflow-hidden rounded-full bg-surface-container">
                    <div className="bg-tertiary" style={{ width: `${(v.novos / t) * 100}%` }} />
                    <div className="bg-primary" style={{ width: `${(v.recorrentes / t) * 100}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
          <Legenda itens={[{ cor: "bg-tertiary", texto: "Novos" }, { cor: "bg-primary", texto: "Recorrentes" }]} />
          <p className="text-body-sm text-on-surface-variant">Outubro aparece com muitos “novos” porque é o primeiro mês da base.</p>
        </Card>
      </div>

      <Card title="De onde vêm os melhores pacientes"
        subtitle={`Canal de aquisição = origem da primeira consulta do paciente. ${melhorCanal.nome} trouxe mais pacientes e mais receita.`}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[40rem] text-left">
            <caption className="sr-only">Canais de aquisição: pacientes, receita, receita por paciente e retorno</caption>
            <thead className="text-label-md text-on-surface-variant">
              <tr className="border-b border-outline-variant">
                <th scope="col" className="py-2 pr-4 font-medium">Canal</th>
                <th scope="col" className="py-2 pr-4 text-right font-medium">Pacientes</th>
                <th scope="col" className="py-2 pr-4 font-medium">Receita desde outubro</th>
                <th scope="col" className="py-2 pr-4 text-right font-medium">Por paciente</th>
                <th scope="col" className="py-2 text-right font-medium">Voltaram</th>
              </tr>
            </thead>
            <tbody className="text-body-md">
              {canais.map((c, i) => (
                <tr key={c.nome} className="border-b border-outline-variant last:border-0">
                  <th scope="row" className="py-3 pr-4 font-medium">
                    <span className="flex items-center gap-2">{c.nome}{i === 0 && <Badge tone="positive" icon="trending_up">Melhor canal</Badge>}</span>
                  </th>
                  <td className="py-3 pr-4 text-right tabular-nums">{c.pacientes}</td>
                  <td className="py-3 pr-4">
                    <span className="flex items-center gap-3">
                      <span aria-hidden className="h-2 rounded-full bg-primary" style={{ width: `${(c.receita / canais[0].receita) * 8}rem` }} />
                      <span className="tabular-nums">{mil(c.receita)}</span>
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-right tabular-nums">{brl(c.porPaciente)}</td>
                  <td className="py-3 text-right tabular-nums">{pct(c.retorno, false)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="flex items-start gap-2 text-body-sm text-on-surface-variant">
          <Icon name="info" size={18} />
          Sem o gasto de cada canal não dá para calcular o retorno sobre investimento. Com o valor investido em anúncios, este quadro mostra o custo por paciente.
        </p>
      </Card>
      <p className="text-body-sm text-on-surface-variant">Base: {CONSULTAS.length} consultas de outubro a dezembro de 2026. Dados fictícios.</p>
    </div>
  );
}

function MarcaLegenda({ texto }: { texto: string }) {
  return (
    <p className="flex items-center gap-1.5 text-body-sm text-on-surface-variant">
      <span aria-hidden className="h-3 w-0.5 bg-tertiary" />
      {texto}
    </p>
  );
}
