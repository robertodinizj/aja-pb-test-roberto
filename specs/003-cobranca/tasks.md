---
description: "Tasks da Cobrança (reverse)"
---

# Tasks: Cobrança

**Input**: [spec.md](spec.md), [plan.md](plan.md)
**Depende de**: 002 (lista e estado).

## Phase 1: Foundational

- [x] T001 Estado `pendente | cobrado | pago` com `lerLocal`/`gravarLocal` e chave `aurora:cobranca:v2` em `central-cobranca.tsx` e `src/lib/format.ts` → FR-001, FR-007 · commit `2f936c0`
- [x] T002 `Dialog` genérico com `<dialog>.showModal()`, título e Fechar → FR-008
- [x] T003 `marcar()` com snapshot para Desfazer e snackbar de 6 s → FR-005

## Phase 2: User Story 1 - Cobrar um paciente (P1) 🎯 MVP

- [x] T004 [US1] `DialogCobrar`: agrupa consultas, total, próxima consulta → FR-002
- [x] T005 [US1] Mensagem editável com lista de atendimentos e convite ao balcão → FR-003
- [x] T006 [US1] Pix copia e cola de exemplo, "Copiar", "Copiar mensagem" com `role="status"` → FR-004
- [x] T007 [US1] "Abrir no WhatsApp" (`wa.me`, nova aba) marca como cobrado → FR-004, SC-001

## Phase 3: User Story 2 - Marcar pago e desfazer (P1)

- [x] T008 [US2] "Marcar pago" na linha e "Já pagou" no diálogo → FR-005
- [x] T009 [US2] "Desfazer" na linha paga e no snackbar → SC-002

## Phase 4: User Story 3 - Lote acima de 30 dias (P2)

- [x] T010 [US3] Botão com contagem, desabilitado sem itens, e diálogo de confirmação → FR-006

## Phase 5: User Story 4 - Persistência (P3)

- [x] T011 [US4] Validação de chave `c\d{4}` e de valor na leitura; gravação tolerante a falha → SC-003 · commit `2f936c0`

## Phase 6: Lacunas encontradas no reverse

- [ ] T012 Alinhar o lote com o texto: ou preparar uma mensagem por paciente, ou trocar "Vamos preparar a mensagem" por "Vamos registrar a cobrança" → US3 [precisa de decisão do Roberto]
- [ ] T013 "Desfazer" na linha paga deve voltar ao estado anterior (cobrado ou pendente), como o snackbar já faz → US2 cenário 2
- [ ] T014 [P] Teste de `lerLocal` com JSON inválido, array e chaves fora do padrão → SC-003
- [ ] T015 [P] Teste e2e do fluxo Cobrar → WhatsApp → Desfazer → SC-001, SC-002
