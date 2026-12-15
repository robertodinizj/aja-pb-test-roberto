# Clínica Aurora · Desafio Product Builder (AJA)

Por **Roberto Diniz** · [Vercel](https://aja-pb-test-roberto.vercel.app) · [Figma](https://www.figma.com/design/aLuvqS5xWVgnYies0Qrybw) · [GitHub](https://github.com/robertodinizj/aja-pb-test-roberto)

## Tela 1: o mês em 1 minuto
Novembro faturou **R$ 143.914, ↘ 6,5% vs outubro**. A queda veio da indicação (↓ R$ 32,1 mil): menos atendimentos, ticket maior. O problema é volume, não preço.
O topo mostra o faturamento em formato de extrato, com o porquê logo abaixo. Em seguida vêm o que fazer (a receber, quem cobrar primeiro) e depois o operacional (agenda, horários perdidos, retorno e canais).
**Comparar com** aceita qualquer mês da base, inteiro ou no mesmo recorte de dias. Um mês em curso só se compara no mesmo período, para não mostrar uma queda falsa. Com mais histórico, o mesmo seletor recebe "mesmo mês do ano passado" e intervalos livres.

## Tela 2: o maior problema
São **R$ 64,1 mil em consultas já feitas e não pagas**, 45% do faturamento de novembro. Escolhi esse problema porque ele tem o maior valor com a maior certeza e dá para agir hoje. Faltas valem mais no papel, mas nem todo horário vazio vira receita.
A tela ordena quem cobrar primeiro e destaca os 19 pacientes que já têm consulta marcada, que podem ser cobrados no balcão. A cobrança é feita ali mesmo (WhatsApp + Pix), e dá para marcar como pago e desfazer.

## Decisões
- **Material Design 3**, com Outfit e Poppins.
- **Base neutra**: a cor só aparece com significado. Vermelho = queda, verde = alta, âmbar = a receber (atenção, não erro).
- **Estrutura** pelos planos de Garrett, Nielsen e Gestalt.
- **WCAG AA**: 0 violações no axe, variação sempre com seta e texto, navegação por teclado e tabela equivalente nos gráficos.
- **Telas**: 1440 px é a referência, com layout de largura total até 2560 px e versão para celular.

## Fora do escopo
- **Despesas e lucro**: não existem nos dados.
- **Envio real e pagamentos**: são simulados e salvos no navegador.
- **Nomes dos pacientes**: são fictícios.

## Como usei IA
Usei o Claude como copiloto em todo o teste e a IA do Figma para organizar as telas e montar um design system base.

Analisei o desafio, levei minhas propostas ao Claude e iteramos até chegar na versão final. Primeiro organizei a informação, depois o visual, sempre a partir de referências que eu trouxe. As decisões foram minhas: qual problema atacar, o que priorizar, a linguagem visual e o que ficou fora do escopo. Quando o resultado não seguia minhas definições, eu corrigia. Por exemplo, rejeitei o primeiro visual e troquei por uma base neutra, com cor só quando tem significado.

Para construir, usei o Claude Code (Next.js + Tailwind 4) e o Figma MCP para desenhar as primeiras telas no Figma.

## Rodar
`npm install && npm run dev`. Os cálculos estão em `src/lib/metrics.ts`.
