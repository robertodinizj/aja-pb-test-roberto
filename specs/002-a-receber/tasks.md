---
description: "Tasks da tela A receber (reverse)"
---

# Tasks: A receber (Tela 2)

**Input**: [spec.md](spec.md), [plan.md](plan.md)
**Depende de**: 001 Phase 2 (fundação, `metrics.ts`).

## Phase 1: Foundational

- [x] T001 `aReceber()` com `dias`, `faixa` e `proximaConsulta`, calculado uma vez, em `src/lib/metrics.ts` → FR-001, FR-004, FR-006 · commit `09642e8`
- [x] T002 [P] `devedores()` agrupado por paciente → FR-007
- [x] T003 [P] `FAIXAS` (0–15, 16–30, 31–60, +60) → FR-004
- [x] T004 Página server `src/app/a-receber/page.tsx` com Suspense e leitura de `?cobrar` → FR-008

## Phase 2: User Story 1 - Ver quanto está parado (P1) 🎯 MVP

- [x] T005 [US1] Card âmbar "Em aberto de consultas já feitas" com extrato, % de novembro e 4 métricas em `src/components/central-cobranca.tsx` → FR-002, FR-003 · commit `0eef0b2`
- [x] T006 [US1] Total com `aria-live` recalculado a partir do estado → US1 cenário 2

## Phase 3: User Story 2 - Encontrar quem cobrar (P1)

- [x] T007 [US2] Lista com dias, paciente, selo de consulta, situação, valor e ações → FR-006, FR-009
- [x] T008 [US2] Filtros em chips (`aria-pressed`) e ordenação por valor/antiguidade → FR-005
- [x] T009 [US2] Pagas no fim, esmaecidas, com Desfazer → US2 cenário 4

## Phase 4: User Story 3 - Cobrar no balcão (P2)

- [x] T010 [US3] Card "Cobrar no balcão" com 19 de 34 e botão que filtra e rola → FR-007

## Phase 5: User Story 4 - Idade e origem da dívida (P2)

- [x] T011 [P] [US4] Barra de idade proporcional com legenda por faixa → FR-004
- [x] T012 [P] [US4] Barras por profissional em âmbar

## Phase 6: Polish

- [x] T013 Contador âmbar de consultas a receber na navegação (`nav-rail.tsx`)
- [x] T014 Visual neutro da Tela 2 · commit `0eef0b2`
- [ ] T015 Estado vazio para filtro sem resultados ("Nenhuma consulta nesta faixa") → Edge Cases
- [ ] T016 [P] Teste unitário de `aReceber()` e `devedores()` contra SC-001
- [ ] T017 [P] Teste e2e: filtro, ordenação e `?cobrar=` → SC-002, SC-003
