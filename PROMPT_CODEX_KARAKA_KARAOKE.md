# PROMPT MESTRE — KARAKA KARAOKÊ

## 0. Missão e modo de trabalho

Você é o engenheiro de software responsável por desenvolver o **KARAKA KARAOKÊ**, uma plataforma web original brasileira de karaokê interativo, com telão compartilhado, participantes utilizando celulares, fila de músicas, reações, votação, ranking, painel do organizador e BI do administrador master.

- Marca: **KARAKA KARAOKÊ**.
- Domínio pretendido: **karaka.app.br**.
- Idioma: português do Brasil.
- Fuso de apresentação inicial: America/Manaus; armazene timestamps em UTC.
- Experiência: web responsiva, sem instalação obrigatória, multi-eventos e operação em tempo real.
- Público inicial: encontros familiares, amigos, festas e confraternizações.
- Monetização de lançamento: uso gratuito, **sem login obrigatório inclusive para o organizador**, e apoio voluntário (Pix). Prepare contas permanentes e a base de assinatura desde a Etapa 1, mas não interponha cadastro no fluxo gratuito.
- Futuro: plano Karaka Pro por R$ 19,90/mês, **desativado por feature flag até autorização explícita**.
- Desenvolva código, testes e documentação reais, sem copiar interfaces, marcas, imagens ou código de concorrentes.

Antes de editar, leia `AGENTS.md`, este documento, a pasta `docs/design/` e os assets em `public/brand/`. Inspecione o repositório existente, se houver, e preserve arquivos e configurações válidos. Não sobrescreva trabalho do usuário.

Crie `docs/ARQUITETURA.md`, `docs/ROADMAP.md` e um registro de decisões técnicas. Trabalhe por etapas, mantendo o projeto executável. A cada etapa, rode lint, typecheck, testes e build aplicáveis; relate os resultados e limitações reais. Não simule integrações em produção. Não faça deploy, contrate serviços pagos, crie conta real, registre marca, configure domínio nem obtém credenciais sem autorização. Use dados fictícios e ambientes de teste para desenvolvimento.

## 1. Arquitetura técnica

Preferência inicial:
- Next.js (App Router), TypeScript, React e Tailwind CSS.
- PostgreSQL e Prisma ORM, com migrations e seed de demonstração.
- Comunicação em tempo real por WebSocket/Socket.IO, em runtime Node de longa duração. Não tente sustentar WebSockets de forma inadequada em route handlers serverless efêmeros; utilize servidor Node dedicado ou gateway separado se a arquitetura/deploy exigir.
- UI responsiva (telão/TV 16:9, computador e celular).
- Hospedagem futura: GitHub e DigitalOcean, compatível com App Platform e PostgreSQL gerenciado; considere armazenamento de objetos compatível com S3/Spaces para fotos quando necessário.
- Controle de versão: preserve o gerenciador de pacotes existente; se a pasta estiver vazia, escolha um padrão estável (npm é aceitável), commit do lockfile e scripts claros de instalação, dev, lint, typecheck, test, build e migrations.
- Use dependências estáveis, interfaces tipadas, validação de entrada no servidor, componentes reutilizáveis e módulos separados por domínio.
- Use chaves de integrações apenas no servidor, configuração por variáveis de ambiente e `.env.example` sem credenciais reais. Não exponha chaves no frontend, logs ou Git.

**Arquitetura essencial:** PostgreSQL e serviços do servidor são a fonte oficial do estado dos eventos. WebSocket publica atualizações autenticadas para salas isoladas por evento; não é a fonte persistente de verdade. Ações concorrentes usam mecanismos transacionais/idempotentes. Ao reconectar, cada dispositivo recebe snapshot atual com revisão/versão e relógio de referência. O sistema deve tolerar atualização da página, desconexões temporárias e comandos repetidos.

## 2. Identidade visual aprovada

- Azul-marinho: `#071B33` (base).
- Azul elétrico: `#176BFF` (interação e destaque).
- Laranja: `#FF9838` (ação principal e contagem).
- Vermelho: `#F13D4B` (reações e alertas/ações destrutivas).
- Branco: `#F6F7FF` (texto e contraste).

Os mascotes são a dupla de robôs aprovada: **Karakinha** (topete loiro, camisa floral) e **Diva Pop** (rabo de cavalo loiro, jaqueta azul e saia; nome definitivo em aberto). Use os PNGs fornecidos, sem redesenhá-los. O estilo do telão é palco musical azul/laranja, com tipografia expressiva, grandes números e leitura à distância. No celular e no BI, simplifique a iluminação e mantenha boa legibilidade e touch targets.

