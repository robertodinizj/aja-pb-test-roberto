// Formatação pt-BR (sem dados: pode ser usada em componentes cliente).
export const brl = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
export const mil = (n: number) => `R$ ${(n / 1000).toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} mil`;
export const pct = (n: number, sinal = true) =>
  `${sinal && n > 0 ? "+" : ""}${(n * 100).toLocaleString("pt-BR", { maximumFractionDigits: 1, minimumFractionDigits: Math.abs(n) < 0.1 ? 1 : 0 })}%`.replace("-", "−");
export const dataBR = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
export const DIAS_SEMANA = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
export const diaSemana = (iso: string) => DIAS_SEMANA[new Date(iso + "T12:00:00Z").getUTCDay()];
export const brlCentavos = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 2 });
export const DIAS_LONGOS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
export const MESES_CURTOS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
export const somaDias = (iso: string, n: number) => new Date(new Date(iso + "T12:00:00Z").getTime() + n * 864e5).toISOString().slice(0, 10);
/** Telefone fictício (não real), estável por nome, só para a demonstração de contato. */
export const telefoneFicticio = (nome: string) => {
  let h = 0;
  for (const ch of nome) h = (h * 31 + ch.charCodeAt(0)) % 100000000;
  const n = String(90000000 + (h % 9999999)).padStart(8, "0");
  return `(85) 9${n.slice(0, 4)}-${n.slice(4)}`;
};
export const diaDaSemana = (iso: string) => new Date(iso + "T12:00:00Z").getUTCDay();

/** Lê um objeto salvo no navegador e mantém só as entradas válidas (dado local pode estar corrompido ou ter sido editado). */
export function lerLocal<T>(chave: string, valido: (v: unknown) => v is T): Record<string, T> {
  try {
    const bruto: unknown = JSON.parse(localStorage.getItem(chave) ?? "{}");
    if (!bruto || typeof bruto !== "object" || Array.isArray(bruto)) return {};
    return Object.fromEntries(Object.entries(bruto).filter(([k, v]) => /^c\d{4}$/.test(k) && valido(v))) as Record<string, T>;
  } catch {
    return {};
  }
}
/** Grava sem quebrar a tela se o armazenamento estiver cheio ou bloqueado (ex.: navegação privada). */
export function gravarLocal(chave: string, valor: unknown) {
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
  } catch {}
}
