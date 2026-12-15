# Clínica Aurora · Desafio Product Builder (AJA)

Por **Roberto Diniz**. Duas telas para a Dra. Helena: entender o mês em 1 minuto e agir sobre o maior problema achado nos dados.

**Links:** [Vercel](https://aja-pb-test-roberto.vercel.app) · [Figma](https://www.figma.com/design/aLuvqS5xWVgnYies0Qrybw) · [GitHub](https://github.com/robertodinizj/aja-pb-test-roberto)

## O problema que escolhi
A Helena tem **R$ 64,1 mil em consultas já realizadas e não pagas**: 42 atendimentos de 34 pacientes, sem forma de pagamento registrada. Isso equivale a 45% do faturamento de novembro, e R$ 41,3 mil estão parados há mais de 30 dias.

Priorizei por **valor em jogo × certeza × facilidade de agir**:
- **Valor:** é o maior número isolado da base.
- **Certeza:** é serviço já entregue, com produto já aplicado. Faltas e cancelamentos (cerca de R$ 55 mil por mês) são receita possível, mas nem todo horário vazio viraria dinheiro.
- **Ação imediata:** dá para cobrar hoje, da própria tela. E 19 dos 34 devedores já têm consulta marcada, então dá para cobrar no balcão.

Faltas ficam como próximo passo (confirmação automática na véspera).

## Decisões no dashboard
- O topo responde à pergunta dela ("novembro foi mais fraco?") no formato de extrato de banco: **R$ 143.914,00, ↘ −6,5% vs outubro**, com setas e etiquetas curtas no lugar de texto. A leitura **volume × ticket** vem junto: ela atendeu 10% menos, mas o ticket subiu 4,5%. O problema é volume, não preço.
- O porquê está no gráfico por origem: a receita por **Indicação caiu 55%** (R$ 58,6 mil → R$ 26,5 mil).
- Período padrão: "Novembro (último mês fechado)". O período de visualização fica no topo; a comparação fica dentro do card que compara (**"Comparar com"**), e aceita **qualquer outro mês**, inteiro ou no mesmo recorte de dias. Com mais histórico, o mesmo seletor recebe "mesmo mês do ano passado" e intervalos personalizados; a base começa em outubro/2026, por isso ainda não há ano anterior. Mês em curso só se compara no **mesmo período (1 a 11)**: comparar um mês parcial com um mês cheio daria uma queda falsa.
- Faturamento segue a regra do desafio (realizadas e pagas). O não pago virou alerta em **âmbar (atenção, não erro)** que leva à Tela 2.
- Abaixo da dobra: agenda do dia por profissional (qualquer data, com o número da visita de cada paciente). Cada consulta abre a ficha do paciente, com remarcar e cancelar em dois cliques. Também: taxa de retorno (72%) e o melhor canal de aquisição (Instagram, pela origem da primeira consulta). Os nomes dos pacientes são fictícios, gerados a partir dos códigos do dados.json.
- Ficaram de fora de propósito: lista completa de consultas, filtros avançados e login. **Despesas e lucro líquido** não existem nos dados; com eles (e o gasto por canal) o dashboard passa a mostrar lucro e custo por paciente.

## Design
- Base Material Design 3 com paleta neutra: a cor só aparece quando carrega significado (vermelho = queda, verde = alta, âmbar = dinheiro a receber). Valores em dinheiro no formato de extrato bancário. Outfit nos títulos e números, Poppins no texto.
- Estrutura pelos 5 planos de Garrett, heurísticas de Nielsen e Gestalt documentadas no [documento de UX](https://claude.ai/artifact/WVp9ebbeXcz71FCHp2B1Gc).
- Responsivo: 1440 px de referência, navigation rail no desktop e barra inferior no celular.
- Acessibilidade (WCAG 2.x AA): contraste conferido, variação sempre com seta + texto, foco visível, gráficos com tabela equivalente para leitor de tela, diálogos nativos e "Pular para o conteúdo". Auditoria automática com axe-core: 0 violações.

## Como usei IA
[REVISAR ANTES DE ENVIAR: descreva com suas palavras.]
Usei o Claude (Anthropic) como par de trabalho, decidindo cada etapa: ele conferiu os números do rascunho contra o dados.json, gerou a paleta M3, montou o documento de UX, os componentes no Figma, exportou as telas em SVG com camadas nomeadas e escreveu o código Next.js. As decisões de problema, design system, cores, navegação, escopo e o que ficou de fora foram minhas.

## Rodar localmente
```bash
npm install
npm run dev
```
Next.js 16 (App Router) + Tailwind CSS 4. Os cálculos estão em `src/lib/metrics.ts`. Ações de cobrança são simuladas (sem envio real, Pix de exemplo) e o estado fica no navegador.