Considere as imagens em `docs/design/` como referências visuais, NÃO como telas prontas ou imagens de fundo clicáveis. Implemente inputs, botões, texto, cartões, gráficos e estados como HTML acessível, responsivo e funcional. Use o arquivo `public/brand/palette.css` como tokens. A logo PNG tem um halo de luz e ainda não é o SVG vetorial final; não tente substituí-la silenciosamente.

A interface deve usar a palavra **evento**, não “festa” como nome do objeto principal. Marca e textos descontraídos são permitidos em mensagens de entretenimento. Evite cópia visual literal de concorrentes.

## 3. Perfis e permissões

**Telão:** dispositivo vinculado ao evento que exibe a experiência sincronizada. Não é um participante nem uma conta master.

**Organizador:** pessoa que assume o comando pelo QR de pareamento, inclusive sem conta ou login, configura o evento e também pode cantar/votar como participante, exceto em sua própria apresentação. Pode controlar a reprodução, gerenciar fila, moderar participantes e alterar configurações do evento.

**Participante:** entra por QR de convidados ou código de acesso, informa nome/apelido e pode adicionar foto opcional. Pode pesquisar, pedir músicas, alterar/remover somente suas próprias solicitações pendentes, reagir, votar e consultar fila/ranking.

**Titular de conta permanente (opcional):** usuário autenticado por e-mail e senha, com perfil privado, possibilidade de vincular seus próprios eventos mediante prova de controle e, futuramente, contratar o Karaka Pro. Ter conta por si só não concede controle de um evento nem acesso master. O uso gratuito permanece disponível a organizadores e participantes anônimos.

**Administrador master:** painel privado global, com autenticação separada e segura, sem cadastro público de master. Possui BI, administração de catálogos, eventos, moderação e gestão dos apoios. Privilégios globais não podem ser obtidos via QR ou parâmetros do cliente. Aplique autorização no servidor em toda operação; não confie apenas em esconder botões.

### 3.1 Contas permanentes e autenticação, sem barreira para utilização gratuita

- Separe conta permanente (`User`), sessão de conta (`AuthSession`), identidade local de participante (`Participant`), sessão de organizador e sessão de telão. Um participante não precisa ter conta; possuir conta não torna alguém organizador. Um evento gratuito pode existir sem `ownerUserId`.
- **Lançamento:** o QR do organizador leva diretamente à configuração do evento; não exija nome de usuário, e-mail, senha, verificação de e-mail, cartão ou conta para criar eventos gratuitos, participar, controlar o evento pelo dispositivo autorizado ou contribuir voluntariamente. Não mostre tela de login compulsória nem redirecione para checkout. Apresente cadastro/login apenas em área opcional ou mantenha a interface de conta atrás de feature flag até autorização; nada deve interromper o evento.
- Na Etapa 1, implemente base de cadastro por nome/e-mail/senha, autenticação, logout, verificação de e-mail e recuperação de senha com camada de entrega de e-mail configurável e demonstração local. Utilize biblioteca de autenticação mantida e segura, hash de senha adequado (por exemplo, Argon2id), sessões revogáveis e tokens de verificação/redefinição aleatórios, expirados após uso e armazenados por hash. Não invente criptografia nem registre senhas ou tokens em logs. Rate limit, respostas neutras contra enumeração e cookies HttpOnly/Secure/SameSite conforme ambiente. Não exija credenciais externas para a demonstração local.
- Crie a arquitetura de uma área privada `Minha conta` (perfil, segurança, eventos do próprio titular quando vinculados, apoios identificáveis e futura gestão de assinatura). A disponibilização ao público pode ficar desativada no lançamento; recursos adicionais não são requisitos visuais para o fluxo gratuito.
- Vinculação opcional de evento com conta: requer sessão de organizador válida para aquele evento e autenticação da conta de destino. Faça de modo atômico, explícito, idempotente e auditável; nunca permita assumir evento por código público, nome, foto ou e-mail informado. Não altere titular já associado sem autorização legítima. Não vincule retroativamente eventos não comprovados e não prometa recuperar evento anônimo após perda definitiva da sessão. Permita reconexão pela sessão autorizada existente.
- Prepare distinção entre conta padrão gratuita, assinatura futura e papel master. A futura contratação deverá exigir conta autenticada e e-mail verificado. A autorização a benefícios premium será verificada pelo servidor com base no plano/assinatura, não por campo ou parâmetro fornecido pelo cliente. Conta, cobrança e privilégios do evento são conceitos separados.

