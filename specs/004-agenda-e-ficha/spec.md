# Feature Specification: Agenda e ficha do paciente

**Feature Branch**: `004-agenda-e-ficha`
**Created**: 2026-12-16 (reverse do código em produção)
**Status**: Implementado (alterações simuladas no navegador)
**Autor do produto**: Roberto Diniz
**Input**: Rodada 3 de feedback: "agenda = dia por profissional, com ficha do paciente (remarcar/cancelar)" [Roberto]

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Ver o dia da clínica por profissional (Priority: P1)

A recepcionista vê as consultas de um dia, uma coluna por profissional, com horário, paciente, procedimento, situação e número da visita.

**Why this priority**: é a visão operacional pedida pelo Roberto [Roberto].

**Independent Test**: rolar até "Agenda" no dashboard; o dia aberto é hoje (11/12).

**Acceptance Scenarios**:

1. **Given** a agenda, **When** carrega, **Then** abre em "Sexta, 11 de dez" com o total de consultas do dia e quantas são de primeira vez.
2. **Given** o dia, **When** as colunas aparecem, **Then** há Dra. Helena, Dr. Rafael e Dra. Bianca, cada uma com sua contagem, e só a faixa de horário usada no dia (com folga).
3. **Given** uma consulta, **When** aparece, **Then** a cor segue a legenda: agendada (preto), primeira vez (verde), realizada (branco), realizada sem pagamento (contorno âmbar), faltou (vermelho), cancelada (cinza riscado), e o selo "1ª vez" ou "Nª".
4. **Given** um leitor de tela, **When** passa por uma consulta, **Then** ouve horário, paciente, procedimento, situação e "pagamento pendente" quando for o caso.

---

### User Story 2 - Navegar entre dias (Priority: P2)

Ela troca de dia pela faixa da semana, pelas setas de semana, pelo botão "Hoje" ou escolhendo a data.

**Why this priority**: preparar o dia seguinte e rever o passado [Roberto].

**Independent Test**: clicar em outro dia da semana e nas setas.

**Acceptance Scenarios**:

1. **Given** a faixa da semana (seg a dom), **When** aparece, **Then** cada dia mostra o número e "N consultas" ou "livre", e hoje tem a marca "· hoje".
2. **Given** a primeira semana de outubro, **When** tento voltar, **Then** a seta fica desabilitada (base começa em 01/10).
3. **Given** um dia sem consultas, **When** seleciono, **Then** aparece "Nenhuma consulta neste dia.".

---

### User Story 3 - Abrir a ficha do paciente (Priority: P1)

Ao clicar numa consulta, abre uma ficha lateral com contato, origem, visitas, quanto já pagou, quanto deve, a consulta selecionada, próximas consultas e histórico.

**Why this priority**: junta o paciente e o dinheiro num lugar só [Roberto].

**Independent Test**: clicar em qualquer consulta.

**Acceptance Scenarios**:

1. **Given** uma consulta, **When** clico, **Then** abre a ficha à direita com iniciais, nome, telefone fictício e "veio por <origem>".
2. **Given** a ficha, **When** o paciente deve, **Then** o bloco "Deve" fica âmbar.
3. **Given** um paciente sem consulta passada, **When** abro a ficha, **Then** o histórico diz "Primeira vez na clínica: ainda sem histórico.".
4. **Given** a ficha, **When** clico "Ligar" ou "WhatsApp", **Then** abre `tel:` ou `wa.me` com saudação pelo primeiro nome.

---

### User Story 4 - Remarcar ou cancelar (Priority: P2)

Para uma consulta agendada de hoje em diante, ela remarca para um horário livre do mesmo profissional ou cancela, com confirmação e "Desfazer".

**Why this priority**: as ações mais comuns da recepção [Roberto].

**Independent Test**: abrir uma consulta agendada futura → Remarcar → escolher horário → Confirmar.

**Acceptance Scenarios**:

1. **Given** uma consulta agendada futura, **When** clico "Remarcar", **Then** escolho data (de hoje até 31/12) e só horários livres daquele profissional.
2. **Given** data e horário escolhidos, **When** confirmo, **Then** a agenda pula para o novo dia e o snackbar diz "Consulta de X remarcada para dd/mm, hh:mm." com "Desfazer" por 8 s.
3. **Given** "Cancelar consulta", **When** confirmo "Sim, cancelar", **Then** ela fica cinza riscada e o horário fica livre.
4. **Given** uma consulta realizada, passada ou cancelada, **When** abro a ficha, **Then** não há Remarcar nem Cancelar.

---

### Edge Cases

- Vários pacientes no mesmo horário e profissional → dividem a largura da linha [Código].
- Remarcar não permite data antes de hoje nem depois de 31/12 [Código].
- Ajustes salvos em `aurora:agenda:v1` com data, hora ou status inválidos são descartados [Código].
- Marcar como pago em "A receber" (003) **não** atualiza o "Deve" da ficha nem o contorno âmbar da agenda: são estados locais separados [Código; ver tasks].
- Abaixo de 40 rem a grade rola na horizontal [Código].

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: A agenda MUST mostrar um dia por vez, uma coluna por profissional [Roberto].
- **FR-002**: Cada consulta MUST mostrar o número da visita (1ª vez, 2ª…) [Roberto].
- **FR-003**: Consultas realizadas sem pagamento MUST ter destaque âmbar [Roberto].
- **FR-004**: A agenda MUST abrir em "hoje" e permitir navegar de 01/10 a 31/12 [Código].
- **FR-005**: A ficha MUST reunir contato, origem, visitas, pago, devido, próximas e histórico [Roberto].
- **FR-006**: Remarcar e cancelar MUST valer só para consultas agendadas de hoje em diante [Código].
- **FR-007**: Remarcar MUST oferecer só horários livres do mesmo profissional [Código].
- **FR-008**: Toda alteração MUST ter "Desfazer" e persistir no navegador [Roberto].
- **FR-009**: Nomes e telefones MUST ser fictícios [Roberto].
- **FR-010**: A ficha MUST ser um `<dialog>` modal com Fechar e Esc [Roberto].

### Key Entities

ConsultaAgenda e ajustes `aurora:agenda:v1`: ver [001/data-model.md](../001-dashboard-do-mes/data-model.md).

## Success Criteria *(mandatory)*

- **SC-001**: Remarcar uma consulta em até 4 cliques a partir da agenda [Roberto].
- **SC-002**: Agenda e ficha operáveis por teclado e com nomes acessíveis completos [Roberto].
- **SC-003**: Nenhum ajuste local inválido quebra a agenda [Código].

## Assumptions

- Horário de atendimento das 08:00 às 18:30, em blocos de 30 min [Código].
- Sem conflito de sala ou equipamento; só o profissional conta [Código].
