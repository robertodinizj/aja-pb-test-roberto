# Quickstart

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # build de produção
npm run lint
```

Produção: https://aja-pb-test-roberto.vercel.app (a Vercel publica a cada push na `main`).

## Roteiro de conferência

1. `/` → card "Faturado em novembro" mostra R$ 143.914,00 e ↘ −6,5% vs outubro (spec 001, SC-001).
2. Período → Dezembro → título "Dezembro até agora" e rótulos "(1 a 11)" (001, US3).
3. Card âmbar → "Cobrar agora" → `/a-receber` com R$ 64.107,00 em aberto (002, SC-001).
4. "Cobrar" num paciente → diálogo com mensagem e Pix → "Abrir no WhatsApp" → linha vira "Cobrado"; snackbar com Desfazer (003).
5. Agenda → clicar numa consulta agendada futura → Remarcar para um horário livre → agenda pula para o novo dia (004).
6. Rodar o axe na página: 0 violações (constituição, princípio V).
7. Redimensionar para 390 px e 2560 px: sem rolagem horizontal (001, SC-004).