## 4. Fluxo de entrada e criação de evento

### 4.1 Telão (TV/notebook): entrada

Tela `O palco é seu!`, logo, mascotes, botão principal `Criar evento`, alternativa `Entrar com código` para quem está no celular. Suporte teclado e controles remotos de TV.

### 4.2 QR exclusivo do organizador

Ao clicar em Criar evento, crie uma **sessão provisória de pareamento**, ainda sem contabilizar evento criado. A TV exibe `Assuma o comando!`, QR grande e status `Aguardando conexão do organizador`.

O QR deve conter token aleatório seguro, temporário e de uso único; operação atômica ao reivindicar a sessão. Após vinculação, invalide o token original. Ofereça recuperação/regeneração segura quando expirar. Não confundir com QR público de convidados. Persista a identidade do dispositivo do telão e a sessão do organizador, permitindo reconexão sem conceder privilégios indevidos.

### 4.3 Configuração no celular do organizador

Após escanear o QR, exiba **diretamente, sem login obrigatório**:
- Nome ou apelido.
- Foto opcional, com indicação clara de que será exibida no evento.
- Nome do evento.
- Avaliação do público: `Notas e ranking` ou `Apenas reações`.
- Fila: `Rodízio de cantores` (padrão) ou `Ordem de chegada`.
- Aceite dos termos de uso e política de privacidade antes de abrir o evento; não publique textos jurídicos finais sem revisão.
- Botão `Abrir evento`.

Somente na confirmação crie efetivamente o evento, contabilize a criação e vincule a sessão autorizada do organizador, telão e configurações. O campo de titular permanente pode ser nulo; vincule uma conta somente se o organizador autenticado optar explicitamente por fazê-lo. Gere QR **distinto** e código curto de acesso dos convidados. Eventos devem ser isolados entre si, com identificador não previsível e códigos únicos entre eventos ativos.

### 4.4 Telão de recepção dos convidados

Exiba nome do evento e do organizador, QR público permanente, código manual, quantidade de participantes conectados, lista de nomes/fotos entrando ao vivo e mascotes de boas-vindas. Conforme opções do organizador, permita o início manual ou automático da primeira música quando houver fila e player pronto.

### 4.5 Celular do convidado

Ao abrir o link do QR ou informar código válido, mostre nome do evento, campo de nome/apelido e foto opcional. Não exija e-mail, telefone ou conta na fase inicial. Crie identificador por sessão/dispositivo e evento, com mecanismo de reconexão. Evite duplicar participantes ao atualizar a página. A sessão do convidado não pode assumir a função de organizador.

## 5. Catálogo e solicitações musicais

- Catálogo local de referências: pesquisa por título, artista e gênero; sugestões, músicas populares no próprio serviço e filtros.
- Tela mobile `Escolha sua música`, ação `Cantar`/adicionar.
- Pesquisa prioritária no banco local; ação explícita `Buscar no YouTube` quando necessário, e alternativa de colar URL de vídeo.
- Use somente YouTube Data API e YouTube IFrame Player API oficiais. Valide identificador, conteúdo incorporável, disponibilidade e metadados permitidos. Respeite as regras vigentes de uso, armazenamento, atualização e descarte dos dados da API.
- Não baixe, armazene, extraia, transcodifique ou reconstitua áudio/vídeos do YouTube; não faça scraping; não burle anúncios, restrições ou funcionalidades obrigatórias. O produto adiciona valor próprio com organização do evento; não cobre para assistir a vídeos gratuitos do YouTube.
- Chave de pesquisa somente no servidor. Evite chamadas a cada tecla: debounce da busca local; consulta externa explícita; cache permitido, deduplicação, limites e métricas por endpoint. Não assuma cotas ou custos fixos sem verificar a configuração oficial.
- A plataforma pode salvar o identificador e metadados autorizados do vídeo selecionado para reutilização posterior, se permitido e validado. Não invente durações, títulos ou disponibilidade; obtenha-os da fonte autorizada.
- MVP sem credenciais reais: catálogo fictício/demo e adaptador simulado de player, inequivocamente identificado como demonstração. Não use arquivos de músicas reais não fornecidos pelo usuário. Posteriormente conecte o provedor oficial mediante credenciais.

