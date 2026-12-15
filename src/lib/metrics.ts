// Regras de negócio da Clínica Aurora.
// Faturamento = soma de `valor` das consultas realizadas E pagas (regra do desafio).
import raw from "@/data/dados.json";

export type Status = "realizada" | "agendada" | "cancelada" | "faltou";
export type Consulta = {
  id: string;
  data: string;
  hora: string;
  paciente: string;
  procedimento: string;
  profissional: string;
  valor: number;
  status: Status;
  pago: boolean;
  forma_pagamento: string | null;
  origem: string;
};

// Nomes fictícios no lugar de "Paciente 036": gerados de forma determinística a partir do código.
const PRIMEIROS = ["Ana", "Beatriz", "Camila", "Daniela", "Eduarda", "Fernanda", "Gabriela", "Helena", "Isabela", "Juliana", "Larissa", "Mariana", "Natália", "Olívia", "Patrícia", "Renata", "Sofia", "Tatiane", "Vanessa", "Yasmin", "Bruno", "Carlos", "Diego", "Felipe", "Gustavo", "Henrique", "Igor", "João", "Lucas", "Marcelo", "Rodrigo", "Thiago", "Alice", "Bianca", "Clara", "Elisa", "Flávia", "Lívia", "Luana", "Manuela"];
const SOBRENOMES = ["Albuquerque", "Barbosa", "Cardoso", "Costa", "Duarte", "Fernandes", "Freitas", "Gomes", "Lima", "Macedo", "Martins", "Melo", "Moura", "Nogueira", "Oliveira", "Pereira", "Queiroz", "Ramos", "Ribeiro", "Rocha", "Santana", "Teixeira", "Vieira", "Xavier"];
const NOME_PACIENTE = new Map<string, string>();
{
  const usados = new Set<string>();
  const codigos = [...new Set((raw.consultas as Consulta[]).map((c) => c.paciente))].sort();
  codigos.forEach((cod, i) => {
    let k = 0, nome = "";
    do { const j = i * 37 + k; nome = `${PRIMEIROS[j % PRIMEIROS.length]} ${SOBRENOMES[Math.floor(j / PRIMEIROS.length) % SOBRENOMES.length]}`; k++; } while (usados.has(nome) && k < PRIMEIROS.length * SOBRENOMES.length);
    usados.add(nome);
    NOME_PACIENTE.set(cod, nome);
  });
}
/** Telefone fictício (não real) só para a demonstração de contato. */
export const telefoneFicticio = (nome: string) => {
  let h = 0; for (const ch of nome) h = (h * 31 + ch.charCodeAt(0)) % 100000000;
  const n = String(90000000 + (h % 9999999)).padStart(8, "0");
  return `(85) 9${n.slice(0, 4)}-${n.slice(4)}`;
};

export const CONSULTAS: Consulta[] = (raw.consultas as Consulta[])
  .map((c) => ({ ...c, paciente: NOME_PACIENTE.get(c.paciente) ?? c.paciente }))
  .sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora));

/** "Hoje" nos dados do desafio. */
export const HOJE = raw.hoje as string; // 2026-12-11
export const DIA_HOJE = Number(HOJE.slice(8, 10));

export const MESES = ["2026-10", "2026-11", "2026-12"] as const;
export type Mes = (typeof MESES)[number];
const NOMES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
export const nomeMes = (m: string) => NOMES[Number(m.slice(5, 7)) - 1];
export const NomeMes = (m: string) => nomeMes(m)[0].toUpperCase() + nomeMes(m).slice(1);
export const mesAnterior = (m: Mes): Mes | null => (MESES.indexOf(m) > 0 ? MESES[MESES.indexOf(m) - 1] : null);
/** O mês corrente (dezembro) ainda não acabou. */
export const mesEmCurso = (m: string) => m === HOJE.slice(0, 7);

const mes = (c: Consulta) => c.data.slice(0, 7);
const dia = (c: Consulta) => Number(c.data.slice(8, 10));
const soma = (xs: Consulta[]) => xs.reduce((s, c) => s + c.valor, 0);
const pagas = (xs: Consulta[]) => xs.filter((c) => c.status === "realizada" && c.pago);

