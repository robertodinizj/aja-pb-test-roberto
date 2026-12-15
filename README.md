# Clínica Aurora · Desafio Product Builder (AJA)

Por **Roberto Diniz** · [Vercel](https://aja-pb-test-roberto.vercel.app) · [Figma](https://www.figma.com/design/aLuvqS5xWVgnYies0Qrybw) · [GitHub](https://github.com/robertodinizj/aja-pb-test-roberto) · [Documento de UX](https://claude.ai/artifact/WVp9ebbeXcz71FCHp2B1Gc)

Duas telas para a Dra. Helena: **entender o mês em 1 minuto** e **agir sobre o maior problema** encontrado nos dados.

## Resumo
- **Tela 1 (dashboard):** novembro faturou **R$ 143.914, ↘ 6,5% vs outubro**. A queda veio da indicação (↓ R$ 32,1 mil). Ela atendeu menos, mas cada atendimento rendeu mais: o problema é volume, não preço.
- **Tela 2 (a receber):** **R$ 64,1 mil em consultas já feitas e não pagas**. A tela mostra quem cobrar primeiro e deixa cobrar ali mesmo.

## Como trabalhei
Tomei uma decisão em cada etapa antes de seguir para a próxima.

1. **Entender a pergunta.** A Helena "sente que novembro foi mais fraco, mas não sabe por quê" e quer "saber o que fazer". Então a Tela 1 precisa responder *se* caiu e *por quê*, e a Tela 2 precisa levar a uma ação.
2. **Conferir os dados.** Recalculei todos os números do meu rascunho direto do `dados.json` (706 consultas, hoje = 11/12/2026). Usei a regra do desafio: faturamento = valor das consultas realizadas **e** pagas.
3. **Escolher o problema.** Comparei os candidatos por **valor em jogo × certeza × facilidade de agir**:
   | Candidato | Valor | Certeza | Ação hoje |
   |---|---|---|---|
   | Consultas realizadas e não pagas | R$ 64,1 mil | Alta: serviço já entregue | Sim: cobrar |
   | Faltas e cancelamentos | ~R$ 55 mil/mês | Baixa: nem todo horário vazio vira receita | Parcial |
   | Queda da indicação | R$ 32,1 mil no mês | Média | Longo prazo |

   O dinheiro a receber ganhou: equivale a 45% do faturamento de novembro, R$ 41,3 mil estão parados há mais de 30 dias, e 19 dos 34 pacientes já têm consulta marcada (dá para cobrar no balcão).
4. **Estruturar pelos 5 planos de Garrett** (estratégia, escopo, estrutura, esqueleto e superfície), registrados no documento de UX, com as heurísticas de Nielsen e as leis da Gestalt aplicadas a cada bloco.
5. **Design system.** Usei a base do Material Design 3: grid, estados, foco e componentes. Outfit nos títulos e números, Poppins no texto.
6. **Iterar o visual com referências.** A primeira versão usava um tema verde-azulado e cards com borda. Troquei por uma **paleta neutra, em que a cor só aparece quando tem significado**: vermelho = queda, verde = alta e âmbar = dinheiro a receber (atenção, não erro). Também troquei a frase longa do topo por números no **formato de extrato bancário**, com setas e porcentagens em destaque.
7. **Codar e testar.** Testei cada versão em 1440 px (referência), 1920, 2560 e 390 px, com auditoria automática de acessibilidade e os fluxos de cobrar, remarcar e desfazer feitos de ponta a ponta.

## Tela 1: o dashboard
A ordem é proposital: **primeiro o mês, depois o que fazer, depois o operacional.**
- **Topo:** o seletor de período é a única coisa no cabeçalho. O padrão é "Novembro, último mês fechado".
- **Faturamento em formato de extrato:** valor, variação, procedimentos pagos, ticket médio e consultas. Logo abaixo vêm etiquetas curtas com o porquê.
- **Comparar com:** fica dentro do card que compara e aceita **qualquer outro mês da base**, inteiro ou no mesmo recorte de dias. Um mês em curso só se compara no mesmo período (1 a 11), porque comparar um mês parcial com um mês cheio daria uma queda falsa. Com mais histórico, o mesmo seletor recebe "mesmo mês do ano passado" e intervalos livres. A base começa em outubro de 2026, então ainda não existe ano anterior.
- **A receber:** card em âmbar com atalho para a Tela 2.
- **Gráficos:** faturamento por mês (dezembro com o realizado e o previsto das consultas marcadas) e faturamento por origem do paciente.
- **Quem cobrar primeiro:** ordenado por valor e tempo parado, com selo de dias que escurece depois de 30 e de 60 dias.
- **Quem e o que faturou:** um único card que alterna entre profissional e procedimento.
- **Horários perdidos:** "R$ 55,0 mil deixaram de entrar", com faltas e cancelamentos explicados em palavras.
- **Agenda:** o dia por profissional, para qualquer data. Mostra o número da visita (1ª vez, 2ª, 3ª...). Cada consulta abre a ficha do paciente, com **remarcar** (só em horários livres) e **cancelar**, e dá para desfazer.
- **Retorno e canais:** taxa de retorno (72%), novos × recorrentes e o melhor canal de aquisição (Instagram), calculado pela origem da primeira consulta de cada paciente.

## Tela 2: a receber
- **Total em aberto em formato de extrato.** A porcentagem do faturamento é recalculada quando algo é marcado como pago.
- **Cobrar no balcão:** os 19 pacientes que já têm consulta marcada.
- **Idade da dívida** por faixa (0–15, 16–30, 31–60 e mais de 60 dias) e por profissional.
- **Lista com filtros e ordenação.** Cada consulta tem as ações **Cobrar** e **Marcar pago**.
- **Cobrar** abre uma mensagem de WhatsApp editável e um Pix copia e cola de exemplo. Existe também "Cobrar todos acima de 30 dias", com confirmação. Toda ação pode ser desfeita.

## Acessibilidade (WCAG 2.x AA)
- **Contraste** conferido em todos os pares de cor.
- **Variação sempre com seta e texto**, nunca só com cor.
- **Teclado:** foco visível de 3 px e link "Pular para o conteúdo".
- **Gráficos** com tabela equivalente para leitor de tela.
- **Diálogos e avisos:** diálogos nativos e avisos em `aria-live`.
- **Resultado:** auditoria com axe-core, 0 violações nas duas telas.

## Responsivo
1440 px é a referência. O layout ocupa a largura toda em telas grandes. No computador a navegação fica num trilho lateral, e no celular vira uma barra inferior.

## O que ficou de fora, e por quê
- **Despesas e lucro líquido:** não existem nos dados. Com eles, e com o gasto de cada canal, o dashboard passa a mostrar lucro e custo por paciente.
- **Login, envio real de mensagens e pagamentos:** cobrança, remarcação e cancelamento são simulados e ficam salvos no navegador.
- **Nomes dos pacientes:** são fictícios, gerados a partir dos códigos do `dados.json`.
- **Próximo passo sugerido:** confirmação automática na véspera, para reduzir faltas.

## Como usei IA
[REVISAR: escreva com suas palavras.] Usei o Claude como par de trabalho, com uma decisão minha em cada etapa. Ele conferiu os números do rascunho contra o `dados.json`, montou o documento de UX, escreveu o código (Next.js 16 + Tailwind CSS 4) e gerou as telas em SVG com camadas nomeadas para o Figma. As escolhas de problema, design system, cores, navegação, escopo e o que ficou de fora foram minhas, assim como as rodadas de ajuste a partir das referências visuais.

## Rodar localmente
```bash
npm install
npm run dev
```
Os cálculos estão em `src/lib/metrics.ts`.
