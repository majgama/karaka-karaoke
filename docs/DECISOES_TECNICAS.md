# Registro de decisões técnicas

## ADR-001 — PostgreSQL como fonte oficial

**Decisão:** todo estado persistente é armazenado em PostgreSQL por transações; Socket.IO apenas distribui snapshots e eventos.

**Motivo:** suporta concorrência, auditoria, isolamento e recuperação após reconexão.

## ADR-002 — Socket.IO em servidor Node dedicado

**Decisão:** Next.js é iniciado por um servidor HTTP Node customizado que também hospeda Socket.IO.

**Motivo:** evita depender de conexões WebSocket em funções serverless efêmeras.

## ADR-003 — Identidades separadas

**Decisão:** `User`, `OrganizerSession`, `DisplaySession`, `ParticipantSession` e `Participant` são entidades diferentes.

**Motivo:** uma conta permanente opcional não concede controle de evento; sessão operacional e titularidade são conceitos distintos.

## ADR-004 — Padrão de fila configurável

**Decisão:** `ROUND_ROBIN` é o padrão persistido; `FIFO` é a alternativa.

**Motivo:** requisito do produto. Uma alteração futura precisa de ADR e testes de migração.

## ADR-005 — Recursos externos desativados

**Decisão:** YouTube, e-mail SMTP, pagamentos e assinatura operam por adaptadores demo ou ficam desativados por feature flags.

**Motivo:** a Etapa 1 não possui credenciais nem autorização para custos, cobrança ou integração real.
