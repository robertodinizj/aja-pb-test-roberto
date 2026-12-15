"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import type { ConsultaAgenda } from "@/lib/metrics";
import { brl, dataBR, DIAS_LONGOS, DIAS_SEMANA, MESES_CURTOS, somaDias, diaDaSemana, telefoneFicticio, lerLocal, gravarLocal } from "@/lib/format";
import { Icon } from "./icon";
import { btnClass } from "./ui";

type Ajuste = { data?: string; hora?: string; status?: ConsultaAgenda["status"] };
const CHAVE = "aurora:agenda:v1";
const HORAS = Array.from({ length: 22 }, (_, i) => `${String(8 + Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`);
const LINHA = 34; // px por meia hora
const PROFS = ["Dra. Helena", "Dr. Rafael", "Dra. Bianca"];
const STATUS: Record<ConsultaAgenda["status"], string> = { agendada: "Agendada", realizada: "Realizada", faltou: "Faltou", cancelada: "Cancelada" };

const ehAjuste = (v: unknown): v is Ajuste => {
  if (!v || typeof v !== "object") return false;
  const a = v as Record<string, unknown>;
  return (a.data === undefined || (typeof a.data === "string" && /^2026-\d{2}-\d{2}$/.test(a.data)))
    && (a.hora === undefined || (typeof a.hora === "string" && HORAS.includes(a.hora)))
    && (a.status === undefined || (typeof a.status === "string" && Object.hasOwn(STATUS, a.status)));
};
const maiuscula = (t: string) => t[0].toUpperCase() + t.slice(1);
const inicioSemana = (iso: string) => somaDias(iso, -((diaDaSemana(iso) + 6) % 7)); // segunda
const dataLonga = (iso: string) => `${maiuscula(DIAS_LONGOS[diaDaSemana(iso)])}, ${Number(iso.slice(8, 10))} de ${MESES_CURTOS[Number(iso.slice(5, 7)) - 1]}`;

