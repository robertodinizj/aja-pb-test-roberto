# Research: decisões e alternativas

Registro das decisões que moldaram o produto, com quem decidiu. Extraído do LEIA-ME, de `especificacao.md` e do histórico do desafio.

## D1. Qual é o "maior problema" da Tela 2 [Roberto]
- **Decisão**: dinheiro a receber (R$ 64,1 mil, 45% do faturamento de novembro).
- **Por quê**: maior valor com maior certeza e ação imediata. É serviço já entregue, com custo já pago.
- **Alternativa descartada**: faltas e cancelamentos (~R$ 54 mil/mês). Vale mais no papel, mas nem todo horário vazio vira receita. Fica como próximo passo (confirmação automática na véspera).

## D2. Linguagem visual [Roberto]
- **Decisão**: base neutra, cards sem borda, raio 24 px, sombra suave, botões pretos; cor só com significado.
- **Alternativa descartada**: primeiro visual M3 com cor-semente `#00696D`, bordas e fundo verde, rejeitado em 15/12/2026.
- **Referências**: dashboards estilo Dribbble com cards suaves, pílulas e barras hachuradas para previsto; painel.robertodnz.com para layout.

## D3. A receber em âmbar, não vermelho [Roberto]
- **Decisão**: `warning #735c00` / container âmbar. Dinheiro a receber pede atenção, não é erro.

## D4. Comparação de mês em curso [Roberto]
- **Decisão**: dezembro só se compara no mesmo recorte (1 a 11). "Comparar com" aceita qualquer mês da base.
- **Futuro**: "mesmo mês do ano passado" e intervalos livres quando houver histórico.

## D5. Navegação [Roberto]
- **Decisão**: navigation rail M3 (≥ 600 px) e barra inferior no celular, com contador âmbar de consultas a receber.

## D6. Layout de largura total [Roberto]
- **Decisão**: grid ocupa a tela toda até 2560 px; fontes menores; topo estilo extrato de banco.

## D7. Agenda por dia e por profissional [Roberto]
- **Decisão**: um dia por vez, uma coluna por profissional, com ficha do paciente (remarcar/cancelar) e número da visita.

## D8. Nomes fictícios [Roberto]
- **Decisão**: trocar "Paciente 036" por nomes fictícios gerados de forma determinística a partir do código.

## D9. Fora do escopo [Roberto]
- Despesas e lucro (não existem nos dados), envio real e pagamentos (simulados no navegador), login e multiusuário.

## D10. Urgência de cobrança [Código]
- **Implementado**: `valor × (1 + dias / 30)` no card "Quem cobrar primeiro".
- **Observação**: a intenção (valor e tempo parado) é do Roberto; o peso de 30 dias é escolha de implementação, sem decisão registrada.
