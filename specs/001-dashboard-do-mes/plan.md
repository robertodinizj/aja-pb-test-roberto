# Implementation Plan: Dashboard do mês (Tela 1)

**Branch**: `001-dashboard-do-mes` | **Date**: 2026-12-16 (reverse) | **Spec**: [spec.md](./spec.md)

## Summary

Página server-side (`src/app/page.tsx`) que calcula tudo a partir de `dados.json` via `src/lib/metrics.ts` e renderiza cards M3 neutros num grid de 12 colunas de largura total. O período e a comparação vivem na URL. Só os controles interativos (seletor de período, alternância profissional/procedimento, agenda) são componentes cliente.

## Technical Context

**Language/Version**: TypeScript 5, React 19.3
**Primary Dependencies**: Next.js 16.5 (App Router, `cacheComponents`, `partialPrefetching`), Tailwind CSS 4.3 via `@tailwindcss/turbopack`
**Storage**: nenhum no servidor; `src/data/dados.json` estático. Estado de ações do usuário em `localStorage` (ver 003 e 004)
**Testing**: não há testes automatizados (lacuna, ver tasks). Verificação manual + axe
**Target Platform**: navegador moderno, deploy na Vercel (publica a cada push na `main`)
**Project Type**: aplicação web única (sem backend)
**Performance Goals**: cálculos feitos uma vez por build/render; listas derivadas memorizadas (`A_RECEBER`, `NUMERO_VISITA`)
**Constraints**: CSP só com o próprio domínio; fontes via `next/font`; ícones SVG inline
**Scale/Scope**: 706 consultas, 2 rotas, ~1.800 linhas de TSX/TS

## Constitution Check

| Princípio | Como o plano atende |
|---|---|
| I. A resposta antes da planilha | Card de faturamento com o porquê é o primeiro do grid; lista de consultas fica fora |
| II. Cor só com significado | Tokens `error`/`success`/`warning` só em variação, perda e a receber; resto `surface-*` |
| III. Número honesto | `resumoMes(m, ateDia)` com recorte; previsto separado em `GraficoMeses` |
| IV. Agir no mesmo lugar | "Cobrar agora" e "Cobrar" por paciente levam ao diálogo já aberto |
| V. Acessível | `<table class="sr-only">` nos gráficos, seta + texto, `aria-*` no seletor, foco visível |
| VI. Material 3 | Tokens `--md-sys-color-*` e escala tipográfica M3 em `globals.css`; navigation rail |
| VII. Largura total | `grid-cols-12` sem `max-w` no container; quebras em `lg`, `xl`, `2xl` |
| VIII. Simples | Tudo em `metrics.ts`; sem API |

Sem violações.

## Project Structure

### Documentation

```text
specs/001-dashboard-do-mes/
├── spec.md
├── plan.md
├── research.md        # decisões e alternativas descartadas
├── data-model.md      # entidades compartilhadas com 002–004
├── quickstart.md      # como rodar e conferir
├── contracts/
│   └── metrics.md     # contrato das funções de src/lib/metrics.ts
└── tasks.md
```

### Source Code

```text
src/
├── app/
│   ├── layout.tsx           # fontes, skip link, NavRail, <main>
│   ├── globals.css          # tokens M3, tipografia, state-layer, hachura, foco
│   └── page.tsx             # Tela 1 (este plano)
├── components/
│   ├── periodo.tsx          # SeletorPeriodo (cliente): menu com teclado
│   ├── charts.tsx           # GraficoMeses, BarrasComparadas, Legenda
│   ├── desempenho.tsx       # Profissional × Procedimento (cliente)
│   ├── nav-rail.tsx         # rail ≥ 600 px / barra inferior < 600 px
│   ├── ui.tsx               # Card, Badge, LinkButton, btnClass
│   ├── icon.tsx, icon-paths.ts  # ícones Material inline
│   └── carregando.tsx       # fallback do Suspense
├── lib/
│   ├── metrics.ts           # regras de negócio (fonte única dos números)
│   └── format.ts            # formatação pt-BR e localStorage seguro
└── data/dados.json          # base do desafio
```

**Structure Decision**: projeto único Next.js, regras em `lib/`, telas em `app/`, componentes visuais em `components/`.

## Fluxo de dados

```text
dados.json ──► metrics.ts (CONSULTAS com nomes fictícios, ordenadas)
                 ├─ resumoMes / faturamentoPor / variacao ─► page.tsx (server) ─► cards
                 ├─ aReceber / devedores ──────────────────► card âmbar + "Quem cobrar primeiro"
                 ├─ novosRecorrentes / taxaRetorno / canais ► "Pacientes e canais"
                 └─ consultasAgenda ───────────────────────► <Agenda> (cliente, ver 004)
URL (?mes, ?comparar, ?com) ──► page.tsx decide recorte (ateDia) e mês comparado
```

## Complexity Tracking

Nenhuma violação a justificar.
