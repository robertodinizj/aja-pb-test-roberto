# Data Model

Entidades compartilhadas por todas as funcionalidades. Fonte: `src/data/dados.json` e `src/lib/metrics.ts`.

## Consulta [Desafio]

| Campo | Tipo | Regra |
|---|---|---|
| `id` | `"c0001"`… | único; formato `c\d{4}` (usado para validar o `localStorage`) |
| `data` | ISO `YYYY-MM-DD` | out a dez/2026 |
| `hora` | `HH:MM` | 08:00 a 18:30, de 30 em 30 min |
| `paciente` | string | no JSON vem "Paciente 036"; na app vira nome fictício determinístico [Roberto] |
| `procedimento` | string | Avaliação e Retorno têm valor 0 [Desafio] |
| `profissional` | `Dra. Helena` \| `Dr. Rafael` \| `Dra. Bianca` | |
| `valor` | número (R$) | |
| `status` | `realizada` \| `agendada` \| `cancelada` \| `faltou` | |
| `pago` | boolean | |
| `forma_pagamento` | string \| null | |
| `origem` | `Indicação` \| `Instagram` \| `Google` \| `WhatsApp` \| `Tráfego pago` | |

"Hoje" = `dados.json.hoje` = 2026-12-11 [Desafio].

## Derivadas

### ResumoMes (`resumoMes(mes, ateDia?)`)
- `faturamento` = Σ valor das realizadas e pagas [Desafio]
- `procedimentosPagos` = nº de realizadas e pagas com valor > 0 [Código]
- `ticketMedio` = faturamento / procedimentosPagos [Código]
- `realizadas`, `faltas`, `cancelamentos`
- `taxaFalta`, `taxaCancelamento` = contagem / consultas não agendadas [Código]
- `valorPerdido` = Σ valor de faltas + cancelamentos
- `previsto` = Σ valor das agendadas

### ItemAReceber (`aReceber()`)
Consulta realizada, não paga e com valor > 0, mais:
- `dias` = dias desde a consulta até hoje
- `faixa` = `0-15` \| `16-30` \| `31-60` \| `60+` [Roberto]
- `proximaConsulta` = 1ª consulta agendada do paciente depois de hoje, ou `null`
Ordem: maior valor, depois mais antiga.

### Devedor (`devedores()`)
Agrupa ItemAReceber por paciente: `valor`, `consultas`, `maisAntiga` (dias), `proxima`. Ordem: maior valor.

### Canal (`canaisDeAquisicao()`)
Por origem da 1ª consulta realizada do paciente [Roberto]: `pacientes`, `receita` (pagas, todo o período), `voltaram` (≥ 2 realizadas), `porPaciente`, `retorno`.

### ConsultaAgenda (`consultasAgenda()`)
Consulta + `visita` = nº da visita (1ª, 2ª…), contando só realizadas anteriores [Roberto].

## Estado local do navegador [Roberto: simulado, sem backend]

| Chave | Conteúdo | Dono |
|---|---|---|
| `aurora:cobranca:v2` | `{ [id]: "pendente" \| "cobrado" \| "pago" }` | 003 |
| `aurora:agenda:v1` | `{ [id]: { data?, hora?, status? } }` | 004 |

Leitura via `lerLocal` descarta chaves fora de `c\d{4}` e valores inválidos [Código].