## 6. Regras das filas

### 6.1 Ordem de chegada
As músicas pendentes seguem a ordem cronológica de solicitação. Empates são resolvidos por identificador/ordem persistente consistente.

### 6.2 Rodízio de cantores (padrão)
Cada participante com músicas pendentes canta **uma vez por rodada**. Mantenha a ordem dos pedidos dentro de cada cantor e uma política determinística de escolha entre cantores elegíveis, baseada no pedido pendente mais antigo.

- Se Gama pedir três músicas antes de Ana e Pedro, Gama não ganha direito de cantar três seguidas enquanto houver outros participantes elegíveis.
- Após tocar uma música de Gama, priorize outros participantes que ainda não cantaram naquela rodada.
- Quando os participantes com músicas pendentes elegíveis da rodada tiverem cantado, avance a rodada. Quem chegar depois pode entrar na rodada atual se ainda não tiver cantado nela.
- Se apenas um participante tiver músicas pendentes, permita que ele volte a cantar sem travar o evento.
- Participantes sem pedidos não bloqueiam a rodada.
- Diferencie posição prevista e posição efetiva caso novos participantes/pedidos cheguem ou o organizador altere a fila.
- Reorganização explícita pelo organizador deve ter regra clara, trilha de auditoria e não gerar duas apresentações da mesma solicitação.
- Aplique limites configuráveis e proteção antiabuso no servidor; não estabeleça um teto comercial arbitrário de músicas ou participantes antes de aprovação do responsável.

Exemplo: Gama pede G1, G2, G3; Ana pede A1; Pedro pede P1, P2. Ordem de chegada: G1, G2, G3, A1, P1, P2. Rodízio: G1, A1, P1, G2, P2, G3.

## 7. Máquina de estados e reprodução

Implemente uma máquina de estados persistente do evento e da apresentação. Sugestão de estados:
- `LOBBY`
- `WAITING` (sem música elegível ou aguardando comando)
- `PREPARING` (carregando/validando player)
- `COUNTDOWN`
- `PLAYING`
- `PAUSED`
- `STOPPED`
- `VOTING`
- `RESULTS`
- `FINISHED`

A transição entre estados é feita de forma autorizada e transacional no servidor, com identificador da apresentação e revisão. Um evento deve ter no máximo uma apresentação atual. Comandos duplicados/repetidos não podem saltar duas músicas, criar duas apresentações nem abrir duas votações.

### 7.1 Contagem regressiva

- Contagem proposta inicial: 5 segundos, configurável.
- Exiba foto/avatar, nome do cantor, música/artista, número grande, contagem circular, barra horizontal sincronizada e QR público.
- Prepare o player e verifique disponibilidade antes de iniciar a contagem. O servidor comunica instante de começo/fim; clientes calculam o tempo restante a partir da mesma referência, inclusive após reconexão.
- Após zero, solicite reprodução via API oficial. A confirmação `PLAYING` do player determina o início efetivo. Não conte como reproduzido um vídeo que ainda não começou.
- Trate bloqueio de autoplay conforme navegador: gesto inicial de ativar telão, evento de bloqueio e fallback visível/acionável. Não prometer reprodução automática em todos os dispositivos.

### 7.2 Música em reprodução

- Vídeo ocupa a maior área possível do telão, com proporção 16:9, **sem sobreposições que ocultem qualquer parte obrigatória do player**.
- Identificação permanente do cantor, título e artista fora do player.
- Coluna lateral permanente com QR público, código manual, próximas músicas e rodada no modo rodízio. Novos participantes podem entrar durante a música.
- Tempo e barra de progresso da música (quando a API fornecer dados), fora do player.
- Reações visuais e mascotes fora da área do player, sem bloquear controles, atribuições, recursos ou anúncios do YouTube. Utilize exclusivamente os elementos e parâmetros oficiais permitidos.
- Sincronize eventos reais do player (pronto, iniciado, pausado, buffering, finalizado, falha) com o servidor; preserve os estados diante de buffering, anúncios, suspensão de aba, reconexões e atraso de rede.
- Ao receber `ENDED` para a apresentação vigente, conclua-a uma única vez e inicie votação ou, se desligada, avance conforme o fluxo configurado. Erros/indisponibilidade devem gerar estado de falha com ação de tentar novamente/avançar pelo organizador; não travar o evento.
- Use o player oficial em tela visível, sem extrair áudio e sem criar um player de música paralelo.

