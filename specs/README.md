# Specs · Clínica Aurora

Reverse engineering do site do desafio AJA em **Spec-Driven Development**, no formato do [GitHub Spec Kit](https://github.com/github/spec-kit). Produto de **Roberto Diniz**.

As specs foram extraídas do código já pronto (`main`, commit `2f936c0`), do LEIA-ME e das decisões registradas durante o desafio. Os princípios que valem para tudo estão na [constituição](../.specify/memory/constitution.md).

## Funcionalidades

| # | Funcionalidade | Rota | Spec | Plano | Tasks |
|---|---|---|---|---|---|
| 001 | Dashboard do mês (Tela 1) | `/` | [spec](001-dashboard-do-mes/spec.md) | [plan](001-dashboard-do-mes/plan.md) | [tasks](001-dashboard-do-mes/tasks.md) |
| 002 | A receber (Tela 2) | `/a-receber` | [spec](002-a-receber/spec.md) | [plan](002-a-receber/plan.md) | [tasks](002-a-receber/tasks.md) |
| 003 | Cobrança | `/a-receber` (diálogos) | [spec](003-cobranca/spec.md) | [plan](003-cobranca/plan.md) | [tasks](003-cobranca/tasks.md) |
| 004 | Agenda e ficha do paciente | `/` (seção Pacientes) | [spec](004-agenda-e-ficha/spec.md) | [plan](004-agenda-e-ficha/plan.md) | [tasks](004-agenda-e-ficha/tasks.md) |

A 001 também guarda o que é compartilhado por todas: [modelo de dados](001-dashboard-do-mes/data-model.md), [contrato das métricas](001-dashboard-do-mes/contracts/metrics.md), [pesquisa e decisões](001-dashboard-do-mes/research.md) e [quickstart](001-dashboard-do-mes/quickstart.md).

## Marcas de origem

| Marca | Significa |
|---|---|
| **[Roberto]** | Decisão de produto ou design do Roberto. |
| **[Desafio]** | Regra do enunciado do desafio. |
| **[Código]** | Comportamento inferido do código, sem decisão registrada. Pode ser revisto. |

## Sobre as tasks

Como é um reverse, as tasks já feitas aparecem marcadas `[x]`, com o arquivo e os requisitos (FR) e critérios (SC) que atendem. As tasks `[ ]` são lacunas encontradas durante o reverse: nada foi alterado no código.
