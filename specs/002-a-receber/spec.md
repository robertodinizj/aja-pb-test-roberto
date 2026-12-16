# Feature Specification: A receber (Tela 2)

**Feature Branch**: `002-a-receber`
**Created**: 2026-12-16 (reverse do código em produção)
**Status**: Implementado
**Autor do produto**: Roberto Diniz
**Input**: Desafio AJA: "escolha o maior problema da clínica e desenhe uma tela para resolvê-lo". O Roberto escolheu o dinheiro de consultas já feitas e não pagas [Roberto].

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Ver quanto está parado e quanto isso pesa (Priority: P1)

A dona da clínica abre "A receber" e vê, no topo, quanto dinheiro de consultas já realizadas está em aberto e quanto isso representa do faturamento.

**Why this priority**: dimensiona o problema escolhido [Roberto].

**Independent Test**: abrir `/a-receber` e ler o card âmbar.

**Acceptance Scenarios**:

1. **Given** nenhuma ação registrada, **When** a página abre, **Then** o card mostra R$ 64.107,00 em aberto, "44,5% do faturamento de novembro" (o LEIA-ME arredonda para 45%), o valor parado há +30 dias, 34 pacientes, 42 consultas e "Já recebido aqui" R$ 0.
2. **Given** uma consulta marcada como paga (ver 003), **When** o card atualiza, **Then** o total em aberto cai, "Já recebido aqui" sobe e o leitor de tela anuncia o novo total (`aria-live`).

---

### User Story 2 - Encontrar quem cobrar (Priority: P1)

Ela vê a lista de consultas a cobrar, filtra por idade da dívida ou por quem já tem consulta marcada e ordena por valor ou antiguidade.

**Why this priority**: sem a lista não há ação [Roberto].

**Independent Test**: usar os filtros e a ordenação da seção "Consultas a cobrar".

**Acceptance Scenarios**:

1. **Given** a lista, **When** carrega, **Then** cada linha mostra dias parados (tom âmbar mais forte quanto mais antigo), paciente, procedimento, profissional, data do atendimento, situação, valor e as ações "Cobrar" e "Marcar pago".
2. **Given** o filtro "31 a 60 dias", **When** clico nele, **Then** a lista mostra só as 21 consultas da faixa e o chip fica marcado (`aria-pressed`).
3. **Given** "Ordenar por: Mais antigas", **When** escolho, **Then** a lista ordena por dias e, no empate, por valor.
4. **Given** consultas já pagas, **When** a lista aparece, **Then** elas vão para o fim, esmaecidas, com "Desfazer".
5. **Given** um paciente com consulta futura, **When** a linha aparece, **Then** há o selo "Consulta <dia> <dd/mm>, <hora>".

---

### User Story 3 - Cobrar no balcão (Priority: P2)

Ela descobre que 19 dos 34 devedores já têm consulta marcada e pode cobrá-los pessoalmente, sem mensagem.

**Why this priority**: a cobrança mais barata e menos constrangedora [Roberto].

**Independent Test**: clicar em "Ver esses pacientes".

**Acceptance Scenarios**:

1. **Given** o card "Cobrar no balcão", **When** carrega, **Then** mostra "19 de 34 pacientes".
2. **Given** o card, **When** clico em "Ver esses pacientes", **Then** o filtro "Tem consulta marcada" é ativado e a página rola até a lista.

---

### User Story 4 - Entender a idade e a origem da dívida (Priority: P2)

Ela vê há quanto tempo o dinheiro está parado e com qual profissional.

**Why this priority**: orienta onde agir primeiro [Desafio] [Roberto].

**Independent Test**: ler "Há quanto tempo o dinheiro está parado" e "Por profissional".

**Acceptance Scenarios**:

1. **Given** a barra de idade, **When** carrega, **Then** mostra 4 faixas proporcionais: R$ 11,8 mil (7) · R$ 11,0 mil (6) · R$ 33,7 mil (21) · R$ 7,6 mil (8), da mais clara à âmbar mais forte.
2. **Given** "Por profissional", **When** carrega, **Then** mostra Dr. Rafael R$ 25.459 (16), Dra. Helena R$ 22.760 (15), Dra. Bianca R$ 15.889 (11).

---

### Edge Cases

- `?cobrar=<nome>` de paciente que não deve → ignorado, nenhum diálogo abre [Código].
- Filtro sem resultados → lista vazia com contagem (0) [Código: não há estado vazio desenhado; ver tasks].
- Faixas e por profissional usam o total original, não o que sobra após pagamentos [Código].
- Avaliação e Retorno (valor 0) não entram como dívida [Código].

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: A receber MUST ser consultas `realizada`, `pago = false` e `valor > 0` [Desafio] [Código].
- **FR-002**: A tela MUST usar o tom âmbar (atenção), nunca o vermelho de erro [Roberto].
- **FR-003**: O topo MUST mostrar o total em aberto com o peso sobre o faturamento de novembro [Roberto].
- **FR-004**: A idade MUST ser agrupada em 0–15, 16–30, 31–60 e +60 dias [Roberto].
- **FR-005**: A lista MUST permitir filtrar por faixa e por "tem consulta marcada" e ordenar por valor ou antiguidade [Roberto].
- **FR-006**: A lista MUST mostrar a próxima consulta do paciente quando existir [Roberto].
- **FR-007**: O destaque "Cobrar no balcão" MUST contar devedores com consulta agendada depois de hoje [Roberto].
- **FR-008**: A URL `?cobrar=<nome>` MUST abrir o diálogo de cobrança daquele paciente [Código].
- **FR-009**: Variações de estado (pendente, cobrado, pago) MUST ter texto e ícone, não só cor [Roberto].

### Key Entities

ItemAReceber, Devedor e estado `aurora:cobranca:v2`: ver [001/data-model.md](../001-dashboard-do-mes/data-model.md).

## Success Criteria *(mandatory)*

- **SC-001**: R$ 64.107 em 42 consultas de 34 pacientes; 19 com consulta marcada [Desafio].
- **SC-002**: Em 1 clique a partir do dashboard ela chega no paciente certo para cobrar [Roberto].
- **SC-003**: 0 violações no axe; filtros e ações operáveis por teclado [Roberto].

## Assumptions

- O faturamento de referência para o percentual é o de novembro (último mês fechado) [Roberto].
- Não há integração real com pagamento; "pago" é registrado manualmente [Roberto].
