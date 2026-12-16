# Implementation Plan: Cobrança

**Branch**: `003-cobranca` | **Date**: 2026-12-16 (reverse) | **Spec**: [spec.md](./spec.md)

## Summary

Tudo no cliente, dentro de `src/components/central-cobranca.tsx`: estado `Record<id, Estado>` persistido em `localStorage`, função `marcar(ids, novo, msg)` que guarda o estado anterior para o "Desfazer", e dois diálogos (`DialogCobrar` e confirmação de lote) sobre um `Dialog` genérico com `<dialog>.showModal()`.

## Technical Context

Igual ao [plano 001](../001-dashboard-do-mes/plan.md). Sem API: `wa.me` para o envio e `navigator.clipboard` para copiar.

## Constitution Check

| Princípio | Como atende |
|---|---|
| IV. Agir no mesmo lugar | Diálogo abre por cima da lista; `?cobrar=` abre direto do dashboard |
| V. Acessível | `<dialog>` nativo, `aria-labelledby`, `role="status"` para cópia, `aria-live` no snackbar |
| VIII. Simples | `localStorage` com `lerLocal`/`gravarLocal` seguros; grava só depois de ler |

Sem violações.

## Decisões de implementação [Código]

- A 1ª gravação é pulada (`primeiraGravacao`) para não sobrescrever o que estava salvo antes da leitura.
- O snackbar some em 6 s.
- O Pix é uma string EMV de exemplo com o valor total.