### 7.3 Controles exclusivos do organizador (celular)

- **Pausar / Continuar**: pausa e retoma a apresentação vigente.
- **Parar**: interrompe a apresentação e aguarda decisão explícita do organizador.
- **Avançar**: encerra a apresentação atual como pulada/interrompida e chama próxima música com contagem regressiva. Por padrão, músicas puladas/interrompidas não recebem avaliação.
- Peça confirmação para ações destrutivas Parar, Avançar e Encerrar evento.
- Telemetria deve distinguir concluída, interrompida, pulada e falhou.
- Gerenciar fila, bloquear novas entradas, moderar participantes e encerrar evento.
- Organizador também pode pedir músicas; não tem prioridade como cantor por ser organizador.

## 8. Interação, votação e ranking

- Durante a apresentação, convidados enviam reações (👏, ❤️, 🔥, 😄, por exemplo). Mascotes e reações são exibidos fora da área do player, limitada taxa por participante para evitar spam.
- Reações não substituem nem alteram a nota formal.
- No modo `Notas e ranking`, após conclusão da música, abra votação sincronizada em celulares e telão. Nota de 0 a 10, com intervalo e precisão definidos no backend. Uma nota por participante elegível por apresentação; impedir voto em si mesmo e votos após encerramento.
- Prazo inicial sugerido: 15 segundos de votação, configurável pelo organizador. A fase de resultado sugere 5 segundos (também configurável). Não bloquear o fluxo se ninguém votar.
- Resultado: média das notas válidas, número de votos e classificação de desempenho. Se não houver votos, informe “Sem avaliações” e não confunda com nota zero.
- Ranking inicial sugerido: média das pontuações por apresentação concluída e avaliada de cada cantor; exibir também número de apresentações avaliadas e compartilhamento de posição em caso de empate. Manter a regra encapsulada para ajustes futuros.
- Na opção `Apenas reações`, não abra votação formal nem calcule ranking por notas; avance sem sugerir resultado inexistente.
- Tela de resultado e ranking final no telão, mantendo QR quando o evento estiver aberto.
- Em encerramento, exiba resumo do evento (participantes, músicas concluídas e ranking se aplicável), agradecimento e convite não obrigatório para apoio voluntário.

## 9. Aplicação mobile

### Participante
Tela principal com evento, identidade, música/cantor atual, progresso, botões de reação, aviso da próxima vez, solicitações próprias pendentes, ação destacada `Escolher música` e navegação Início, Fila, Ranking e Perfil.
Permitir editar/excluir próprias músicas pendentes conforme regra, não a de outro participante nem a apresentação atual. Durante a votação, destacar a ação de dar nota. Mostrar ranking somente quando previsto.

### Organizador
Controle do palco atual, reprodução, tempo, botões Pausar/Continuar, Parar, Avançar, próximas solicitações, gerenciar fila, configurações, moderação, encerrar evento e escolher música para si. Pode acompanhar votação, mas não alterar notas de participantes. Não exibir controles administrativos a convidados.

## 10. Monetização: lançamento somente com apoio voluntário