export const doMes = (m: string, ateDia?: number) =>
  CONSULTAS.filter((c) => mes(c) === m && (ateDia ? dia(c) <= ateDia : true));

/** Métricas de um mês. Com ateDia, recorta o mesmo período (ex.: 1 a 11). */
export function resumoMes(m: string, ateDia?: number) {
  const x = doMes(m, ateDia);
  const ocorridas = x.filter((c) => c.status !== "agendada");
  const p = pagas(x);
  const faturamento = soma(p);
  const comValor = p.filter((c) => c.valor > 0).length;
  const taxa = (s: Status) => (ocorridas.length ? x.filter((c) => c.status === s).length / ocorridas.length : 0);
  return {
    faturamento,
    realizadas: x.filter((c) => c.status === "realizada").length,
    procedimentosPagos: comValor,
    ticketMedio: comValor ? faturamento / comValor : 0,
    faltas: x.filter((c) => c.status === "faltou").length,
    cancelamentos: x.filter((c) => c.status === "cancelada").length,
    taxaFalta: taxa("faltou"),
    taxaCancelamento: taxa("cancelada"),
    valorPerdido: soma(x.filter((c) => c.status === "faltou" || c.status === "cancelada")),
    previsto: soma(x.filter((c) => c.status === "agendada")),
  };
}
export type Resumo = ReturnType<typeof resumoMes>;

/** Faturamento agrupado (origem, profissional, procedimento). */
export function faturamentoPor(m: string, campo: "origem" | "profissional" | "procedimento", ateDia?: number) {
  const r: Record<string, number> = {};
  for (const c of pagas(doMes(m, ateDia))) r[c[campo]] = (r[c[campo]] ?? 0) + c.valor;
  return r;
}

export const variacao = (atual: number, anterior: number) => (anterior ? (atual - anterior) / anterior : 0);

/** Número da visita de cada consulta (1ª, 2ª...), contando só consultas realizadas antes dela. */
export function numeroDaVisita() {
  const feitas = new Map<string, number>();
  const n = new Map<string, number>();
  for (const c of CONSULTAS) {
    n.set(c.id, (feitas.get(c.paciente) ?? 0) + 1);
    if (c.status === "realizada") feitas.set(c.paciente, (feitas.get(c.paciente) ?? 0) + 1);
  }
  return n;
}

/** Novos x recorrentes por mês (consultas realizadas). A base começa em out/2026. */
export function novosRecorrentes() {
  const vistos = new Set<string>();
  const r: Record<string, { novos: number; recorrentes: number }> = {};
  for (const c of CONSULTAS) {
    if (c.status !== "realizada") continue;
    const k = mes(c);
    r[k] ??= { novos: 0, recorrentes: 0 };
    if (vistos.has(c.paciente)) r[k].recorrentes++;
    else {
      r[k].novos++;
      vistos.add(c.paciente);
    }
  }
  return r;
}

/** Taxa de retorno: pacientes atendidos que voltaram ao menos mais uma vez. */
export function taxaRetorno() {
  const cont = new Map<string, number>();
  for (const c of CONSULTAS) if (c.status === "realizada") cont.set(c.paciente, (cont.get(c.paciente) ?? 0) + 1);
  const total = cont.size;
  const voltaram = [...cont.values()].filter((v) => v >= 2).length;
  return { total, voltaram, taxa: total ? voltaram / total : 0 };
}

