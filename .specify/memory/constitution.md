# Constituição · Clínica Aurora (Desafio Product Builder AJA)

> Reverse engineering do projeto em Spec-Driven Development, no formato do [GitHub Spec Kit](https://github.com/github/spec-kit).
> Autor do produto: **Roberto Diniz**. Documento extraído em 16/12/2026 a partir do código, do LEIA-ME e das decisões registradas durante o desafio.

## Como ler a origem de cada regra

Toda regra desta constituição e das specs traz uma marca de origem, porque no reverse a spec tende a descrever o que o código faz, e não o que deveria fazer:

| Marca | Significa |
|---|---|
| **[Roberto]** | Decisão de produto ou de design tomada pelo Roberto. O código segue essa decisão, e não o contrário. |
| **[Desafio]** | Regra imposta pelo enunciado do desafio (dados, regra de faturamento, entrega). |
| **[Código]** | Comportamento inferido do código, sem decisão explícita registrada. Pode ser revisto sem ferir a intenção do produto. |

## Princípios

### I. A resposta antes da planilha [Roberto]
A dona da clínica quer entender o mês em 1 minuto. Cada tela abre com a resposta (quanto, quanto mudou, por quê) e só depois mostra o detalhe. Listas completas e filtros avançados ficam fora do dashboard.

### II. Cor só com significado [Roberto]
A base é neutra (fundo `#f3f3f1`, cards brancos sem borda, raio 24 px, sombra suave, botões e seleção pretos). A cor aparece só quando carrega sentido:
- **vermelho** = queda ou perda;
- **verde** = alta ou ganho;
- **âmbar** = dinheiro a receber (atenção, nunca erro).
Uma notícia ruim nunca é verde. O primeiro visual (bordas, fundo verde, cor-semente `#00696D`) foi rejeitado pelo Roberto em 15/12/2026.

### III. Número honesto [Desafio] [Roberto]
- Faturamento = soma de `valor` das consultas **realizadas e pagas** [Desafio].
- O não pago não some do número: vira o problema da Tela 2 [Roberto].
- Um mês em curso só se compara no **mesmo recorte de dias** (1 a 11), para não mostrar uma queda falsa [Roberto].
- Receita prevista (consultas agendadas) aparece separada e hachurada, nunca somada ao faturado [Roberto].

### IV. Agir no mesmo lugar em que se vê [Roberto]
Quem vê o problema resolve ali: cobrar (WhatsApp + Pix), marcar como pago, remarcar e cancelar acontecem na própria tela, sempre com **Desfazer**.

### V. Acessível por padrão (WCAG 2.x AA) [Roberto]
- 0 violações no axe.
- Variação sempre com seta **e** texto, nunca só cor.
- Navegação completa por teclado, foco visível, `prefers-reduced-motion` respeitado.
- Todo gráfico tem tabela equivalente para leitor de tela.

### VI. Material Design 3 como sistema [Roberto]
Tokens M3 (`--md-sys-color-*`, escala tipográfica M3), Outfit para números e títulos, Poppins para texto. Navegação por **navigation rail** (≥ 600 px) e **navigation bar** inferior no celular. Estrutura pensada pelos planos de Garrett, heurísticas de Nielsen e princípios de Gestalt.

### VII. Largura total, responsivo [Roberto]
1440 px é a referência do Figma, mas o layout ocupa a largura toda até 2560 px (o Roberto usa telas 1080p e 2K), sem coluna centralizada. Há versão para celular, embora o rascunho inicial dissesse "mobile fora do escopo": vale o pedido de responsivo.

### VIII. Simples e sem backend [Código] [Roberto]
- Os dados vêm de um JSON estático; os cálculos vivem num só lugar (`src/lib/metrics.ts`) [Código].
- Envio de mensagens e pagamentos são simulados e salvos no navegador (`localStorage`) [Roberto].
- Nomes de pacientes são fictícios e determinísticos [Roberto].

## Restrições

- **Stack** [Desafio]: Next.js + Tailwind, entrega em Figma (leitura) + GitHub + Vercel + LEIA-ME.
- **Dados** [Desafio]: 706 consultas de out a dez/2026, 178 pacientes, 3 profissionais, "hoje" = 11/12/2026. Avaliação e Retorno têm valor 0.
- **Fora do escopo** [Roberto]: despesas e lucro (não existem nos dados), login, multiusuário, CRM completo, envio real de mensagens e pagamentos.
- **Segurança** [Código]: CSP restrita ao próprio domínio, fontes via `next/font`, ícones inline, dados locais validados antes de usar.

## Fluxo de trabalho

1. Toda mudança de comportamento começa pela spec da funcionalidade (`specs/NNN-*/spec.md`).
2. Cálculo novo entra em `src/lib/metrics.ts` com o número conferido contra `dados.json`.
3. Toda tela nova passa pelo checklist: cor com significado, seta + texto, teclado, axe sem violações, 390 px e 2560 px.
4. Decisões de produto são do Roberto e ficam marcadas como **[Roberto]**.

## Governança

Esta constituição prevalece sobre as specs. Uma mudança em princípio exige registrar o motivo e quem decidiu. Mudanças marcadas **[Código]** podem ser revistas livremente; as marcadas **[Roberto]** só com a concordância dele.

**Versão**: 1.0.0 | **Ratificada**: 2026-12-16 (reverse) | **Última alteração**: 2026-12-16
