# Arquitetura do KARAKA KARAOKÊ

## Decisão de arquitetura

O projeto usa Next.js App Router, TypeScript, React e Tailwind CSS. PostgreSQL, acessado via Prisma, é a fonte oficial dos eventos; React consome snapshots versionados e atualizações em tempo real. Socket.IO roda no mesmo processo Node de longa duração do servidor customizado, pois WebSockets não dependem de handlers serverless efêmeros.

Contas permanentes, sessões anônimas de evento, assinatura, apoio e privilégios são modelos separados. Toda autorização acontece no servidor. QR de organizador é temporário, de uso único e não equivale ao QR público dos convidados.

## Fluxos da Etapa 1

1. O telão cria uma `PairingSession` e recebe um token aleatório que é retornado uma única vez ao cliente.
2. O celular reivindica a sessão de forma atômica e recebe um cookie de sessão de organizador.
3. A abertura do evento acontece somente após confirmação das configurações. O owner da conta é opcional.
4. O convidado entra pelo código público e recebe uma sessão isolada por evento.
5. O servidor publica snapshots e revisões por sala de evento; reconexões não criam outra identidade.

## Limites

- O catálogo musical é demo até a integração oficial futura.
- Checkout e assinaturas permanecem desativados.
- O adaptador de e-mail local não envia mensagens; em desenvolvimento, o token fica disponível na resposta de demonstração.
- Deploy, domínio, credenciais, direitos de execução pública e documentos jurídicos exigem revisão e autorização.

## Segurança

Tokens são gerados com aleatoriedade criptográfica e persistidos apenas como hash SHA-256. Senhas usam Argon2id. Sessões são revogáveis, com expiração e escopo de evento. Entradas são validadas com Zod, e operações críticas usam transações ou atualizações condicionais.