- Toda experiência básica permanece gratuita na Fase 1. Não limite o acesso ao evento, às músicas, reações, votação ou ranking por falta de contribuição.
- Recurso `Apoie o KARAKA`: contribuição opcional, sugerir valores (R$ 5, 10, 20, 50 e outro valor), com mensagem amigável e opção de fechar sem pagar. Exibir principalmente após conclusão do evento e no menu, sem atrapalhar reprodução.
- Integração preferida planejada: Asaas em conta PJ/MEI **somente após validação da atividade, do enquadramento contábil e das condições do provedor pelo proprietário**. Usar sandbox primeiro; manter interface de provedor substituível.
- Crie pedido local de apoio, gere cobrança Pix/QR dinâmico e copie-e-cole via servidor, associe referência interna ao evento quando existente e ao titular da conta somente quando autenticado e de forma legítima. Permita apoio sem criação de conta na plataforma; eventuais dados mínimos obrigatórios do provedor devem ser tratados conforme suas condições. Nunca exponha credenciais ou dados sensíveis.
- Estado `PENDING`, `CONFIRMED`, `CANCELED`, `REFUNDED`, etc. Confirme recebimento exclusivamente por evento autenticado/verificação do provedor, idempotentemente. Trate duplicidade, divergência, devolução, expiração e reconciliação. Não assumir que clique ou exibição do QR significa pagamento.
- Registre valor em centavos, moeda BRL e identificador externo; se possível, registre taxas e líquido separadamente. Não exiba contribuições individuais publicamente sem consentimento.
- Texto sugerido: “Gostou da experiência? Ajude a manter o microfone ligado! O KARAKA KARAOKÊ é gratuito e sua contribuição voluntária ajuda com a manutenção e as melhorias da plataforma. Apoiar é opcional e qualquer valor faz diferença.”
- Futuro Karaka Pro a **R$ 19,90/mês**, recursos premium próprios (personalização, histórico e campeonatos). Prepare obrigatoriamente na Etapa 1 o modelo de contas, planos, assinaturas, períodos, direitos de uso e referência de cliente no provedor de pagamento; use migração inicial e serviços/interfaces separados. Cadastre apenas a configuração do plano gratuito e um plano futuro inativo, sem criar assinaturas reais. Não mantenha plano como simples booleano de usuário.
- Modele renovação, cancelamento, expiração, inadimplência e mudança de plano; futuras cobranças recorrentes ficam desativadas por feature flag. Não habilite checkout, pagamentos recorrentes, renovação automática nem apresentação de vantagens pagas sem autorização. No futuro, a contratação ocorrerá somente com conta autenticada e e-mail verificado; vincule cliente e assinatura pelo ID interno e referência externa, nunca pelo apelido do evento. Separe contribuições voluntárias de assinatura/receita recorrente. Não armazene dados de cartão. Confirme mudança de status por webhook autenticado ou consulta ao provedor, de forma idempotente; antes disso, não conceda benefício pago.
- A versão gratuita continuará acessível sem login. Implemente serviço central de permissões/limites por plano com política gratuita para identidades anônimas ou contas sem assinatura ativa. Recursos e limites comerciais futuros não devem ser definidos arbitrariamente nem bloquear a experiência gratuita de lançamento.

## 11. BI e administrador master desde o início

Construa telemetria operacional confiável desde a primeira fase, mesmo antes de desenhar todos os gráficos. BI privado em desktop, com filtros por período e evento, exportação CSV quando pertinente e visão agregada.

Indicadores com definições explícitas:
- Contas permanentes criadas, verificadas, ativas e inativas; quantidade de organizadores autenticados e anônimos, separadamente. Anônimos não devem ser apresentados como pessoas únicas globais, nem vinculados via rastreamento de dispositivo para essa finalidade.
- Eventos criados: somente após configuração e confirmação, não contar QR provisório; permitir agregação por titular legítimo quando houver, sem exigir conta de organizadores gratuitos.
- Eventos ativos agora e encerrados; duração média e tempo total.
- Participantes: IDs únicos **por evento**, evitando duplas contagens na reconexão. Não confundir participações em vários eventos com pessoas únicas globais.
- Pico de conexões simultâneas (separe participantes, telões e organizadores conforme possível).
- Músicas solicitadas, iniciadas, concluídas, puladas, interrompidas e com falha; horas de reprodução real. Evitar contar duas vezes o mesmo evento de player.
- Quantidade e total de votos, reações e médias, respeitando privacidade.
- Catálogo: vídeos cadastrados, buscas locais, buscas externas, acerto de cache e gêneros quando classificados.
- Infraestrutura: requisições da API YouTube por endpoint, unidades consumidas estimadas de acordo com cotas/regras verificadas, armazenamento efetivo, erros e latências. Diferenciar estimativas internas de métricas reais do provedor.
- Apoios confirmados, apoiadores identificáveis quando houver identificador legítimo, arrecadação bruta, taxas/líquido se disponíveis, contribuição média e devoluções. Não contabilizar pendentes como receita.
- Futuro: assinaturas ativas, cancelamentos e receita recorrente (ocultos/desativados na Fase 1).

Use registros de telemetria com idempotência, contadores deriváveis dos dados transacionais e agregações por dia/período. Não use números do frontend como fonte oficial. Dados fictícios do protótipo devem ficar claramente rotulados na demonstração e jamais misturados em produção. Inclua filtros e paginação, status de atualização, auditoria, logs operacionais com minimização de dados e métricas para diagnóstico.

## 12. Modelagem inicial sugerida (adaptar com justificativa)

