# KARAKA KARAOKÊ — Kit de identidade visual

**Marca:** KARAKA KARAOKÊ
**Domínio escolhido:** karaka.app.br
**Conceito:** Arena do Gogó — palco musical, energia, competição amigável e humor.

## Arquivos

- `public/brand/logo-karaka-transparente.png`: logo em PNG com canal alfa; possui um halo de iluminação no recorte. Para materiais impressos ou usos que exijam um contorno totalmente limpo, a arte ainda deverá ser finalizada como vetor, utilizando a ficha oficial como referência.
- `public/brand/karakinha.png`: mascote masculino em PNG transparente.
- `public/brand/diva-pop.png`: mascote feminino em PNG transparente, identificado pelo conceito escolhido; nome definitivo ainda em aberto.
- `public/brand/palette.css`: tokens CSS oficiais.
- `docs/ficha-identidade-visual.png`: referência oficial de logotipo, mascotes, cores e telão.
- `docs/mascotes-dupla.png`: referência visual da dupla.
- `docs/expressoes-karakinha.png`: referência de cinco expressões do mascote.

## Paleta oficial

| Cor | HEX | Uso |
|---|---|---|
| Azul-marinho | #071B33 | Fundo |
| Azul elétrico | #176BFF | Interação e iluminação |
| Laranja | #FF9838 | Destaque e ação |
| Vermelho | #F13D4B | Reações e alertas |
| Branco | #F6F7FF | Texto e contraste |

## Orientação de implementação

Copiar a pasta `public/brand` para o projeto Next.js. Referenciar as imagens por URLs como `/brand/karakinha.png`, preservando proporções e transparência. As imagens em `docs` são referências de design, não interfaces clicáveis. O telão definitivo deve ser construído como interface responsiva 16:9 com textos, contador, fila e reações como elementos HTML editáveis.

A fonte definitiva ainda não foi escolhida: utilizar uma tipografia sans-serif de alta legibilidade, com títulos esportivos inclinados quando apropriado, sem substituir os desenhos das letras da logomarca. As cores são os tokens de referência definidos; garantir contraste adequado em botões, textos e estados interativos.

## Desenvolvimento

Requisitos: Node.js 22.18 ou superior e PostgreSQL 17.

```bash
npm install
cp .env.example .env
docker compose up -d
npm run db:migrate
npm run db:seed
npm run dev
```

Abra `http://localhost:3000`. O telão cria o pareamento; leia o QR em outra sessão de navegador/celular para configurar e abrir o evento sem login. O mesmo convite público permite entrar como convidado.

Verificações:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

Consulte [docs/ARQUITETURA.md](docs/ARQUITETURA.md), [docs/ROADMAP.md](docs/ROADMAP.md) e [docs/DECISOES_TECNICAS.md](docs/DECISOES_TECNICAS.md).
