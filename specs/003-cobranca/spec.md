# Feature Specification: Cobrança

**Feature Branch**: `003-cobranca`
**Created**: 2026-12-16 (reverse do código em produção)
**Status**: Implementado (envio e pagamento simulados)
**Autor do produto**: Roberto Diniz
**Input**: "A cobrança é feita ali mesmo (WhatsApp + Pix), e dá para marcar como pago e desfazer." (LEIA-ME) [Roberto]

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Cobrar um paciente (Priority: P1)

A recepcionista clica em "Cobrar", revisa uma mensagem pronta com as consultas em aberto e o Pix, e abre o WhatsApp com tudo preenchido.

**Why this priority**: é a ação que resolve o problema da Tela 2 [Roberto].

**Independent Test**: em `/a-receber`, clicar "Cobrar" numa linha e depois "Abrir no WhatsApp".

**Acceptance Scenarios**:

1. **Given** um paciente com 2 consultas em aberto, **When** abro "Cobrar", **Then** o diálogo junta as duas, mostra o total, a próxima consulta (se houver) e uma mensagem editável que lista cada atendimento com data e valor.
2. **Given** o paciente tem consulta marcada, **When** a mensagem é gerada, **Then** ela oferece pagar "no balcão, na sua próxima consulta (dd/mm, hh:mm)".
3. **Given** o diálogo, **When** clico em "Abrir no WhatsApp", **Then** abre `wa.me` em nova aba com mensagem + Pix, as consultas viram "Cobrado" e aparece um snackbar com "Desfazer".
4. **Given** o diálogo, **When** clico em "Copiar mensagem" ou "Copiar" do Pix, **Then** o texto vai para a área de transferência e o status anuncia "Mensagem copiada." ou "Pix copiado.".
5. **Given** o diálogo aberto, **When** aperto Esc ou "Fechar", **Then** ele fecha sem mudar nada.

---

### User Story 2 - Marcar como pago e desfazer (Priority: P1)

Quando o paciente paga, ela marca como pago na linha ou no diálogo e pode desfazer se errou.

**Why this priority**: sem baixa, o total em aberto não reflete a realidade [Roberto].

**Independent Test**: "Marcar pago" numa linha e depois "Desfazer" no snackbar.

**Acceptance Scenarios**:

1. **Given** uma linha pendente, **When** clico "Marcar pago", **Then** ela vai para o fim esmaecida com selo "Pago", o total em aberto cai e o snackbar oferece "Desfazer" por 6 s.
2. **Given** o snackbar, **When** clico "Desfazer", **Then** a consulta volta ao estado anterior (pendente ou cobrado).
3. **Given** o diálogo de cobrança, **When** clico "Já pagou", **Then** todas as consultas em aberto do paciente viram pagas.

---

### User Story 3 - Cobrar em lote quem passou de 30 dias (Priority: P2)

Ela registra de uma vez a cobrança de todos com dívida acima de 30 dias que ainda não foram cobrados.

**Why this priority**: 64% do valor está acima de 30 dias [Desafio] [Roberto].

**Independent Test**: "Cobrar todos acima de 30 dias" → confirmar.

**Acceptance Scenarios**:

1. **Given** consultas pendentes com mais de 30 dias, **When** clico no botão, **Then** um diálogo confirma quantos pacientes, quanto e quantas consultas.
2. **Given** a confirmação, **When** clico "Cobrar N consultas", **Then** todas viram "Cobrado" e o snackbar oferece "Desfazer".
3. **Given** nenhuma consulta pendente acima de 30 dias, **When** a tela aparece, **Then** o botão fica desabilitado.

---

### User Story 4 - Não perder o que foi feito (Priority: P3)

Ao recarregar a página, as cobranças e pagamentos registrados continuam lá.

**Why this priority**: protótipo sem backend, mas precisa parecer real na demonstração [Roberto].

**Independent Test**: marcar pago, recarregar, ver que continua pago.

**Acceptance Scenarios**:

1. **Given** estados registrados, **When** recarrego, **Then** eles voltam de `localStorage` (`aurora:cobranca:v2`).
2. **Given** dado local corrompido ou editado à mão, **When** a página lê, **Then** descarta o que é inválido e segue sem quebrar.

---

### Edge Cases

- Paciente sem nada em aberto (ex.: pago em outra aba) → diálogo mostra "Nada em aberto para este paciente." [Código].
- Área de transferência bloqueada → nenhuma confirmação aparece, sem erro [Código].
- `localStorage` cheio ou bloqueado (navegação privada) → a tela funciona, só não persiste [Código].
- "Desfazer" na própria linha de uma consulta paga volta para **pendente**, mesmo que ela estivesse "cobrado" antes [Código; ver tasks].
- O lote só registra "Cobrado"; ele não abre uma conversa por paciente, embora o texto do diálogo diga "Vamos preparar a mensagem" [Código; ver tasks].

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Cada consulta a receber MUST ter estado `pendente`, `cobrado` ou `pago` [Roberto].
- **FR-002**: A cobrança MUST agrupar todas as consultas em aberto do paciente numa só mensagem [Roberto].
- **FR-003**: A mensagem MUST ser editável e citar a próxima consulta quando houver [Roberto].
- **FR-004**: O canal MUST ser WhatsApp (`wa.me`) com Pix copia e cola; o Pix é exemplo, sem chave real [Roberto].
- **FR-005**: Toda mudança de estado MUST oferecer "Desfazer" [Roberto].
- **FR-006**: O lote MUST pegar só consultas pendentes acima de 30 dias e pedir confirmação [Roberto].
- **FR-007**: Os estados MUST persistir no navegador e ser validados na leitura [Roberto] [Código].
- **FR-008**: Diálogos MUST ser `<dialog>` modais, com título associado, botão Fechar e Esc [Roberto].
- **FR-009**: Botões repetidos MUST ter nome acessível com paciente e valor (`sr-only`) [Roberto].

### Key Entities

Estado de cobrança `{ [id]: pendente | cobrado | pago }`: ver [001/data-model.md](../001-dashboard-do-mes/data-model.md).

## Success Criteria *(mandatory)*

- **SC-001**: Do clique em "Cobrar" até o WhatsApp aberto com a mensagem pronta: 2 cliques [Roberto].
- **SC-002**: Nenhuma ação é irreversível na sessão [Roberto].
- **SC-003**: Dado local inválido nunca quebra a tela [Código].

## Assumptions

- Envio real, recibo e conciliação bancária ficam fora do escopo [Roberto].
- O telefone do paciente não existe nos dados; `wa.me` abre sem destinatário [Código].