- `MasterAdmin` / credenciais de acesso seguro, autorização global isolada, sem cadastro master público.
- `User`: ID permanente, e-mail único normalizado, hash de senha, nome de perfil, datas de verificação/criação, estado e preferências mínimas.
- `AuthSession` / `AccountToken`: sessão revogável, tokens de verificação e redefinição por hash, expiração e uso único.
- `Plan` / `PlanVersion`: código, preço em centavos, BRL, intervalo, versão, benefícios e status; plano futuro inativo.
- `Subscription`: titular `userId`, plano/versionamento, status, datas de início e período vigente, expiração/cancelamento e referência externa opcional. Não criar registros de assinatura real na fase gratuita.
- `BillingCustomer`: conta interna e referência de cliente no provedor (sem dados de cartão); `SubscriptionPayment` / `BillingWebhookEvent` para referências externas, status, valores, idempotência e auditoria da futura cobrança, separados do apoio voluntário.
- `PairingSession`: dispositivo do telão, token hash, expiração, claim, status.
- `Event`: identificador, código público, nome, estado, timestamps, `ownerUserId` nulo para eventos anônimos; propriedade da conta e controle operacional da sessão de organizador são distintos.
- `EventSettings`: modo de fila, votação, contagens, limites configuráveis, trava.
- `Participant`: evento, papel, apelido, referências de foto e sessão, timestamps; `userId` opcional, jamais obrigatório para convidados ou organizador gratuito.
- `DisplaySession` / `OrganizerSession`: sessão revogável e escopo; controle de evento gratuito anônimo garantido por credencial segura própria e não pelo QR público. Vinculação à conta opcional.
- `SongReference`: videoId e metadados permitidos, fonte, status e datas de verificação.
- `SongRequest`: evento, participante, música, ordem, status.
- `Performance`: evento, solicitação, rodada, fases, timestamps, resultado/estado.
- `Vote`: apresentação, participante e valor; unique(apresentação, participante).
- `Reaction`: evento/apresentação, tipo e participante ou identificador adequado.
- `SupportPayment`: evento e `userId` opcionais, referência, centavos, moeda, status, txId, provedor, timestamps, dados mínimos. Não misturar com pagamento de assinatura.
- `UsageEvent`: evento idempotente, tipo, entidade de origem, timestamp, metadados mínimos.
- `DailyMetrics` (se necessário), `AuditLog`, `ExternalApiUsage`.

Defina chaves estrangeiras, índices, constraints, únicas compostas e transações para as regras críticas. Nunca use nomes de participantes como identidade/autorização. Não derive saldo de pagamento de valores não confirmados.

## 13. Segurança, privacidade e operação

- Eventos isolados; verifique propriedade/escopo em cada leitura e ação. Não dependa de login para autorizar evento gratuito: valide credencial de sessão temporária e vinculada a ele. Proteja conta e dados de cobrança com autenticação; privilégio premium e papel master sempre validados no servidor.
- Sessões/cookies seguros, validação de entradas no servidor, proteção antiabuso, rate limiting para QR, buscas, votos, reações, uploads e pagamentos.
- QR do organizador jamais revela credenciais permanentes. QR público não concede privilégio administrativo. Revogar/rotacionar tokens, aplicar expiração, impedir enumeração de códigos.
- Fotos são opcionais. Valide tipo, tamanho e conteúdo básico; use armazenamento protegido, acesso de acordo com evento, evite expor metadados desnecessários. Defina política de retenção/exclusão e consentimento/revisão aplicáveis antes de produção, permitindo remoção da foto.
- Não rastreie localização exata, dados sensíveis ou características biométricas. Não exija dado pessoal sem necessidade. Exiba avatares genéricos quando não houver foto.
- Prepare termos de uso e política de privacidade para revisão jurídica/contábil; verifique obrigações aplicáveis, direitos de música/execução pública para usos comerciais e condições da integração YouTube. Não apresentar placeholder como documento legal aprovado.
- Backups/migrations, monitoramento, logs sem segredos, limites de uso, health check, tratamento de erros e instruções claras de recuperação.
- Acessibilidade: foco visível, contraste, teclado/controle remoto, textos legíveis, estados de loading e erro, reduced-motion e responsividade. Não dependa apenas de cor para representar estados.

## 14. Telas de referência e telas a construir

Já definidas visualmente (arquivos em `docs/design/`):
1. Entrada no telão.
2. Pareamento do organizador via QR no telão.
3. Configuração do evento no celular.
4. Contagem regressiva pré-música.
5. Música em reprodução com QR permanente e fila lateral.
6. Home mobile do convidado.
7. Controle mobile do organizador.
8. Catálogo mobile de músicas.
9. BI master da Fase 1.

