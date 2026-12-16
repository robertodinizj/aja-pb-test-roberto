# Implementation Plan: Agenda e ficha do paciente

**Branch**: `004-agenda-e-ficha` | **Date**: 2026-12-16 (reverse) | **Spec**: [spec.md](./spec.md)

## Summary

Componente cliente `src/components/agenda.tsx`, renderizado no fim do dashboard (`page.tsx`, seção "Pacientes e canais"). Recebe `consultasAgenda()` do servidor e aplica por cima os ajustes do usuário salvos em `localStorage`. A grade posiciona cada consulta por índice de meia hora (34 px por linha). `FichaPaciente` é um `<dialog>` lateral.

## Technical Context

Igual ao [plano 001](../001-dashboard-do-mes/plan.md). Estado: `dia`, `ajustes`, `abertaId`, `snack`.

## Constitution Check

| Princípio | Como atende |
|---|---|
| II. Cor com significado | Verde = primeira vez (bom), vermelho = faltou, âmbar = sem pagamento |
| IV. Agir no mesmo lugar | Remarcar/cancelar na ficha, sem sair do dashboard |
| V. Acessível | `aria-pressed` nos dias, `aria-live` no resumo do dia, `sr-only` com situação |
| VII. Largura total | Agenda ocupa 12 colunas até `2xl`, depois 8 |

Sem violações.

## Decisões de implementação [Código]

- A grade recorta a faixa de horário usada no dia, com uma linha de folga, para não ficar vazia.
- `ajustes` é aplicado com spread por id: `{ ...consulta, ...ajustes[id] }`.
- O snackbar da agenda some em 8 s (o da cobrança, em 6 s).
