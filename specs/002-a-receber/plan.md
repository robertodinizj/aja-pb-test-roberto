# Implementation Plan: A receber (Tela 2)

**Branch**: `002-a-receber` | **Date**: 2026-12-16 (reverse) | **Spec**: [spec.md](./spec.md)

## Summary

`src/app/a-receber/page.tsx` (server) calcula itens, faixas, por profissional e devedores com consulta, e entrega tudo para `CentralCobranca` (cliente), que guarda filtro, ordem e estado de cobrança. As ações de cobrança estão na spec 003.

## Technical Context

Igual ao [plano 001](../001-dashboard-do-mes/plan.md). Estado de cobrança em `localStorage` (`aurora:cobranca:v2`).

## Constitution Check

| Princípio | Como atende |
|---|---|
| II. Cor com significado | Âmbar (`warning`) em toda a tela; faixas de idade do claro ao âmbar forte |
| III. Número honesto | Total em aberto recalcula com pagamentos; o original fica nas faixas |
| IV. Agir no mesmo lugar | Cobrar e marcar pago na própria linha |
| V. Acessível | `aria-pressed` nos filtros, `aria-live` no total, `sr-only` com nome e valor nos botões |

Sem violações.

## Project Structure

```text
src/app/a-receber/page.tsx         # server: monta dados e lê ?cobrar
src/components/central-cobranca.tsx # cliente: cards, filtros, lista, diálogos (003), snackbar
src/lib/metrics.ts                  # aReceber, devedores, FAIXAS, resumoMes
src/lib/format.ts                   # lerLocal / gravarLocal
```

## Fluxo

```text
metrics.aReceber() ─┬─► faixas (soma por FAIXAS)
                    ├─► porProf
devedores() ────────┴─► comConsulta (19), totalPacientes (34)
resumoMes("2026-11").faturamento ─► percentual do topo
?cobrar ─► valida contra devedores ─► abrirPaciente
CentralCobranca: estado {id → pendente|cobrado|pago} ◄─► localStorage
```
