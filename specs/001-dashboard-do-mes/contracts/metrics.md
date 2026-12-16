# Contrato: `src/lib/metrics.ts`

Fonte única dos números. Toda tela consome estas funções; nenhuma tela recalcula regra de negócio por conta própria [Código].

| Export | Assinatura | Garante |
|---|---|---|
| `CONSULTAS` | `Consulta[]` | nomes fictícios aplicados, ordenadas por data+hora |
| `HOJE`, `DIA_HOJE` | `string`, `number` | `2026-12-11`, `11` |
| `MESES` | `["2026-10","2026-11","2026-12"]` | meses da base |
| `mesEmCurso(m)` | `boolean` | `true` só para dezembro |
| `mesAnterior(m)` | `Mes \| null` | `null` para outubro |
| `resumoMes(m, ateDia?)` | `Resumo` | com `ateDia`, recorta os dias 1..ateDia |
| `faturamentoPor(m, campo, ateDia?)` | `Record<string, number>` | só realizadas e pagas |
| `variacao(a, b)` | `number` | `0` quando `b = 0` |
| `novosRecorrentes()` | por mês | só realizadas |
| `taxaRetorno()` | `{ total, voltaram, taxa }` | voltou = ≥ 2 realizadas |
| `canaisDeAquisicao()` | `Canal[]` | ordenado por receita |
| `FAIXAS` | 4 faixas de idade | 0-15, 16-30, 31-60, 60+ |
| `aReceber()` | `ItemAReceber[]` | cópia rasa de lista calculada uma vez |
| `devedores()` | `Devedor[]` | ordenado por valor |
| `consultasAgenda()` | `ConsultaAgenda[]` | inclui `visita` |

## Valores de referência (conferidos em 15/12/2026)

| | Out | Nov | Dez (1–11) |
|---|---|---|---|
| `resumoMes(m).faturamento` | 153.910 | 143.914 | 56.393 |
| `resumoMes(m, 11).faturamento` | 61.869 | 46.517 | 56.393 |
| `resumoMes(m).ticketMedio` | 1.241 | 1.297 | 1.484 |

- `aReceber()`: 42 itens, R$ 64.107; faixas R$ 11.837 (7) · R$ 10.957 (6) · R$ 33.716 (21) · R$ 7.599 (8).
- `devedores()`: 34 pacientes, 19 com `proxima`.
- `resumoMes("2026-12").previsto`: ≈ R$ 170,8 mil (160 agendadas).
