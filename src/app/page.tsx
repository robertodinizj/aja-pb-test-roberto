import {
  CONSULTAS, DIA_HOJE, HOJE, MESES, type Mes, NomeMes, nomeMes, mesAnterior, mesEmCurso,
  resumoMes, faturamentoPor, variacao, devedores, aReceber, novosRecorrentes, taxaRetorno, canaisDeAquisicao, consultasAgenda,
  brl, brlCentavos, mil, pct, dataBR, diaSemana,
} from "@/lib/metrics";
type Comparar = "anterior" | "periodo";
import { Card, Badge, LinkButton, btnClass } from "@/components/ui";
import { GraficoMeses, Legenda, BarrasComparadas, type Barra } from "@/components/charts";
import { SeletorPeriodo } from "@/components/periodo";
import { Desempenho } from "@/components/desempenho";
import { Agenda } from "@/components/agenda";
import Link from "next/link";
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
  const valido = (m: unknown): m is Mes => (MESES as readonly string[]).includes(String(m));
  const mes: Mes = valido(sp.mes) ? sp.mes : "2026-11";
  const emCurso = mesEmCurso(mes);
  // Comparação com qualquer outro mês da base (padrão: o mês anterior).
  const ant: Mes = valido(sp.com) && sp.com !== mes ? sp.com : (mesAnterior(mes) ?? "2026-11");
  const algumEmCurso = emCurso || mesEmCurso(ant);
  const comparar: Comparar = algumEmCurso ? "periodo" : sp.comparar === "periodo" ? "periodo" : "anterior";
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
  const vVol = variacao(a.procedimentosPagos, b.procedimentosPagos);
  const vTic = variacao(a.ticketMedio, b.ticketMedio);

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
  const nr = novosRecorrentes();
  const ret = taxaRetorno();
  const canais = canaisDeAquisicao();
  const melhorCanal = canais[0];
  const maiorRetorno = [...canais].sort((x, y) => y.retorno - x.retorno)[0];
  const quedaOrigem = difs[0];
  const altaOrigem = difs[difs.length - 1];

  // Quem cobrar primeiro: urgência = valor ponderado pelo tempo parado
  const urgentes = [...devs].sort((x, y) => y.valor * (1 + y.maisAntiga / 30) - x.valor * (1 + x.maisAntiga / 30)).slice(0, 6);

  const url = (m: string, c: Comparar, com?: string) => `/?mes=${m}&comparar=${c}${com ? `&com=${com}` : ""}`;
  const sinal = (v: number) => (v < 0 ? "text-error" : v > 0 ? "text-success" : "text-on-surface-variant");
  const seta = (v: number) => (v < 0 ? "↓" : v > 0 ? "↑" : "→");
  const [reais, centavos] = brlCentavos(a.faturamento).split(",");
  const [reaisRec, centRec] = brlCentavos(totalRec).split(",");
  const dif = a.faturamento - b.faturamento;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-0.5">
          <p className="text-body-sm text-on-surface-variant">Clínica Aurora · hoje é {diaSemana(HOJE)}, {dataBR(HOJE)}/2026</p>
          <h1 className="font-display text-[1.75rem] font-medium leading-9 tracking-tight">{emCurso ? `${NAtual} até agora` : NAtual}</h1>
        </div>
        <SeletorPeriodo atual={mes} opcoes={[
          { valor: "2026-10", rotulo: "Outubro", detalhe: "primeiro mês da base", href: url("2026-10", "anterior") },
          { valor: "2026-11", rotulo: "Novembro", detalhe: "último mês fechado", href: url("2026-11", "anterior") },
          { valor: "2026-12", rotulo: "Dezembro", detalhe: `em curso, até ${dataBR(HOJE)}`, href: url("2026-12", "periodo") },
        ]} />
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Faturamento no formato de extrato de banco */}
        <section aria-labelledby="t-fat" data-camada="Card · Faturamento" className="flex flex-col gap-5 rounded-3xl bg-surface-lowest p-5 shadow-soft sm:p-7 lg:col-span-8">
          <header className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="t-fat" className="flex items-center gap-2 text-label-lg text-on-surface-variant"><Icon name="payments" size={20} />Faturado em {nomeMes(mes)}{recorte}</h2>
            <SeletorPeriodo id="comparar" titulo="Comparar com" compacto atual={`${ant}|${comparar}`} opcoes={MESES.filter((m) => m !== mes).flatMap((m) => [
              ...(emCurso || mesEmCurso(m) ? [] : [{ valor: `${m}|anterior`, rotulo: NomeMes(m), detalhe: "mês inteiro", href: url(mes, "anterior", m) }]),
              { valor: `${m}|periodo`, rotulo: `1 a ${DIA_HOJE} de ${nomeMes(m)}`, detalhe: mesEmCurso(m) ? "dezembro até hoje" : "mesmo período", href: url(mes, "periodo", m) },
            ])} />
          </header>
          <div className="flex flex-wrap items-end gap-x-5 gap-y-2">
            <p className="font-display font-medium tracking-tight tabular-nums">
              <span className="text-[2.75rem] leading-none sm:text-[3.5rem]">{reais}</span><span className="text-[1.5rem] text-on-surface-variant">,{centavos}</span>
            </p>
            <p className={`mb-1.5 inline-flex items-center gap-1.5 rounded-full py-1 pl-2 pr-3 text-label-lg font-medium ${vFat < 0 ? "bg-error-container text-on-error-container" : "bg-success-container text-on-success-container"}`}>
              <Icon name={vFat < 0 ? "south_east" : "north_east"} size={18} />
              {pct(vFat)}
              <span className="font-normal">· {dif < 0 ? "−" : "+"}{brl(Math.abs(dif))} vs {nAnt}{recorte}</span>
            </p>
          </div>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-t border-surface-container pt-5 md:grid-cols-4">
            {[
              ["Procedimentos pagos", String(a.procedimentosPagos), vVol],
              ["Ticket médio", brl(a.ticketMedio), vTic],
              ["Consultas realizadas", String(a.realizadas), variacao(a.realizadas, b.realizadas)],
              [`${nomeMes(ant)[0].toUpperCase() + nomeMes(ant).slice(1)}${recorte}`, brl(b.faturamento), null],
            ].map(([k, v, d]) => (
              <div key={k as string} className="flex flex-col gap-0.5">
                <dd className="flex items-baseline gap-2 font-display text-[1.375rem] font-medium tabular-nums">
                  {v as string}
                  {d !== null && <span className={`text-label-lg ${sinal(d as number)}`}>{seta(d as number)} {pct(Math.abs(d as number), false)}</span>}
                </dd>
                <dt className="order-first text-label-md text-on-surface-variant">{k as string}</dt>
              </div>
            ))}
          </dl>
          <ul aria-label="Por que mudou" className="flex flex-wrap gap-2">
            <li className="inline-flex items-center gap-1.5 rounded-full bg-surface-low px-3 py-1.5 text-label-md">
              {vVol < 0 && vTic > 0 ? <>Menos atendimentos <span className="text-error">↓</span>, cada um rendeu mais <span className="text-success">↑</span></> : vVol > 0 && vTic < 0 ? <>Mais atendimentos <span className="text-success">↑</span>, de menor valor <span className="text-error">↓</span></> : <>Volume e ticket {vVol >= 0 ? "subiram" : "caíram"} juntos</>}
            </li>
            {quedaOrigem.d < 0 && <li className="inline-flex items-center gap-1.5 rounded-full bg-surface-low px-3 py-1.5 text-label-md">
              {quedaOrigem.o} <span className="font-medium text-error">↓ {mil(Math.abs(quedaOrigem.d))}</span>
            </li>}
            {altaOrigem.d > 0 && <li className="inline-flex items-center gap-1.5 rounded-full bg-surface-low px-3 py-1.5 text-label-md">
              {altaOrigem.o} <span className="font-medium text-success">↑ {mil(Math.abs(altaOrigem.d))}</span>
            </li>}
          </ul>
        </section>

        <Link href="/a-receber" data-camada="Card · A receber" className="state-layer flex flex-col gap-4 rounded-3xl bg-warning-container p-5 text-on-warning-container shadow-soft sm:p-7 lg:col-span-4">
          <span className="flex items-center gap-2 text-label-lg"><Icon name="schedule" size={20} className="text-warning" />A receber de consultas já feitas</span>
          <p className="font-display font-medium tracking-tight tabular-nums">
            <span className="text-[2.25rem] leading-none sm:text-[2.75rem]">{reaisRec}</span><span className="text-[1.25rem] opacity-70">,{centRec}</span>
          </p>
          <dl className="grid grid-cols-2 gap-3">
            <div className="flex flex-col rounded-2xl bg-white/60 p-3">
              <dt className="text-label-sm">Parado há +30 dias</dt>
              <dd className="font-display text-title-lg font-medium tabular-nums">{mil(mais30)}</dd>
            </div>
            <div className="flex flex-col rounded-2xl bg-white/60 p-3">
              <dt className="text-label-sm">Pacientes devendo</dt>
              <dd className="font-display text-title-lg font-medium tabular-nums">{devs.length} <span className="text-label-md font-normal">· {itens.length} consultas</span></dd>
            </div>
          </dl>
          <span className="mt-auto inline-flex h-10 w-fit items-center gap-2 rounded-full bg-primary pl-4 pr-5 text-label-lg font-medium text-on-primary">
            <Icon name="send" size={18} />Cobrar agora
          </span>
        </Link>

        <Card className="lg:col-span-8" title="Faturamento por mês"
          subtitle={ateDia ? `Mesmo período em todos os meses: dias 1 a ${DIA_HOJE}.` : `Realizado e pago. Dezembro: realizado até ${dataBR(HOJE)} + previsto das consultas marcadas (${mil(decPrev)}).`}>
          <Legenda itens={[
            { cor: "bg-primary", texto: `${NAtual}` },
            { cor: "bg-tertiary", texto: `${NomeMes(ant)} (comparação)` },
            ...MESES.filter((m) => m !== mes && m !== ant).map((m) => ({ cor: "bg-surface-highest", texto: mesEmCurso(m) ? (ateDia ? `Dezembro (1 a ${DIA_HOJE})` : "Dezembro realizado") : NomeMes(m) })),
            ...(!ateDia && !emCurso ? [{ cor: "", texto: "Dezembro previsto", tracejado: true }] : []),
          ]} />
          <GraficoMeses barras={barras} legenda={`Faturamento por mês${recorte}`} />
        </Card>
        <Card className="lg:col-span-4" title="De onde veio o dinheiro" subtitle={`Faturamento por origem do paciente · ${nomeMes(ant)} × ${nomeMes(mes)}${recorte}`}>
          <Legenda itens={[{ cor: "bg-tertiary", texto: NomeMes(ant) }, { cor: "bg-primary", texto: NAtual }]} />
          <BarrasComparadas itens={ORDEM_ORIGEM.map((o) => ({ nome: o, atual: origA[o] ?? 0, anterior: origB[o] ?? 0 }))} rotuloAtual={NAtual} rotuloComparado={NomeMes(ant)} />
        </Card>

        <section aria-labelledby="t-cobrar" data-camada="Card · Quem cobrar primeiro" className="flex flex-col gap-4 rounded-3xl bg-surface-lowest p-5 shadow-soft sm:p-6 lg:col-span-12 xl:col-span-5">
          <header className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex flex-col gap-1">
              <h2 id="t-cobrar" className="font-display text-[1.0625rem] font-medium leading-6">Quem cobrar primeiro</h2>
              <p className="text-body-sm text-on-surface-variant">Ordenado por valor e tempo parado</p>
            </div>
            <LinkButton href="/a-receber" style="text" icon="arrow_forward">Ver os {devs.length}</LinkButton>
          </header>
          <ul className="flex flex-col gap-2">
            {urgentes.map((d) => {
              const tom = d.maisAntiga > 60 ? "bg-warning text-white" : d.maisAntiga > 30 ? "bg-warning-container text-on-warning-container" : "bg-surface-container text-on-surface";
              return (
                <li key={d.paciente} className="flex items-center gap-3 rounded-2xl bg-surface-low p-2 pr-3">
                  <span className={`flex size-14 shrink-0 flex-col items-center justify-center rounded-xl ${tom}`}>
                    <span className="font-display text-title-lg font-medium leading-6 tabular-nums">{d.maisAntiga}</span>
                    <span className="text-label-sm">dias</span>
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="flex flex-wrap items-baseline gap-x-2">
                      <span className="truncate text-label-lg font-medium">{d.paciente}</span>
                      <span className="font-display text-title-md font-medium tabular-nums">{brl(d.valor)}</span>
                    </span>
                    <span className="text-body-sm text-on-surface-variant">
                      {d.consultas} {d.consultas > 1 ? "consultas" : "consulta"} sem pagamento
                      {d.proxima ? <> · <span className="font-medium text-on-surface">volta {diaSemana(d.proxima.data)} {dataBR(d.proxima.data)}</span></> : null}
                    </span>
                  </div>
                  <Link href={`/a-receber?cobrar=${encodeURIComponent(d.paciente)}`} className={btnClass("filled", "h-9")}>
                    <Icon name="send" size={16} />Cobrar<span className="sr-only"> {d.paciente}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <div className="lg:col-span-7 xl:col-span-4 [&>section]:h-full">
          <Desempenho subtitulo={`${NAtual}${recorte}, comparado a ${nAnt}`} profissional={lista(prof, profB)} procedimento={lista(proc, procB)} rotuloAtual={NAtual} rotuloComparado={NomeMes(ant)} />
        </div>

        <section aria-labelledby="t-faltas" data-camada="Card · Faltas e cancelamentos" className="flex flex-col gap-4 rounded-3xl bg-surface-lowest p-5 shadow-soft sm:p-6 lg:col-span-5 xl:col-span-3">
          <div className="flex flex-col gap-1">
            <h2 id="t-faltas" className="font-display text-[1.0625rem] font-medium leading-6">Horários perdidos</h2>
            <p className="text-body-sm text-on-surface-variant">Consultas marcadas em {nomeMes(mes)}{recorte} que não aconteceram</p>
          </div>
          <p className="flex flex-col rounded-2xl bg-error-container p-4 text-on-error-container">
            <span className="font-display text-headline-sm font-medium tabular-nums">{mil(a.valorPerdido)}</span>
            <span className="text-body-sm">deixaram de entrar ({nAnt}: {mil(b.valorPerdido)})</span>
          </p>
          <dl className="flex flex-col gap-3">
            {([["Pacientes faltaram", a.faltas, a.taxaFalta, b.taxaFalta], ["Consultas canceladas", a.cancelamentos, a.taxaCancelamento, b.taxaCancelamento]] as const).map(([n, q, t, tb]) => (
              <div key={n} className="flex items-center justify-between gap-3">
                <dt className="flex flex-col">
                  <span className="text-label-lg">{n}</span>
                  <span className="text-body-sm text-on-surface-variant">{pct(t, false)} das consultas · {nAnt}: {pct(tb, false)}</span>
                </dt>
                <dd className="flex items-baseline gap-1.5 font-display text-headline-sm font-medium tabular-nums">
                  {q}<span className={`text-label-md ${sinal(-(t - tb))}`}>{seta(t - tb)}</span>
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-auto flex items-start gap-2 text-body-sm text-on-surface-variant"><Icon name="lightbulb" size={18} />Confirmar por WhatsApp na véspera reduz faltas.</p>
        </section>
      </div>

      <h2 className="mt-4 font-display text-title-lg font-medium">Pacientes e canais</h2>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-12 2xl:col-span-8">
          <Agenda consultas={consultasAgenda()} hoje={HOJE} min="2026-10-01" max="2026-12-31" />
        </div>
        <Card className="lg:col-span-5 2xl:col-span-4" title="Taxa de retorno" subtitle="Pacientes atendidos que voltaram ao menos mais uma vez">
          <p className="flex items-baseline gap-2 font-display tabular-nums"><span className="text-[2.75rem] font-medium leading-none">{pct(ret.taxa, false)}</span><span className="text-body-md text-on-surface-variant">{ret.voltaram} de {ret.total}</span></p>
          <h3 className="mt-2 text-label-lg">Novos × recorrentes por mês</h3>
          <ul className="flex flex-col gap-3">
            {MESES.map((m) => {
              const v = nr[m] ?? { novos: 0, recorrentes: 0 };
              const t = v.novos + v.recorrentes || 1;
              return (
                <li key={m} className="flex flex-col gap-1">
                  <span className="flex justify-between text-body-sm"><span>{NomeMes(m)}{mesEmCurso(m) ? " (até 11/12)" : ""}</span><span className="text-on-surface-variant">{v.novos} novos · {v.recorrentes} recorrentes</span></span>
                  <div aria-hidden className="flex h-2.5 gap-0.5 overflow-hidden rounded-full">
                    <div className="rounded-full bg-tertiary" style={{ width: `${(v.novos / t) * 100}%` }} />
                    <div className="rounded-full bg-primary" style={{ width: `${(v.recorrentes / t) * 100}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
          <Legenda itens={[{ cor: "bg-tertiary", texto: "Novos" }, { cor: "bg-primary", texto: "Recorrentes" }]} />
          <p className="text-body-sm text-on-surface-variant">Outubro tem muitos “novos” porque é o primeiro mês da base.</p>
        </Card>

        <section aria-labelledby="t-canais" data-camada="Card · Canais de aquisição" className="@container rounded-3xl bg-surface-lowest p-5 shadow-soft sm:p-6 lg:col-span-7 2xl:col-span-12">
         <div className="grid grid-cols-1 gap-6 @4xl:grid-cols-12">
          <div className="flex flex-col gap-4 @4xl:col-span-4">
            <div className="flex flex-col gap-1">
              <h2 id="t-canais" className="font-display text-[1.0625rem] font-medium leading-6">De onde vêm os melhores pacientes</h2>
              <p className="text-body-sm text-on-surface-variant">Canal da primeira consulta de cada paciente, desde outubro</p>
            </div>
            <div className="flex flex-col gap-3 rounded-2xl bg-primary p-5 text-on-primary">
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-label-md"><Icon name="star" size={16} />Melhor canal</span>
              <p className="font-display text-headline-md font-medium">{melhorCanal.nome}</p>
              <dl className="grid grid-cols-3 gap-2">
                {[["receita", mil(melhorCanal.receita)], ["pacientes", String(melhorCanal.pacientes)], ["por paciente", brl(melhorCanal.porPaciente)]].map(([k, v]) => (
                  <div key={k} className="flex flex-col"><dd className="font-display text-title-md font-medium tabular-nums">{v}</dd><dt className="order-first text-label-sm opacity-70">{k}</dt></div>
                ))}
              </dl>
            </div>
            <ul className="flex flex-col gap-2 text-body-sm">
              <li className="flex items-center gap-2 rounded-2xl bg-success-container px-3 py-2 text-on-success-container"><Icon name="groups" size={18} /><span><b className="font-medium">{maiorRetorno.nome}</b> fideliza mais: {pct(maiorRetorno.retorno, false)} voltaram</span></li>
              {quedaOrigem.d < 0 && <li className="flex items-center gap-2 rounded-2xl bg-error-container px-3 py-2 text-on-error-container"><Icon name="trending_down" size={18} /><span><b className="font-medium">{quedaOrigem.o}</b> trouxe {mil(Math.abs(quedaOrigem.d))} a menos em {nomeMes(mes)}{recorte} que em {nAnt}</span></li>}
            </ul>
          </div>
          <div className="overflow-x-auto @4xl:col-span-8">
            <table className="w-full min-w-[34rem] text-left">
              <caption className="sr-only">Canais de aquisição: pacientes, receita, receita por paciente e retorno</caption>
              <thead className="text-label-md text-on-surface-variant">
                <tr>
                  <th scope="col" className="pb-3 pr-4 font-normal">Canal</th>
                  <th scope="col" className="pb-3 pr-4 font-normal">Receita desde outubro</th>
                  <th scope="col" className="pb-3 pr-4 text-right font-normal">Pacientes</th>
                  <th scope="col" className="pb-3 pr-4 text-right font-normal">Por paciente</th>
                  <th scope="col" className="pb-3 text-right font-normal">Voltaram</th>
                </tr>
              </thead>
              <tbody className="text-body-md">
                {canais.map((c, i) => (
                  <tr key={c.nome} className="border-t border-surface-container">
                    <th scope="row" className="py-3.5 pr-4 font-medium">
                      <span className="flex items-center gap-2"><span className="flex size-6 items-center justify-center rounded-full bg-surface-container text-label-sm tabular-nums">{i + 1}</span>{c.nome}</span>
                    </th>
                    <td className="w-[40%] py-3.5 pr-4">
                      <span className="flex items-center gap-3">
                        <span aria-hidden className="h-2.5 flex-1 rounded-full bg-surface-container"><span className={`block h-2.5 rounded-full ${i === 0 ? "bg-primary" : "bg-tertiary"}`} style={{ width: `${(c.receita / canais[0].receita) * 100}%` }} /></span>
                        <span className="w-24 text-right font-medium tabular-nums">{mil(c.receita)}</span>
                      </span>
                    </td>
                    <td className="py-3.5 pr-4 text-right tabular-nums">{c.pacientes}</td>
                    <td className="py-3.5 pr-4 text-right tabular-nums">{brl(c.porPaciente)}</td>
                    <td className="py-3.5 text-right tabular-nums">{c === maiorRetorno ? <Badge tone="positive">{pct(c.retorno, false)}</Badge> : pct(c.retorno, false)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3 flex items-start gap-2 text-body-sm text-on-surface-variant"><Icon name="info" size={18} />Sem o gasto por canal não dá para calcular o retorno do investimento. Com ele, este quadro mostra o custo por paciente.</p>
          </div>
         </div>
        </section>
      </div>
      <p className="text-body-sm text-on-surface-variant">Base: {CONSULTAS.length} consultas de outubro a dezembro de 2026. Dados e nomes fictícios.</p>
    </div>
  );
}
