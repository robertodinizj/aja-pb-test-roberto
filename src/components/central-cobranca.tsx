"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { brl, dataBR, diaSemana, mil, type Faixa, type ItemAReceber } from "@/lib/metrics";
import { Icon } from "./icon";
import { Badge, btnClass } from "./ui";

type Estado = "pendente" | "cobrado" | "pago";
type Ordem = "valor" | "idade";
const CHAVE = "aurora:cobranca:v1";

const FAIXA_COR: Record<Faixa, string> = {
  "0-15": "bg-primary-container",
  "16-30": "bg-secondary-container",
  "31-60": "bg-warning-container",
  "60+": "bg-warning",
};

export function CentralCobranca({ itens, faixas, porProf, comConsulta, totalPacientes, abrirPaciente }: {
  itens: ItemAReceber[];
  faixas: { id: Faixa; nome: string; valor: number; qtd: number }[];
  porProf: [string, { valor: number; qtd: number }][];
  comConsulta: number;
  totalPacientes: number;
  abrirPaciente: string | null;
}) {
  const [estado, setEstado] = useState<Record<string, Estado>>({});
  const [filtro, setFiltro] = useState<Faixa | "consulta" | null>(null);
  const [ordem, setOrdem] = useState<Ordem>("valor");
  const [cobrando, setCobrando] = useState<string | null>(null); // paciente
  const [confirmarLote, setConfirmarLote] = useState(false);
  const [snack, setSnack] = useState<{ msg: string; desfazer?: () => void } | null>(null);

  // Persistência local (protótipo, sem backend)
  useEffect(() => {
    try {
      const s = localStorage.getItem(CHAVE);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (s) setEstado(JSON.parse(s));
    } catch {}
    if (abrirPaciente) setCobrando(abrirPaciente);
  }, [abrirPaciente]);
  useEffect(() => {
    localStorage.setItem(CHAVE, JSON.stringify(estado));
  }, [estado]);
  useEffect(() => {
    if (!snack) return;
    const t = setTimeout(() => setSnack(null), 6000);
    return () => clearTimeout(t);
  }, [snack]);

  const st = (id: string): Estado => estado[id] ?? "pendente";
  const abertos = itens.filter((i) => st(i.id) !== "pago");
  const totalAberto = abertos.reduce((s, i) => s + i.valor, 0);
  const recebido = itens.filter((i) => st(i.id) === "pago").reduce((s, i) => s + i.valor, 0);
  const lote = abertos.filter((i) => i.dias > 30 && st(i.id) === "pendente");
  const totalGeral = itens.reduce((s, i) => s + i.valor, 0);

  const visiveis = useMemo(() => {
    const x = itens.filter((i) => (filtro === null ? true : filtro === "consulta" ? !!i.proximaConsulta : i.faixa === filtro));
    return [...x].sort((a, b) => {
      const pa = st(a.id) === "pago" ? 1 : 0, pb = st(b.id) === "pago" ? 1 : 0;
      if (pa !== pb) return pa - pb;
      return ordem === "valor" ? b.valor - a.valor || b.dias - a.dias : b.dias - a.dias || b.valor - a.valor;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itens, filtro, ordem, estado]);

  function marcar(ids: string[], novo: Estado, msg: string) {
    const antes = Object.fromEntries(ids.map((id) => [id, st(id)]));
    setEstado((e) => ({ ...e, ...Object.fromEntries(ids.map((id) => [id, novo])) }));
    setSnack({ msg, desfazer: () => setEstado((e) => ({ ...e, ...antes })) });
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className={btnClass("filled")} disabled={!lote.length} onClick={() => setConfirmarLote(true)}>
          <Icon name="done_all" size={18} />
          Cobrar todos acima de 30 dias ({lote.length})
        </button>
        {recebido > 0 && (
          <p className="text-body-md text-on-surface-variant" role="status">
            Já marcado como pago: <strong className="text-on-surface">{brl(recebido)}</strong> · em aberto: {brl(totalAberto)}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <section aria-labelledby="t-idade" className="flex flex-col gap-4 rounded-xl border border-outline-variant bg-surface-lowest p-5 sm:p-6 xl:col-span-8">
          <h2 id="t-idade" className="font-display text-title-md font-semibold">Há quanto tempo o dinheiro está parado</h2>
          <div aria-hidden className="flex h-4 overflow-hidden rounded-full">
            {faixas.map((f) => <div key={f.id} className={FAIXA_COR[f.id]} style={{ width: `${(f.valor / totalGeral) * 100}%` }} />)}
          </div>
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {faixas.map((f) => (
              <li key={f.id} className="flex flex-col gap-0.5">
                <span className="flex items-center gap-1.5 text-body-sm text-on-surface-variant"><span aria-hidden className={`size-3 rounded-[3px] ${FAIXA_COR[f.id]}`} />{f.nome}</span>
                <span className="font-display text-title-lg font-semibold tabular-nums">{mil(f.valor)}</span>
                <span className="text-body-sm text-on-surface-variant">{f.qtd} consultas</span>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="t-prof" className="flex flex-col gap-3 rounded-xl border border-outline-variant bg-surface-lowest p-5 sm:p-6 xl:col-span-4">
          <h2 id="t-prof" className="font-display text-title-md font-semibold">Por profissional</h2>
          <ul className="flex flex-col gap-3">
            {porProf.map(([n, v]) => (
              <li key={n} className="flex flex-col gap-1">
                <span className="flex justify-between text-label-lg"><span>{n}</span><span className="tabular-nums">{brl(v.valor)}</span></span>
                <div aria-hidden className="h-2 rounded-full bg-surface-container"><div className="h-2 rounded-full bg-warning" style={{ width: `${(v.valor / porProf[0][1].valor) * 100}%` }} /></div>
                <span className="text-body-sm text-on-surface-variant">{v.qtd} consultas</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="flex items-start gap-3 rounded-xl bg-tertiary-container p-4 text-on-tertiary-container sm:items-center" aria-label="Dica">
        <Icon name="lightbulb" />
        <p className="flex-1 text-body-md">
          <strong>{comConsulta} dos {totalPacientes} pacientes</strong> já têm consulta marcada. Dá para cobrar no balcão, antes do atendimento.
        </p>
        <button type="button" className={btnClass("text", "text-on-tertiary-container")} onClick={() => setFiltro("consulta")}>Ver esses pacientes</button>
      </section>

      <section aria-labelledby="t-lista" className="flex flex-col gap-4 rounded-xl border border-outline-variant bg-surface-lowest p-4 sm:p-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <h2 id="t-lista" className="font-display text-title-md font-semibold">Consultas a cobrar <span className="font-normal text-on-surface-variant">({visiveis.length})</span></h2>
          <label className="flex items-center gap-2 text-body-md">
            Ordenar por
            <select value={ordem} onChange={(e) => setOrdem(e.target.value as Ordem)} className="h-10 rounded border border-outline bg-surface-lowest px-3">
              <option value="valor">Maior valor</option>
              <option value="idade">Mais antigas</option>
            </select>
          </label>
        </div>
        <div role="group" aria-label="Filtrar" className="flex flex-wrap gap-2">
          {[{ id: null, nome: "Todas" }, ...FILTROS].map((f) => {
            const on = filtro === f.id;
            return (
              <button key={String(f.id)} type="button" aria-pressed={on} onClick={() => setFiltro(f.id as typeof filtro)}
                className={`state-layer inline-flex h-8 items-center gap-2 rounded-lg text-label-lg ${on ? "bg-secondary-container pl-2 pr-4 text-on-secondary-container" : "border border-outline-variant px-4 text-on-surface-variant"}`}>
                {on && <Icon name="check" size={18} />}
                {f.nome}
              </button>
            );
          })}
        </div>

        <ul className="flex flex-col divide-y divide-outline-variant">
          {visiveis.map((i) => {
            const s = st(i.id);
            return (
              <li key={i.id} className={`grid grid-cols-1 gap-3 py-4 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_7rem_auto] md:items-center ${s === "pago" ? "opacity-60" : ""}`}>
                <div className="flex min-w-0 flex-col gap-1">
                  <span className="flex flex-wrap items-center gap-2 text-label-lg">
                    {i.paciente}
                    {i.proximaConsulta && <Badge tone="info" icon="event">Consulta {diaSemana(i.proximaConsulta.data)} {dataBR(i.proximaConsulta.data)}, {i.proximaConsulta.hora}</Badge>}
                  </span>
                  <span className="text-body-sm text-on-surface-variant">{i.procedimento} · {i.profissional} · atendido em {dataBR(i.data)}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={i.dias > 30 ? "attention" : "neutral"} icon="schedule">Há {i.dias} dias</Badge>
                  {s === "cobrado" && <Badge tone="positive" icon="send">Cobrado</Badge>}
                  {s === "pago" && <Badge tone="positive" icon="check">Pago</Badge>}
                </div>
                <span className="font-display text-title-md font-semibold tabular-nums md:text-right">{brl(i.valor)}</span>
                <div className="flex gap-1 md:justify-end">
                  {s !== "pago" ? (
                    <>
                      <button type="button" className={btnClass("tonal")} onClick={() => setCobrando(i.paciente)}>
                        <Icon name="send" size={18} />Cobrar<span className="sr-only"> {i.paciente}, {brl(i.valor)}</span>
                      </button>
                      <button type="button" className={btnClass("text")} onClick={() => marcar([i.id], "pago", `${i.paciente}: ${brl(i.valor)} marcado como pago.`)}>
                        Marcar pago<span className="sr-only"> {i.paciente}, {brl(i.valor)}</span>
                      </button>
                    </>
                  ) : (
                    <button type="button" className={btnClass("text")} onClick={() => setEstado((e) => ({ ...e, [i.id]: "pendente" }))}>
                      <Icon name="undo" size={18} />Desfazer<span className="sr-only"> pagamento de {i.paciente}</span>
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {cobrando && (
        <DialogCobrar
          paciente={cobrando}
          itens={itens.filter((i) => i.paciente === cobrando && st(i.id) !== "pago")}
          onFechar={() => setCobrando(null)}
          onCobrado={(ids) => { marcar(ids, "cobrado", `Cobrança de ${cobrando} registrada.`); setCobrando(null); }}
          onPago={(ids) => { marcar(ids, "pago", `${cobrando} marcado como pago.`); setCobrando(null); }}
        />
      )}
      {confirmarLote && (
        <Dialog titulo="Cobrar todos acima de 30 dias?" onFechar={() => setConfirmarLote(false)}>
          <p className="text-body-md text-on-surface-variant">
            Vamos preparar a mensagem de cobrança para <strong className="text-on-surface">{new Set(lote.map((i) => i.paciente)).size} pacientes</strong>,
            somando <strong className="text-on-surface">{brl(lote.reduce((s, i) => s + i.valor, 0))}</strong> em {lote.length} consultas. Elas ficam marcadas como “Cobrado”.
          </p>
          <div className="flex justify-end gap-2">
            <button type="button" className={btnClass("text")} onClick={() => setConfirmarLote(false)}>Cancelar</button>
            <button type="button" className={btnClass("filled")} onClick={() => { marcar(lote.map((i) => i.id), "cobrado", `${lote.length} cobranças registradas.`); setConfirmarLote(false); }}>
              Cobrar {lote.length} consultas
            </button>
          </div>
        </Dialog>
      )}

      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-4 sm:bottom-6">
        {snack && (
          <div className="pointer-events-auto flex min-h-12 w-full max-w-md items-center gap-3 rounded bg-inverse-surface pl-4 pr-2 text-inverse-on-surface shadow-lg">
            <span className="flex-1 py-3 text-body-md">{snack.msg}</span>
            {snack.desfazer && (
              <button type="button" className="state-layer h-10 rounded px-3 text-label-lg text-inverse-primary" onClick={() => { snack.desfazer?.(); setSnack(null); }}>Desfazer</button>
            )}
          </div>
        )}
      </div>
    </>
  );
}

const FILTROS: { id: Faixa | "consulta"; nome: string }[] = [
  { id: "consulta", nome: "Tem consulta marcada" },
  { id: "0-15", nome: "0 a 15 dias" },
  { id: "16-30", nome: "16 a 30 dias" },
  { id: "31-60", nome: "31 a 60 dias" },
  { id: "60+", nome: "Mais de 60 dias" },
];

function Dialog({ titulo, children, onFechar }: { titulo: string; children: React.ReactNode; onFechar: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);
  return (
    <dialog ref={ref} onClose={onFechar} aria-labelledby="dlg-titulo"
      className="m-auto w-[min(36rem,calc(100vw-2rem))] rounded-[28px] bg-surface-high p-6 text-on-surface backdrop:bg-black/40">
      <div className="flex flex-col gap-4">
        <div className="flex items-start gap-2">
          <h2 id="dlg-titulo" className="flex-1 font-display text-headline-sm font-medium">{titulo}</h2>
          <button type="button" aria-label="Fechar" className="state-layer flex size-10 items-center justify-center rounded-full" onClick={onFechar}><Icon name="close" /></button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

function DialogCobrar({ paciente, itens, onFechar, onCobrado, onPago }: {
  paciente: string; itens: ItemAReceber[]; onFechar: () => void; onCobrado: (ids: string[]) => void; onPago: (ids: string[]) => void;
}) {
  const total = itens.reduce((s, i) => s + i.valor, 0);
  const pix = `00020126580014BR.GOV.BCB.PIX0136aurora-exemplo-chave-pix5204000053039865406${total.toFixed(2)}5802BR5915CLINICA AURORA6009SAO PAULO`;
  const prox = itens.find((i) => i.proximaConsulta)?.proximaConsulta;
  const lista = itens.map((i) => `• ${i.procedimento} em ${dataBR(i.data)}: ${brl(i.valor)}`).join("\n");
  const [msg, setMsg] = useState(
    `Olá! Aqui é da Clínica Aurora. Notamos que ${itens.length > 1 ? "os atendimentos abaixo ainda estão" : "o atendimento abaixo ainda está"} sem pagamento registrado:\n${lista}\nTotal: ${brl(total)}.\n\nVocê pode pagar pelo Pix copia e cola que segue${prox ? ` ou no balcão, na sua próxima consulta (${dataBR(prox.data)}, ${prox.hora})` : ""}. Qualquer dúvida, é só responder. Obrigada!`,
  );
  const [copiado, setCopiado] = useState<string | null>(null);
  const copiar = async (t: string, o: string) => { try { await navigator.clipboard.writeText(t); setCopiado(o); } catch { setCopiado(null); } };
  const ids = itens.map((i) => i.id);
  if (!itens.length) return <Dialog titulo={`Cobrar ${paciente}`} onFechar={onFechar}><p className="text-body-md">Nada em aberto para este paciente.</p></Dialog>;
  return (
    <Dialog titulo={`Cobrar ${paciente}`} onFechar={onFechar}>
      <p className="text-body-md text-on-surface-variant">{itens.length} {itens.length > 1 ? "consultas" : "consulta"} · <strong className="text-on-surface">{brl(total)}</strong>{prox ? ` · próxima consulta ${diaSemana(prox.data)} ${dataBR(prox.data)}` : ""}</p>
      <label className="flex flex-col gap-1 text-body-sm text-on-surface-variant">
        Mensagem de WhatsApp (pode editar)
        <textarea value={msg} onChange={(e) => setMsg(e.target.value)} rows={9} className="rounded border border-outline bg-surface-lowest p-3 text-body-md text-on-surface" />
      </label>
      <div className="flex flex-col gap-1">
        <span className="text-body-sm text-on-surface-variant">Pix copia e cola (exemplo, sem chave real)</span>
        <div className="flex items-center gap-2 rounded border border-outline-variant bg-surface-lowest p-2">
          <Icon name="qr_code" className="text-on-surface-variant" />
          <code className="min-w-0 flex-1 truncate text-body-sm">{pix}</code>
          <button type="button" className={btnClass("text")} onClick={() => copiar(pix, "pix")}><Icon name="content_copy" size={18} />Copiar</button>
        </div>
      </div>
      <p role="status" className="min-h-5 text-body-sm text-primary">{copiado === "pix" ? "Pix copiado." : copiado === "msg" ? "Mensagem copiada." : ""}</p>
      <div className="flex flex-wrap justify-end gap-2">
        <button type="button" className={btnClass("text")} onClick={() => onPago(ids)}>Já pagou</button>
        <button type="button" className={btnClass("outlined")} onClick={() => copiar(`${msg}\n\nPix: ${pix}`, "msg")}><Icon name="content_copy" size={18} />Copiar mensagem</button>
        <a className={btnClass("filled")} href={`https://wa.me/?text=${encodeURIComponent(`${msg}\n\nPix: ${pix}`)}`} target="_blank" rel="noopener noreferrer" onClick={() => onCobrado(ids)}>
          <Icon name="chat" size={18} />Abrir no WhatsApp<span className="sr-only"> (abre em nova aba)</span>
        </a>
      </div>
    </Dialog>
  );
}
