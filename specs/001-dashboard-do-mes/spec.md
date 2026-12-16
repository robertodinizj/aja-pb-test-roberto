# Feature Specification: Dashboard do mês (Tela 1)

**Feature Branch**: `001-dashboard-do-mes`
**Created**: 2026-12-16 (reverse do código em produção)
**Status**: Implementado
**Autor do produto**: Roberto Diniz
**Input**: Desafio AJA: "a dona da clínica quer entender o mês em 1 minuto: o mês foi mais fraco? por quê?"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Entender o mês em 1 minuto (Priority: P1)

A dona da clínica abre o site e vê, no topo, quanto faturou no último mês fechado, quanto isso mudou em relação ao mês anterior e por quê, sem precisar ler gráfico nenhum.

**Why this priority**: é a pergunta central do desafio [Desafio]. O formato de extrato de banco, com o porquê logo abaixo, é decisão do Roberto [Roberto].

**Independent Test**: abrir `/` sem parâmetros e ler o card "Faturado em novembro".

**Acceptance Scenarios**:

1. **Given** o site aberto sem parâmetros, **When** a página carrega, **Then** o período é novembro (último mês fechado) comparado a outubro.
2. **Given** novembro × outubro, **When** o card de faturamento aparece, **Then** mostra R$ 143.914,00, a pílula vermelha "↘ −6,5% · −R$ 9.996 vs outubro" e as métricas procedimentos pagos, ticket médio, consultas realizadas e o faturamento de outubro.
3. **Given** a mesma tela, **When** a leitura do porquê aparece, **Then** há as pílulas "Menos atendimentos ↓, cada um rendeu mais ↑", "Indicação ↓ R$ 32,1 mil" e a origem que mais subiu (Instagram ↑).

---

### User Story 2 - Saber o que fazer agora (Priority: P1)

Logo ao lado do faturamento, ela vê quanto dinheiro de consultas já feitas está parado e quem cobrar primeiro, com um botão que leva direto à cobrança.

**Why this priority**: transforma o dashboard em ação e é a porta de entrada da Tela 2 [Roberto].

**Independent Test**: clicar em "Cobrar agora" no card âmbar e chegar em `/a-receber`; clicar em "Cobrar" num paciente da lista "Quem cobrar primeiro" e ver o diálogo de cobrança daquele paciente aberto.

**Acceptance Scenarios**:

1. **Given** qualquer período selecionado, **When** o card "A receber de consultas já feitas" aparece, **Then** mostra R$ 64.107,00, o valor parado há mais de 30 dias e "34 · 42 consultas", em tom âmbar, e não muda com o período (é dinheiro parado hoje).
2. **Given** o card "Quem cobrar primeiro", **When** carrega, **Then** lista 6 pacientes ordenados por urgência (valor × tempo parado), com dias parados, valor, número de consultas e "volta dia X" quando há consulta marcada.
3. **Given** um paciente da lista, **When** clico em "Cobrar", **Then** vou para `/a-receber?cobrar=<nome>` com o diálogo daquele paciente aberto.

---

### User Story 3 - Comparar com qualquer mês (Priority: P2)

Ela escolhe o mês a ver (outubro, novembro, dezembro em curso) e com o que comparar: outro mês inteiro ou o mesmo recorte de dias.

**Why this priority**: sem isso, dezembro parcial pareceria uma queda enorme [Roberto].

**Independent Test**: trocar o período para dezembro e verificar que a comparação muda sozinha para "1 a 11".

**Acceptance Scenarios**:

1. **Given** o seletor "Período", **When** escolho Dezembro, **Then** o título vira "Dezembro até agora" e todas as métricas passam a usar os dias 1 a 11 nos dois meses.
2. **Given** dezembro selecionado, **When** abro "Comparar com", **Then** só aparecem opções de mesmo período ("1 a 11 de outubro", "1 a 11 de novembro").
3. **Given** novembro selecionado, **When** escolho "1 a 11 de outubro", **Then** todos os cards mostram "(1 a 11)" no rótulo.
4. **Given** o seletor aberto, **When** uso ↑/↓ e Esc, **Then** navego pelas opções e fecho com o foco de volta no botão.

---

### User Story 4 - Ver a tendência e a origem do dinheiro (Priority: P2)

Ela vê o faturamento dos três meses lado a lado e de qual origem de paciente veio a diferença.

**Why this priority**: confirma visualmente o porquê da US1 [Desafio].

**Independent Test**: olhar o card "Faturamento por mês" e "De onde veio o dinheiro".

**Acceptance Scenarios**:

1. **Given** um mês fechado e comparação de mês inteiro, **When** o gráfico aparece, **Then** dezembro mostra realizado até 11/12 + previsto hachurado (R$ 170,8 mil das consultas marcadas).
2. **Given** comparação por mesmo período, **When** o gráfico aparece, **Then** os três meses usam os dias 1 a 11 e não há previsto.
3. **Given** "De onde veio o dinheiro", **When** carrega, **Then** mostra as 5 origens (Indicação, Instagram, Google, WhatsApp, Tráfego pago) com barras do mês atual e do comparado.
4. **Given** um leitor de tela, **When** chega ao gráfico, **Then** encontra uma tabela equivalente com mês, faturamento e previsto.

---

### User Story 5 - Ver quem e o que faturou e os horários perdidos (Priority: P3)

