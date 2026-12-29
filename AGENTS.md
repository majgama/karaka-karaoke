# KARAKA KARAOKÊ — instruções permanentes do projeto

- Leia `PROMPT_CODEX_KARAKA_KARAOKE.md` e os documentos em `docs/` antes de alterações de arquitetura ou regras de negócio.
- Marca: KARAKA KARAOKÊ; domínio pretendido karaka.app.br; idioma PT-BR; use “evento” na interface.
- Preserve a identidade aprovada em `public/brand/` e referências em `docs/design/`. Construa UI funcional, não imagens clicáveis de protótipos.
- Telão, organizador, participante, titular de conta opcional e master têm papéis distintos; autorização sempre no servidor. QR de pareamento do organizador é temporário/uso único e diferente do QR público.
- Banco e transações são fonte oficial; realtime transmite snapshots/atualizações. Trate reconexões, concorrência e idempotência.
- Fila padrão: Rodízio de cantores, alternativa Ordem de chegada. Aplique as regras detalhadas no prompt mestre; não altere a regra sem registrar a decisão.
- YouTube: somente integrações oficiais; nunca baixar/raspar/extrair conteúdo, bloquear anúncios ou ocultar elementos obrigatórios. Permissões, metadados e quotas conforme documentação do provedor.
- Desde a Etapa 1, separe contas permanentes, sessões de evento anônimo, planos/assinaturas e privilégios. Criação e comando de evento gratuito, convidados e apoio voluntário não exigem login ou conta; vinculação de evento a conta é opcional e requer prova de controle. Contratação futura exigirá conta autenticada; assinaturas e checkout ficam desativados.
- Monetização de lançamento: apoio voluntário via Pix, experiência básica gratuita; assinatura futura de R$ 19,90/mês desativada. Não ativar cobranças reais, integrações pagas ou deploy sem autorização.
- Registre métricas no servidor e não conte eventos, músicas, participantes, votos ou apoios em duplicidade. Dados de produção e demo separados.
- Sem chaves/segredos no código, cliente ou Git; use env, valide entradas e minimize PII. Não coloque documentos jurídicos fictícios em produção como definitivos.
- Use TypeScript, testes, lint, typecheck, migrations e documentação. Execute verificações reais e reporte falhas/limitações. preserve trabalho existente.
- Antes de mudanças de escopo, custos, deploy, integrações reais ou risco relevante, solicite autorização. Decisões menores reversíveis devem ser documentadas e configuráveis.