/** Canal de aquisição = origem da 1ª consulta realizada do paciente. */
export function canaisDeAquisicao() {
  const primeiro = new Map<string, string>();
  const cont = new Map<string, number>();
  for (const c of CONSULTAS) {
    if (c.status !== "realizada") continue;
    if (!primeiro.has(c.paciente)) primeiro.set(c.paciente, c.origem);
    cont.set(c.paciente, (cont.get(c.paciente) ?? 0) + 1);
  }
  const r: Record<string, { pacientes: number; receita: number; voltaram: number }> = {};
  for (const [p, o] of primeiro) {
    r[o] ??= { pacientes: 0, receita: 0, voltaram: 0 };
    r[o].pacientes++;
    if ((cont.get(p) ?? 0) >= 2) r[o].voltaram++;
  }
  for (const c of pagas(CONSULTAS)) {
    const o = primeiro.get(c.paciente);
    if (o) r[o].receita += c.valor;
  }
  return Object.entries(r)
    .map(([nome, v]) => ({ nome, ...v, porPaciente: v.receita / v.pacientes, retorno: v.voltaram / v.pacientes }))
    .sort((a, b) => b.receita - a.receita);
}

/** Próximas consultas agendadas (a partir de amanhã), com número da visita. */
export function agenda(dias = 7) {
  const n = numeroDaVisita();
  const ini = new Date(HOJE + "T12:00:00Z");
  const fim = new Date(ini.getTime() + dias * 864e5).toISOString().slice(0, 10);
  return CONSULTAS.filter((c) => c.status === "agendada" && c.data > HOJE && c.data <= fim).map((c) => ({
    ...c,
    visita: n.get(c.id) ?? 1,
  }));
}

export type Faixa = "0-15" | "16-30" | "31-60" | "60+";
export const FAIXAS: { id: Faixa; nome: string }[] = [
  { id: "0-15", nome: "0 a 15 dias" },
  { id: "16-30", nome: "16 a 30 dias" },
  { id: "31-60", nome: "31 a 60 dias" },
  { id: "60+", nome: "Mais de 60 dias" },
];

/** Tela 2: consultas realizadas e não pagas, com idade e próxima consulta do paciente. */
export function aReceber() {
  const h = new Date(HOJE).getTime();
  const proxima = new Map<string, Consulta>();
  for (const c of CONSULTAS) if (c.status === "agendada" && c.data > HOJE && !proxima.has(c.paciente)) proxima.set(c.paciente, c);
  return CONSULTAS.filter((c) => c.status === "realizada" && !c.pago && c.valor > 0)
    .map((c) => {
      const dias = Math.round((h - new Date(c.data).getTime()) / 864e5);
      const faixa: Faixa = dias <= 15 ? "0-15" : dias <= 30 ? "16-30" : dias <= 60 ? "31-60" : "60+";
      const prox = proxima.get(c.paciente);
      return { ...c, dias, faixa, proximaConsulta: prox ? { data: prox.data, hora: prox.hora, profissional: prox.profissional } : null };
    })
    .sort((a, b) => b.valor - a.valor || b.dias - a.dias);
}
export type ItemAReceber = ReturnType<typeof aReceber>[number];

/** Agrupa a dívida por paciente (para "quem cobrar primeiro"). */
export function devedores() {
  const r = new Map<string, { paciente: string; valor: number; consultas: number; maisAntiga: number; proxima: ItemAReceber["proximaConsulta"] }>();
  for (const i of aReceber()) {
    const d = r.get(i.paciente) ?? { paciente: i.paciente, valor: 0, consultas: 0, maisAntiga: 0, proxima: i.proximaConsulta };
    d.valor += i.valor;
    d.consultas++;
    d.maisAntiga = Math.max(d.maisAntiga, i.dias);
    r.set(i.paciente, d);
  }
  return [...r.values()].sort((a, b) => b.valor - a.valor);
}

export { brl, mil, pct, dataBR, diaSemana, brlCentavos } from "./format";


/** Consultas no formato que a agenda (cliente) usa, com o número da visita. */
export function consultasAgenda() {
  const n = numeroDaVisita();
  return CONSULTAS.map((c) => ({ id: c.id, data: c.data, hora: c.hora, paciente: c.paciente, procedimento: c.procedimento, profissional: c.profissional, valor: c.valor, status: c.status, pago: c.pago, origem: c.origem, visita: n.get(c.id) ?? 1 }));
}
export type ConsultaAgenda = ReturnType<typeof consultasAgenda>[number];
