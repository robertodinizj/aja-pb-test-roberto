# Clínica Aurora · Desafio Product Builder (AJA)

Por **Roberto Diniz** · [Vercel](https://aja-pb-test-roberto.vercel.app) · [Figma](https://www.figma.com/design/aLuvqS5xWVgnYies0Qrybw) · [GitHub](https://github.com/robertodinizj/aja-pb-test-roberto)

## Por que este problema
A Helena tem **R$ 64,1 mil em consultas já realizadas e não pagas** (42 consultas, 34 pacientes): 45% do faturamento de novembro, e R$ 41,3 mil parados há mais de 30 dias. Escolhi pelo **valor em jogo × certeza × facilidade de agir**. É serviço já entregue, então o dinheiro é certo. E dá para cobrar hoje, na própria tela: 19 desses pacientes já têm consulta marcada. Faltas e cancelamentos (cerca de R$ 55 mil por mês) ficam como próximo passo, porque nem todo horário vazio viraria receita.

## O dashboard
A ordem é proposital: primeiro o mês, depois o que fazer, depois o operacional. O topo responde à dúvida dela em formato de extrato: **novembro fez R$ 143.914, ↘ 6,5% vs outubro**. A queda veio da indicação (↓ R$ 32,1 mil), e o ticket subiu: o problema é volume, não preço. A comparação aceita **qualquer mês da base**, inteiro ou no mesmo recorte de dias. Com mais histórico, o mesmo seletor recebe "mesmo mês do ano passado". Despesas e lucro não existem nos dados.

## Como usei IA
[REVISAR: escreva com suas palavras.] Usei o Claude como par de trabalho, com uma decisão minha em cada etapa: conferir os números, documentar a UX, gerar as telas em SVG para o Figma e escrever o código (Next.js 16 + Tailwind 4).

## Rodar localmente
```bash
npm install
npm run dev
```
Os cálculos estão em `src/lib/metrics.ts`. Cobrança, remarcação e cancelamento são simulados e ficam salvos no navegador. Nomes de pacientes são fictícios.