export function Agenda({ consultas, hoje, min, max }: { consultas: ConsultaAgenda[]; hoje: string; min: string; max: string }) {
  const [dia, setDia] = useState(hoje);
  const [ajustes, setAjustes] = useState<Record<string, Ajuste>>({});
  const [abertaId, setAbertaId] = useState<string | null>(null);
  const [snack, setSnack] = useState<{ texto: string; desfazer: () => void } | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAjustes(lerLocal(CHAVE, ehAjuste));
  }, []);
  const salvar = (novo: Record<string, Ajuste>) => { setAjustes(novo); gravarLocal(CHAVE, novo); };
  useEffect(() => { if (!snack) return; const t = setTimeout(() => setSnack(null), 8000); return () => clearTimeout(t); }, [snack]);

  const todas = useMemo(() => consultas.map((c) => ({ ...c, ...ajustes[c.id] })), [consultas, ajustes]);
  const doDia = todas.filter((c) => c.data === dia);
  const semana = Array.from({ length: 7 }, (_, i) => somaDias(inicioSemana(dia), i));
  const contagem = (d: string) => todas.filter((c) => c.data === d && c.status !== "cancelada").length;
  const ativas = doDia.filter((c) => c.status !== "cancelada");
  const primeiras = ativas.filter((c) => c.visita === 1).length;
  // Mostra só a faixa de horário usada no dia (com folga), para a agenda não ficar vazia.
  const idx = doDia.map((c) => HORAS.indexOf(c.hora)).filter((i) => i >= 0);
  const ini = idx.length ? Math.max(0, Math.min(...idx) - (Math.min(...idx) % 2) - 1) : 0;
  const fim = idx.length ? Math.min(HORAS.length, Math.max(...idx) + 2) : HORAS.length;
  const faixa = HORAS.slice(Math.max(0, ini), fim);
  const aberta = todas.find((c) => c.id === abertaId) ?? null;

  const mudar = (id: string, a: Ajuste, texto: string) => {
    const antes = ajustes;
    salvar({ ...ajustes, [id]: { ...ajustes[id], ...a } });
    setSnack({ texto, desfazer: () => salvar(antes) });
  };

  return (
    <section aria-labelledby="t-agenda" data-camada="Card · Agenda" className="flex flex-col gap-5 rounded-3xl bg-surface-lowest p-5 shadow-soft sm:p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 id="t-agenda" className="font-display text-[1.0625rem] font-medium leading-6">Agenda</h2>
          <p className="text-body-sm text-on-surface-variant" aria-live="polite">
            {dataLonga(dia)} · {ativas.length} consultas{primeiras ? ` · ${primeiras} de primeira vez` : ""}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className={btnClass("tonal", "h-9")} onClick={() => setDia(hoje)} disabled={dia === hoje}>
            <Icon name="today" size={18} />Hoje
          </button>
          <div className="flex rounded-full bg-surface-container">
            <button type="button" aria-label="Semana anterior" className="state-layer flex size-9 items-center justify-center rounded-full disabled:opacity-40" disabled={somaDias(dia, -7) < min} onClick={() => setDia(somaDias(dia, -7))}><Icon name="chevron_left" size={20} /></button>
            <button type="button" aria-label="Próxima semana" className="state-layer flex size-9 items-center justify-center rounded-full disabled:opacity-40" disabled={somaDias(dia, 7) > max} onClick={() => setDia(somaDias(dia, 7))}><Icon name="chevron_right" size={20} /></button>
          </div>
          <label className="flex h-9 items-center gap-2 rounded-full bg-surface-container pl-3 pr-2 text-label-md">
            <Icon name="calendar_month" size={18} />
            <span className="sr-only">Ir para a data</span>
            <input type="date" value={dia} min={min} max={max} onChange={(e) => e.target.value && setDia(e.target.value)} className="bg-transparent text-label-md outline-none" />
          </label>
        </div>
      </header>

      <div role="group" aria-label="Dias da semana" className="grid grid-cols-7 gap-1.5">
        {semana.map((d) => {
          const on = d === dia, n = contagem(d), fora = d < min || d > max;
          return (
            <button key={d} type="button" disabled={fora} aria-pressed={on} onClick={() => setDia(d)}
              className={`state-layer flex flex-col items-center gap-0.5 rounded-2xl py-2 disabled:opacity-30 ${on ? "bg-primary text-on-primary" : d === hoje ? "bg-surface-container" : "bg-surface-low"}`}>
              <span className={`text-label-sm uppercase ${on ? "" : "text-on-surface-variant"}`}>{DIAS_SEMANA[diaDaSemana(d)]}{d === hoje ? " · hoje" : ""}</span>
              <span className="font-display text-title-md font-medium tabular-nums">{Number(d.slice(8, 10))}</span>
              <span className={`text-label-sm ${on ? "" : "text-on-surface-variant"}`}>{n ? `${n} consultas` : "livre"}</span>
            </button>
          );
        })}
      </div>

      {ativas.length === 0 && doDia.length === 0 ? (
        <p className="rounded-2xl bg-surface-low p-6 text-center text-body-md text-on-surface-variant">Nenhuma consulta neste dia.</p>
      ) : (
        <div className="overflow-x-auto">
          <div className="grid min-w-[40rem] grid-cols-[3.5rem_repeat(3,minmax(0,1fr))] gap-x-2">
            <div />
            {PROFS.map((p) => (
              <div key={p} className="flex items-baseline justify-between px-1 pb-2 text-label-lg font-medium">
                {p}<span className="text-label-sm font-normal text-on-surface-variant">{ativas.filter((c) => c.profissional === p).length}</span>
              </div>
            ))}
            <div className="relative" style={{ height: faixa.length * LINHA }} aria-hidden>
              {faixa.map((h, i) => h.endsWith(":00") && (
                <span key={h} className="absolute right-2 translate-y-0.5 text-label-sm text-on-surface-variant tabular-nums" style={{ top: i * LINHA }}>{h}</span>
              ))}
            </div>
            {PROFS.map((p) => {
              const lista = doDia.filter((c) => c.profissional === p).sort((a, b) => a.hora.localeCompare(b.hora));
              return (
                <ul key={p} aria-label={`Consultas de ${p}`} className="relative rounded-2xl bg-surface-low" style={{ height: faixa.length * LINHA }}>
                  {faixa.map((h, i) => h.endsWith(":00") && i > 0 && <li key={h} aria-hidden className="absolute inset-x-0 border-t border-dashed border-surface-highest" style={{ top: i * LINHA }} />)}
                  {lista.map((c) => {
                    const i = faixa.indexOf(c.hora);
                    const mesmos = lista.filter((x) => x.hora === c.hora);
                    const k = mesmos.indexOf(c);
                    const tom = c.status === "cancelada" ? "bg-surface-container text-on-surface-variant line-through [&_.opacity-80]:opacity-100"
                      : c.status === "faltou" ? "bg-error-container text-on-error-container"
                      : c.status === "realizada" ? `bg-surface-lowest text-on-surface ${!c.pago && c.valor > 0 ? "ring-2 ring-inset ring-[#d9a400]" : ""}`
                      : c.visita === 1 ? "bg-success-container text-on-success-container" : "bg-primary text-on-primary";
                    return (
                      <li key={c.id} className="absolute px-1" style={{ top: i * LINHA + 1, height: LINHA - 2, left: `${(k / mesmos.length) * 100}%`, width: `${100 / mesmos.length}%` }}>
                        <button type="button" onClick={() => setAbertaId(c.id)}
                          className={`state-layer flex h-full w-full items-center gap-1.5 overflow-hidden rounded-lg px-2 text-left text-label-md ${tom}`}>
                          <span className="tabular-nums opacity-80">{c.hora}</span>
                          <span className="truncate font-medium">{c.paciente}</span>
                          <span className="hidden truncate opacity-80 xl:inline">· {c.procedimento}</span>
                          <span className="ml-auto shrink-0 rounded-full bg-black/10 px-1.5 text-label-sm">{c.visita === 1 ? "1ª vez" : `${c.visita}ª`}</span>
                          <span className="sr-only">, {c.procedimento}, {STATUS[c.status]}{c.status === "realizada" && !c.pago && c.valor > 0 ? ", pagamento pendente" : ""}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              );
            })}
          </div>
        </div>
      )}

      <ul aria-label="Legenda" className="flex flex-wrap gap-x-4 gap-y-1 text-body-sm text-on-surface-variant">
        <li className="flex items-center gap-1.5"><span aria-hidden className="size-3 rounded bg-primary" />Agendada</li>
        <li className="flex items-center gap-1.5"><span aria-hidden className="size-3 rounded bg-success-container ring-1 ring-success" />Primeira vez</li>
        <li className="flex items-center gap-1.5"><span aria-hidden className="size-3 rounded bg-surface-lowest ring-1 ring-outline" />Realizada</li>
        <li className="flex items-center gap-1.5"><span aria-hidden className="size-3 rounded bg-surface-lowest ring-2 ring-[#d9a400]" />Realizada, sem pagamento</li>
        <li className="flex items-center gap-1.5"><span aria-hidden className="size-3 rounded bg-error-container ring-1 ring-error" />Faltou</li>
        <li className="flex items-center gap-1.5"><span aria-hidden className="size-3 rounded bg-surface-container" />Cancelada</li>
      </ul>

      <FichaPaciente consulta={aberta} todas={todas} hoje={hoje} min={min} max={max} onFechar={() => setAbertaId(null)}
        onRemarcar={(c, data, hora) => { mudar(c.id, { data, hora }, `Consulta de ${c.paciente} remarcada para ${dataBR(data)}, ${hora}.`); setDia(data); }}
        onCancelar={(c) => mudar(c.id, { status: "cancelada" }, `Consulta de ${c.paciente} cancelada. O horário ficou livre.`)} />

      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-4 sm:bottom-6">
        {snack && (
          <div className="pointer-events-auto flex min-h-12 w-full max-w-md items-center gap-3 rounded-2xl bg-inverse-surface pl-5 pr-2 text-inverse-on-surface shadow-lg">
            <p className="flex-1 py-3 text-body-md">{snack.texto}</p>
            <button type="button" className="state-layer h-10 rounded-full px-3 text-label-lg text-inverse-primary" onClick={() => { snack.desfazer(); setSnack(null); }}>Desfazer</button>
          </div>
        )}
      </div>
    </section>
  );
}

type C = ConsultaAgenda;
function FichaPaciente({ consulta, todas, hoje, min, max, onFechar, onRemarcar, onCancelar }: {
  consulta: C | null; todas: C[]; hoje: string; min: string; max: string;
  onFechar: () => void; onRemarcar: (c: C, data: string, hora: string) => void; onCancelar: (c: C) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [modo, setModo] = useState<"ver" | "remarcar" | "cancelar">("ver");
  const [novaData, setNovaData] = useState("");
  const [novaHora, setNovaHora] = useState("");

  useEffect(() => {
    const d = ref.current; if (!d) return;
    if (consulta && !d.open) { d.showModal(); setModo("ver"); setNovaData(consulta.data > hoje ? consulta.data : hoje); setNovaHora(""); }
    if (!consulta && d.open) d.close();
  }, [consulta, hoje]);

  const hist = consulta ? todas.filter((c) => c.paciente === consulta.paciente).sort((a, b) => (b.data + b.hora).localeCompare(a.data + a.hora)) : [];
  const realizadas = hist.filter((c) => c.status === "realizada");
  const pago = realizadas.filter((c) => c.pago).reduce((s, c) => s + c.valor, 0);
  const devendo = realizadas.filter((c) => !c.pago).reduce((s, c) => s + c.valor, 0);
  const proximas = hist.filter((c) => c.status === "agendada" && c.data >= hoje).reverse();
  const origem = [...hist].reverse()[0]?.origem;
  const editavel = consulta?.status === "agendada" && consulta.data >= hoje;
  const ocupados = new Set(todas.filter((c) => consulta && c.data === novaData && c.profissional === consulta.profissional && c.status !== "cancelada" && c.id !== consulta.id).map((c) => c.hora));
  const livres = HORAS.filter((h) => !ocupados.has(h));
  const tel = consulta ? telefoneFicticio(consulta.paciente) : "";

  return (
    <dialog ref={ref} onClose={onFechar} aria-labelledby="ficha-nome"
      className="ml-auto mr-0 h-dvh max-h-dvh w-[min(30rem,100vw)] max-w-none bg-surface p-0 text-on-surface backdrop:bg-black/40 sm:rounded-l-[28px]">
      {consulta && (
        <div className="flex min-h-full flex-col gap-5 p-6">
          <header className="flex items-start gap-3">
            <span aria-hidden className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary font-display text-title-md text-on-primary">
              {consulta.paciente.split(" ").map((p) => p[0]).join("")}
            </span>
            <div className="flex flex-1 flex-col">
              <h2 id="ficha-nome" className="font-display text-title-lg font-medium">{consulta.paciente}</h2>
              <p className="text-body-sm text-on-surface-variant">{tel} · veio por {origem?.toLowerCase()}</p>
            </div>
            <button type="button" aria-label="Fechar" className="state-layer flex size-10 items-center justify-center rounded-full" onClick={() => ref.current?.close()}><Icon name="close" /></button>
          </header>

          <dl className="grid grid-cols-3 gap-2">
            {[["Visitas", String(realizadas.length)], ["Já pagou", brl(pago)], ["Deve", brl(devendo)]].map(([k, v]) => (
              <div key={k} className={`flex flex-col rounded-2xl p-3 ${k === "Deve" && devendo ? "bg-warning-container text-on-warning-container" : "bg-surface-lowest shadow-soft"}`}>
                <dt className="text-label-sm opacity-80">{k}</dt>
                <dd className="font-display text-title-md font-medium tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>

          <section aria-labelledby="ficha-consulta" className="flex flex-col gap-3 rounded-2xl bg-surface-lowest p-4 shadow-soft">
            <h3 id="ficha-consulta" className="text-label-md text-on-surface-variant">Consulta selecionada</h3>
            <p className="font-display text-title-md font-medium">{dataLonga(consulta.data)}, {consulta.hora}</p>
            <p className="text-body-md">{consulta.procedimento} com {consulta.profissional} · {consulta.visita === 1 ? "primeira vez" : `${consulta.visita}ª visita`}{consulta.valor ? ` · ${brl(consulta.valor)}` : ""}</p>
            <p className="text-body-sm text-on-surface-variant">Situação: {STATUS[consulta.status]}{consulta.status === "realizada" && !consulta.pago && consulta.valor ? ", sem pagamento registrado" : ""}</p>

            {editavel && modo === "ver" && (
              <div className="flex flex-wrap gap-2 pt-1">
                <button type="button" className={btnClass("filled")} onClick={() => setModo("remarcar")}><Icon name="event_repeat" size={18} />Remarcar</button>
                <button type="button" className={btnClass("tonal")} onClick={() => setModo("cancelar")}><Icon name="cancel" size={18} />Cancelar consulta</button>
              </div>
            )}
            {editavel && modo === "remarcar" && (
              <form className="flex flex-col gap-3 pt-1" onSubmit={(e) => { e.preventDefault(); if (novaHora) { onRemarcar(consulta, novaData, novaHora); ref.current?.close(); } }}>
                <div className="flex flex-wrap gap-2">
                  <label className="flex flex-1 flex-col gap-1 text-label-md">Nova data
                    <input type="date" required value={novaData} min={hoje > min ? hoje : min} max={max} onChange={(e) => { setNovaData(e.target.value); setNovaHora(""); }} className="h-10 rounded-xl bg-surface-container px-3 text-body-md" />
                  </label>
                  <label className="flex flex-1 flex-col gap-1 text-label-md">Horário livre de {consulta.profissional}
                    <select required value={novaHora} onChange={(e) => setNovaHora(e.target.value)} className="h-10 rounded-xl bg-surface-container px-3 text-body-md">
                      <option value="">Escolha</option>
                      {livres.map((h) => <option key={h} value={h}>{h}</option>)}
                    </select>
                  </label>
                </div>
                <div className="flex gap-2">
                  <button type="submit" className={btnClass("filled")} disabled={!novaHora}><Icon name="check" size={18} />Confirmar</button>
                  <button type="button" className={btnClass("text")} onClick={() => setModo("ver")}>Voltar</button>
                </div>
              </form>
            )}
            {editavel && modo === "cancelar" && (
              <div className="flex flex-col gap-3 rounded-xl bg-error-container p-3 text-on-error-container">
                <p className="text-body-md">Cancelar a consulta de {dataBR(consulta.data)}, {consulta.hora}? O horário fica livre para outro paciente.</p>
                <div className="flex gap-2">
                  <button type="button" className={btnClass("filled", "bg-error")} onClick={() => { onCancelar(consulta); ref.current?.close(); }}>Sim, cancelar</button>
                  <button type="button" className={btnClass("text", "text-on-error-container")} onClick={() => setModo("ver")}>Voltar</button>
                </div>
              </div>
            )}
          </section>

          <div className="flex gap-2">
            <a href={`tel:${tel.replace(/\D/g, "")}`} className={btnClass("tonal", "flex-1")}><Icon name="call" size={18} />Ligar</a>
            <a href={`https://wa.me/?text=${encodeURIComponent(`Olá, ${consulta.paciente.split(" ")[0]}! Aqui é da Clínica Aurora.`)}`} target="_blank" rel="noopener noreferrer" className={btnClass("tonal", "flex-1")}><Icon name="chat" size={18} />WhatsApp<span className="sr-only"> (abre em nova aba)</span></a>
          </div>

          {proximas.length > 0 && (
            <section aria-labelledby="ficha-prox" className="flex flex-col gap-2">
              <h3 id="ficha-prox" className="text-label-lg font-medium">Próximas consultas</h3>
              <ul className="flex flex-col gap-1">{proximas.map((c) => <Linha key={c.id} c={c} />)}</ul>
            </section>
          )}
          <section aria-labelledby="ficha-hist" className="flex flex-col gap-2">
            <h3 id="ficha-hist" className="text-label-lg font-medium">Histórico</h3>
            {hist.some((c) => c.status !== "agendada")
              ? <ul className="flex flex-col gap-1">{hist.filter((c) => c.status !== "agendada").map((c) => <Linha key={c.id} c={c} />)}</ul>
              : <p className="rounded-xl bg-surface-lowest px-3 py-2 text-body-sm text-on-surface-variant">Primeira vez na clínica: ainda sem histórico.</p>}
          </section>
        </div>
      )}
    </dialog>
  );
}

function Linha({ c }: { c: C }) {
  return (
    <li className="flex items-center gap-3 rounded-xl bg-surface-lowest px-3 py-2 text-body-sm">
      <span className="w-20 tabular-nums text-on-surface-variant">{dataBR(c.data)} {c.hora}</span>
      <span className="flex-1">{c.procedimento}</span>
      <span className={`rounded-full px-2 text-label-sm ${c.status === "faltou" ? "bg-error-container text-on-error-container" : c.status === "realizada" && !c.pago && c.valor ? "bg-warning-container text-on-warning-container" : "bg-surface-container text-on-surface-variant"}`}>
        {c.status === "realizada" && !c.pago && c.valor ? "não pago" : STATUS[c.status].toLowerCase()}
      </span>
    </li>
  );
}