Ainda a detalhar visualmente, mas implementar como MVP funcional dentro do design system:
- Lobby de convidados e entrada/identificação mobile.
- Cadastro/login e recuperação de senha da conta opcional, perfil privado e histórico de eventos vinculados (interface separada do fluxo gratuito; exposição controlada por feature flag). Gestão de assinatura e checkout apenas futuramente.
- Lista/gerenciamento completo da fila.
- Pesquisa externa/resultados e confirmação da música selecionada.
- Votação mobile e telão.
- Resultado de apresentação e ranking final.
- Apoio voluntário, QR Pix e confirmação.
- Configurações/moderação, páginas de erros/reconexão e painel master detalhado.

## 15. Roteiro de implementação e critérios de aceite

### Etapa 1 — Base, domínio, contas opcionais e evento
Estrutura Next.js, componentes de marca, migration inicial, estados, pareamento seguro, abertura do evento sem login, QR público, entrada de convidado, sessões e room realtime. Implementar base autenticável de conta permanente e modelo inativo de plano/assinatura, verificação e recuperação de senha, vinculação autorizada opcional e controle de acesso. Validar TV + dois celulares/abas separados; reload e reconexão sem duplicar participantes. Critério obrigatório: um organizador sem conta consegue abrir e controlar evento gratuito e convidar pessoas sem login; login, cobrança e interface de assinatura não podem interromper nem condicionar esse fluxo.

### Etapa 2 — Fila e player simulado
Catálogo demo, solicitações, modos rodízio/FIFO, controles host, contagem, simulação de início/fim e erros. Testes unitários da fila; nenhum convidado consegue controlar player. Testar várias pessoas e eventos simultâneos e comandos duplicados.

### Etapa 3 — Integração oficial do YouTube
Adaptadores server-side de pesquisa e player IFrame; URLs validadas; tratamento de autoplay, reprodução, pausa, fim, erro; título/artista, QR permanente e fila. Para credenciais não fornecidas, documente configuração e mantenha demo sem dependência externa.

### Etapa 4 — Interação, ranking e encerramento
Reações, votação, resultado, ranking, casos sem votos e votação desligada. Garantir que o cantor não se avalie, que votos duplicados/tardios sejam rejeitados e que eventos não se misturem.

### Etapa 5 — BI master, apoios e integração sandbox
Autenticação master, métricas derivadas do servidor, filtros, dashboard, contribuição opcional, fluxo Pix sandbox e webhook idempotente. Simular pendência, confirmação, duplicidade, expiração e devolução. Nenhuma cobrança real ou assinatura ativa.

### Etapa 6 — Preparação de produção
Testes e2e, segurança e permissão, performance/realtime, UX TV/mobile, política de dados/retenção, documentação de deploy DigitalOcean e configuração de domínio. Checklist jurídico/provedor e credenciais pendentes. Não publique sem autorização.

Escreva testes para: uso gratuito integral sem conta, criação/login/logout de conta opcional, verificação e recuperação de senha, autenticação/escopo, vinculação legítima e rejeição de apropriação de evento alheio, ausência de checkout/assinatura ativa, acesso gratuito independente de pagamento, QR único, expiração, reconexão, rodízio com novas entradas, FIFO, corrida entre pedidos, pause/skip concorrentes, fim repetido do player, votação duplicada e de si mesmo, pagamento webhook repetido e isolamento multi-eventos. Dê prioridade aos testes dos serviços do domínio, além de e2e representativos.

## 16. Início do trabalho agora

1. Inspecione a pasta e confirme a arquitetura que vai usar, com justificativa curta.
2. Produza roadmap e documentação iniciais.
3. Implemente a **Etapa 1** imediatamente (não apenas documentação), com projeto executável, seed fictício e testes verificáveis.
4. Não avance com integrações externas sem credenciais; forneça em `.env.example` todas as variáveis futuras necessárias e adaptadores de demonstração.
5. Depois de finalizar a etapa, informe arquivos alterados, comandos de execução local, testes realmente executados, limitações e próximos passos. Continue nas demais etapas em solicitações subsequentes, preservando as decisões e o código já validado.

Não precisa perguntar detalhes visuais menores nem decisões reversíveis. Escolha defaults seguros, documente-os e mantenha configurações ajustáveis. Pergunte apenas quando houver bloqueio real, risco de segurança/privacidade, custos externos, alteração importante de escopo ou necessidade de credenciais/decisão do proprietário.
