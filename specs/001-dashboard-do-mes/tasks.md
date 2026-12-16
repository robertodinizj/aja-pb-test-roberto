---
description: "Tasks do Dashboard do mês (reverse: já implementadas, salvo lacunas)"
---

# Tasks: Dashboard do mês (Tela 1)

**Input**: [spec.md](spec.md), [plan.md](plan.md), [data-model.md](data-model.md), [contracts/metrics.md](contracts/metrics.md)
**Tests**: o projeto não tem testes automatizados. As lacunas estão na fase final.

## Format: `[ID] [P?] [Story] Descrição → requisitos atendidos`

- `[x]` feito (com commit de referência quando há); `[ ]` lacuna encontrada no reverse.

## Phase 1: Setup

- [x] T001 Criar app Next.js + Tailwind 4 com Turbopack (`package.json`, `next.config.ts`) · commit `060c8e7`
- [x] T002 [P] Política de segurança: CSP, `nosniff`, `X-Frame-Options`, HSTS em `next.config.ts` · commit `2f936c0`
- [x] T003 [P] Importar `dados.json` do desafio em `src/data/`

## Phase 2: Foundational (bloqueia todas as funcionalidades)

- [x] T004 Tokens M3 neutros, escala tipográfica, `state-layer`, `hachura`, foco visível e `prefers-reduced-motion` em `src/app/globals.css` → Princípios II, V, VI · commits `09642e8`, `b6e4b44`
- [x] T005 [P] Outfit + Poppins via `next/font` e skip link em `src/app/layout.tsx` → Princípios V, VI
- [x] T006 [P] Navigation rail ≥ 600 px e barra inferior < 600 px com contador âmbar em `src/components/nav-rail.tsx` → Princípio VI, VII
- [x] T007 [P] `Card`, `Badge`, `LinkButton`, `btnClass` em `src/components/ui.tsx` e ícones inline em `icon.tsx`
- [x] T008 Modelo `Consulta`, nomes fictícios determinísticos e `CONSULTAS` ordenadas em `src/lib/metrics.ts` → data-model · commit `9275dd7`
- [x] T009 `resumoMes`, `faturamentoPor`, `variacao` com recorte `ateDia` em `src/lib/metrics.ts` → FR-002, FR-006, FR-011, FR-012
- [x] T010 [P] Formatação pt-BR (`brl`, `mil`, `pct` com sinal "−") em `src/lib/format.ts` → FR-014

**Checkpoint**: números de referência batem (contracts/metrics.md).

## Phase 3: User Story 1 - Entender o mês em 1 minuto (P1) 🎯 MVP

- [x] T011 [US1] Card "Faturado em …" no formato extrato, pílula de variação vermelha/verde com seta em `src/app/page.tsx` → FR-003, FR-014 · commit `9275dd7`
- [x] T012 [US1] Métricas procedimentos pagos, ticket médio, consultas realizadas e mês comparado com setas → FR-011, FR-014
- [x] T013 [US1] Pílulas do porquê (volume × ticket, origem que mais caiu e subiu) → FR-004
- [x] T014 [US1] Padrão novembro × outubro quando a URL não traz período → FR-001

## Phase 4: User Story 2 - Saber o que fazer agora (P1)

- [x] T015 [US2] Card âmbar "A receber de consultas já feitas" com +30 dias, pacientes e "Cobrar agora" → FR-007
- [x] T016 [US2] `devedores()` e "Quem cobrar primeiro" com urgência `valor × (1 + dias/30)`, top 6, "volta dia X" → FR-008
- [x] T017 [US2] Link "Cobrar" para `/a-receber?cobrar=<nome>` → US2 cenário 3

## Phase 5: User Story 3 - Comparar com qualquer mês (P2)

- [x] T018 [US3] `SeletorPeriodo` com menu, ↑/↓, Esc e retorno de foco em `src/components/periodo.tsx` → US3 cenário 4
- [x] T019 [US3] Estado na URL (`?mes`, `?comparar`, `?com`) com validação e fallback → FR-015, Edge Cases · commit `44e941a`
- [x] T020 [US3] "Comparar com" dentro do card, só mesmo período quando há mês em curso → FR-005, FR-006 · commit `98615e4`

## Phase 6: User Story 4 - Tendência e origem (P2)

- [x] T021 [P] [US4] `GraficoMeses` com previsto hachurado e tabela `sr-only` em `src/components/charts.tsx` → FR-009, FR-010
- [x] T022 [P] [US4] `BarrasComparadas` e `Legenda` em `src/components/charts.tsx` → FR-010
- [x] T023 [US4] Cards "Faturamento por mês" e "De onde veio o dinheiro" em `page.tsx`

## Phase 7: User Story 5 - Quem faturou e horários perdidos (P3)

- [x] T024 [US5] Alternância Profissional/Procedimento em `src/components/desempenho.tsx`
- [x] T025 [US5] Card "Horários perdidos" com valor perdido em vermelho, taxas e dica → FR-012

## Phase 8: User Story 6 - Pacientes e canais (P3)

- [x] T026 [P] [US6] `novosRecorrentes`, `taxaRetorno`, `canaisDeAquisicao` em `metrics.ts` → FR-013
- [x] T027 [US6] Cards "Taxa de retorno" e "De onde vêm os melhores pacientes" com tabela acessível em `page.tsx`

## Phase 9: Polish

- [x] T028 Grid de largura total até 2560 px e versão celular → SC-004 · commit `9275dd7`
- [x] T029 Nomes de camada (`data-camada`) para exportar SVG ao Figma · commit `babd561`
- [x] T030 Revisão de segurança e otimização (listas calculadas uma vez) · commit `2f936c0`
- [ ] T031 [P] Testes unitários de `metrics.ts` contra os valores de referência (contracts/metrics.md) → SC-001
- [ ] T032 [P] Teste de acessibilidade automatizado (axe via Playwright) em `/` → SC-003
- [ ] T033 [P] Teste visual em 390, 1440 e 2560 px → SC-004
- [ ] T034 Tirar `MESES` e `ORDEM_ORIGEM` do código e derivar da base, para aceitar meses novos sem mudar código [Código]