Ela alterna entre faturamento por profissional e por procedimento e vê quanto deixou de entrar com faltas e cancelamentos.

**Why this priority**: apoio operacional, abaixo da dobra [Desafio] [Roberto].

**Independent Test**: alternar "Profissional/Procedimento" e ler o card "Horários perdidos".

**Acceptance Scenarios**:

1. **Given** o card "Quem e o que faturou", **When** clico em "Procedimento", **Then** as barras mudam e a nota avisa que Avaliação e Retorno não têm valor.
2. **Given** "Horários perdidos", **When** carrega, **Then** mostra o valor perdido em vermelho, faltas e cancelamentos com taxa e comparação, e a dica de confirmar por WhatsApp na véspera.

---

### User Story 6 - Entender pacientes e canais (Priority: P3)

Ela vê a taxa de retorno, novos × recorrentes por mês e qual canal traz os melhores pacientes.

**Why this priority**: extra pedido pelo Roberto para orientar marketing [Roberto].

**Independent Test**: rolar até "Pacientes e canais".

**Acceptance Scenarios**:

1. **Given** a seção, **When** carrega, **Then** mostra a taxa de retorno com "X de Y" e barras de novos × recorrentes por mês, com a nota de que outubro é o primeiro mês da base.
2. **Given** "De onde vêm os melhores pacientes", **When** carrega, **Then** destaca o melhor canal por receita (canal da 1ª consulta), o canal que mais fideliza e uma tabela com receita, pacientes, por paciente e retorno.

---

### Edge Cases

- `?mes=` inválido → cai em novembro [Código].
- `?com=` igual ao próprio mês ou inválido → compara com o mês anterior; outubro (sem anterior) compara com novembro [Código].
- Mês em curso em qualquer lado da comparação → força "mesmo período" [Roberto].
- Base zero na comparação → variação 0% em vez de divisão por zero [Código].
- Nenhuma origem caiu ou subiu → a pílula correspondente some [Código].
- Volume e ticket na mesma direção → pílula "Volume e ticket subiram/caíram juntos" [Código].
- Celular (< 600 px): navegação vira barra inferior; rótulos laterais do previsto viram frase abaixo do gráfico [Roberto].

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O período padrão MUST ser o último mês fechado (novembro), comparado ao mês anterior [Roberto].
- **FR-002**: Faturamento MUST somar só consultas realizadas e pagas [Desafio].
- **FR-003**: O topo MUST mostrar o faturamento em formato de extrato (reais grandes, centavos menores) com a variação em pílula: vermelha com ↘ na queda, verde com ↗ na alta [Roberto].
- **FR-004**: O card de faturamento MUST explicar o porquê: volume × ticket, origem que mais caiu e origem que mais subiu [Roberto].
- **FR-005**: O seletor "Comparar com" MUST aceitar qualquer mês da base, inteiro ou no mesmo recorte de dias, e ficar dentro do card (o topo só tem o período) [Roberto].
- **FR-006**: Um mês em curso MUST ser comparado só no mesmo recorte de dias [Roberto].
- **FR-007**: O card "A receber" MUST usar tom âmbar, independer do período e levar a `/a-receber` [Roberto].
- **FR-008**: "Quem cobrar primeiro" MUST ordenar devedores por `valor × (1 + dias parados / 30)` e mostrar os 6 primeiros [Código: a fórmula de urgência não tem decisão registrada; a intenção "valor e tempo parado" é do Roberto].
- **FR-009**: O gráfico por mês MUST mostrar dezembro como realizado + previsto hachurado quando a comparação é de mês inteiro [Roberto].
- **FR-010**: Todo gráfico MUST ter tabela ou texto equivalente para leitor de tela [Roberto].
- **FR-011**: Ticket médio MUST dividir o faturamento só pelas consultas pagas com valor > 0 [Código].
- **FR-012**: Taxas de falta e cancelamento MUST usar como base as consultas que já ocorreram (exclui agendadas) [Código].
- **FR-013**: Canal de aquisição MUST ser a origem da 1ª consulta realizada do paciente [Roberto].
- **FR-014**: Variações MUST vir com seta e texto, nunca só cor [Roberto].
- **FR-015**: O estado do período MUST viver na URL (`?mes=&comparar=&com=`), para poder compartilhar o link [Código].

### Key Entities

Ver [data-model.md](data-model.md): Consulta, ResumoMes, Devedor, Canal.

## Success Criteria *(mandatory)*

- **SC-001**: Os números batem com `dados.json`: out R$ 153.910, nov R$ 143.914 (−6,5%), dez até 11/12 R$ 56.393; previsto de dezembro R$ 170,8 mil [Desafio].
- **SC-002**: A pergunta "o mês foi mais fraco? por quê?" se responde lendo só o primeiro card [Roberto].
- **SC-003**: 0 violações no axe; toda a tela é operável por teclado [Roberto].
- **SC-004**: Layout sem rolagem horizontal de 390 px a 2560 px [Roberto].

## Assumptions

- "Hoje" é fixo em 11/12/2026, vindo de `dados.json` [Desafio].
- A base só tem out–dez/2026; "mesmo mês do ano passado" e intervalos livres ficam para quando houver histórico [Roberto].
- Sem gasto por canal, não há ROI por canal; o card avisa isso [Roberto].
