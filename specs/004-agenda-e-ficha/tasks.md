---
description: "Tasks da Agenda e ficha do paciente (reverse)"
---

# Tasks: Agenda e ficha do paciente

**Input**: [spec.md](spec.md), [plan.md](plan.md)
**Depende de**: 001 Phase 2 (`consultasAgenda`, `NUMERO_VISITA`, nomes fictícios).

## Phase 1: Foundational

- [x] T001 `NUMERO_VISITA` e `consultasAgenda()` em `src/lib/metrics.ts` → FR-002 · commit `9275dd7`
- [x] T002 [P] Helpers de data (`somaDias`, `diaDaSemana`, `DIAS_LONGOS`) e `telefoneFicticio` em `src/lib/format.ts` → FR-009

## Phase 2: User Story 1 - Ver o dia por profissional (P1) 🎯 MVP

- [x] T003 [US1] Grade de 3 colunas por profissional com faixa de horário recortada em `src/components/agenda.tsx` → FR-001
- [x] T004 [US1] Cores por situação, selo de visita, contorno âmbar sem pagamento e legenda → FR-002, FR-003
- [x] T005 [US1] Texto `sr-only` com procedimento, situação e pagamento pendente → SC-002

## Phase 3: User Story 3 - Ficha do paciente (P1)

- [x] T006 [US3] `FichaPaciente` lateral com contato, origem, visitas, pago e deve → FR-005, FR-010
- [x] T007 [US3] Próximas consultas e histórico, com estado sem histórico · commit `485cef6`
- [x] T008 [P] [US3] Ligar e WhatsApp com saudação pelo primeiro nome

## Phase 4: User Story 2 - Navegar entre dias (P2)

- [x] T009 [US2] Faixa da semana com contagem, setas, "Hoje" e seletor de data com limites → FR-004

## Phase 5: User Story 4 - Remarcar ou cancelar (P2)

- [x] T010 [US4] Remarcar com data e só horários livres do profissional → FR-006, FR-007
- [x] T011 [US4] Cancelar com confirmação → FR-006
- [x] T012 [US4] Ajustes em `aurora:agenda:v1` validados (`ehAjuste`) e snackbar com Desfazer → FR-008, SC-003

## Phase 6: Lacunas encontradas no reverse

- [ ] T013 Unificar o estado de pagamento: marcar pago em "A receber" deve refletir na ficha e na agenda (hoje são chaves locais separadas) → Edge Cases [precisa de decisão do Roberto]
- [ ] T014 [P] Teste e2e de remarcar e cancelar com Desfazer → SC-001
- [ ] T015 [P] Teste de navegação por teclado na grade e na ficha → SC-002
