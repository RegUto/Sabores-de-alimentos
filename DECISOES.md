# Decisões técnicas

Cada decisão importante fica registrada aqui, com o motivo. Se mudar alguma, acrescente
uma entrada nova explicando o porquê (não apague a antiga).

---

## 2026-12-01 — Ferramentas principais

- **Next.js (App Router) + TypeScript em modo strict.** Um só projeto para telas e servidor.
  O modo strict (e a opção `noUncheckedIndexedAccess`) faz o computador apontar erros antes de o app rodar.
- **Node.js 26 LTS.** É a versão com suporte longo atual. O `package.json` exige no mínimo a 24.
- **Tailwind CSS** para o visual.
- **ESLint + Prettier.** O Prettier formata; o ESLint aponta erros. A configuração
  `eslint-config-prettier` impede que os dois briguem.
- **Vitest** para testar a lógica; **Playwright** (etapa 7) para testar a busca no navegador.

## 2026-12-01 — Banco: PostgreSQL desde o início (PGlite no computador, Supabase na internet)

O documento sugeria SQLite no começo e Postgres depois. Optamos por Postgres desde já:
no computador usamos o **PGlite**, um Postgres completo que roda como uma pasta de arquivos,
sem instalar nada. Na internet, o **Supabase**. Como é o mesmo banco nos dois lugares,
não existe etapa de "migrar de SQLite para Postgres".

## 2026-12-01 — ORM: Drizzle

Leve, o código parece SQL, funciona igual com PGlite e com Supabase, e gera arquivos de
migration versionados (pasta `drizzle/`). O banco nunca é alterado "na mão".

## 2026-12-01 — Textos da interface num arquivo só

Todos os textos ficam em `src/i18n/pt-BR.ts`. Não usamos biblioteca de tradução por enquanto
(uma função de 10 linhas resolve). Para traduzir, basta criar outro arquivo com as mesmas chaves.

## 2026-12-01 — Respostas padrão às perguntas do plano

O plano foi aprovado sem resposta às perguntas; seguimos as sugestões. Todas podem mudar:

- **Pasta do projeto:** `C:\projetos\sabores` (caminho curto, fora de pastas temporárias).
- **Nome:** "Sabores" (provisório; muda em `src/i18n/pt-BR.ts`).
- **Um par pode ter mais de um tipo** (ex.: Química e Tradição): cada tipo é uma linha
  própria, com sua explicação.
- **Uma fonte por combinação**, como no documento original.
- **Offline:** só as páginas já visitadas ficam guardadas no celular.
- **Intensidade:** 1 = sutil, 2 = boa, 3 = marcante.
- **Consulta aberta** a qualquer pessoa; só a área admin exige login.

## 2026-12-01 — Fonte do sistema em vez de fonte baixada

Usamos a fonte do próprio celular/computador (`system-ui`). Carrega instantaneamente,
funciona offline e não depende de serviço externo. Tamanho base de 18px para leitura na cozinha.

## 2026-12-01 — Modelo de dados

- **Sinônimos numa tabela própria** (`sinonimos`), um por linha, com região opcional.
  Cada sinônimo é único no banco inteiro, para "aipim" não apontar para dois ingredientes.
- **A+B = B+A:** o ingrediente de menor id fica sempre na posição A. Duas regras do próprio
  banco garantem isso: `a < b` e "o mesmo par + tipo só uma vez". Mesmo que o código erre, o banco recusa.
- **Toda combinação exige fonte** (campo obrigatório) e **toda fonte exige licença** (campo
  obrigatório e não pode ser só espaços). Uma fonte em uso não pode ser apagada.
- **Fontes guardam "uso comercial permitido?"** (sim / não / incerto), para a auditoria de licenças.
- **Categorias** ficam numa lista no código (`src/dominio/categorias.ts`) e não numa regra do banco:
  criar uma categoria nova não exige migration. Tipo e status, que são fixos, são regras do banco.
- **Nome normalizado** (sem acento, minúsculo) é gravado junto do nome, para a busca não
  depender de extensões do Postgres.

## 2026-12-01 — Dados de exemplo

Ficam marcados com `exemplo = true` em todas as tabelas, têm "(exemplo)" no nome e uma
explicação que diz ser fictícia. `npm run exemplo:apagar` remove tudo de uma vez, mas se
recusa a apagar se alguma combinação real depender deles (para não perder dado seu por engano).

## 2026-12-01 — Testes de banco na memória

Os testes criam um PGlite vazio na memória para cada caso, aplicam as migrations reais e
descartam no fim. Assim testam as regras de verdade do banco sem tocar nos seus dados.

## 2026-12-01 — Páginas leem o banco a cada visita

As páginas chamam `connection()` antes de ler o banco: a leitura acontece quando alguém
abre a página, e não na hora de montar o site (`npm run build`). Assim o build não precisa
de banco e o que você cadastra aparece na hora. Se um dia o tráfego crescer, dá para
guardar as páginas em cache e renová-las quando o admin salvar algo.

## 2026-12-01 — Busca roda no celular

A página inicial manda a lista de nomes (ingredientes + sinônimos) para o navegador uma
vez, e a busca roda ali. Resultado instantâneo a cada letra, mesmo com internet fraca.
Com alguns milhares de ingredientes a lista continua pequena. Se passar de ~20 mil,
vale mover a busca para o servidor.

## 2026-12-01 — Login do admin sem biblioteca de autenticação

- Só existe um admin (você). E-mail e **resumo da senha** ficam em variáveis de ambiente;
  não há tabela de usuários e nenhum dado pessoal de visitantes é guardado (LGPD).
- Resumo da senha com **scrypt**, que já vem no Node.js (sem dependência extra).
- Sessão num cookie assinado com **jose** (MIT), `httpOnly`, `sameSite=lax`, 7 dias,
  sem e-mail dentro.
- **Duas barreiras:** `src/proxy.ts` desvia quem não entrou, e `exigirAdmin()` é chamado
  dentro de toda página e toda ação do admin. A segunda é a que vale; a primeira só evita
  trabalho à toa. Seguimos o guia de autenticação do próprio Next.js 16.
- **Limite de tentativas:** 5 erros → 15 minutos de bloqueio por endereço. Fica na memória
  do servidor (em hospedagem com várias cópias, cada cópia conta separado).
- `npm run admin:configurar` grava tudo no `.env` para você não precisar mexer à mão.

## 2026-12-01 — Validação num lugar só

As regras de preenchimento (`src/dominio/validacao.ts`, com Zod, MIT) são usadas pelo admin
e pela importação de CSV. Assim as duas portas de entrada aceitam e recusam as mesmas coisas.

## 2026-12-01 — Importação de CSV

- **Três planilhas separadas** (fontes, ingredientes, combinações), na ordem em que dependem
  umas das outras. Combinações citam fonte e ingredientes **pelo nome** (ou sinônimo), que é
  como você pensa nelas; ninguém precisa saber o "id".
- **Prévia antes de gravar.** O texto do arquivo volta para o servidor na confirmação e é
  conferido de novo (não confiamos no que o navegador diz que já conferiu).
- **Linhas válidas entram, linhas com erro ficam de fora** e são listadas com o motivo.
  Cada linha grava num "ponto de volta" do banco: se uma falhar, só ela é desfeita.
- **Fonte de combinação precisa já existir.** A importação de combinações não cria fontes,
  porque fonte nova exige licença conferida por você.
- **Nome repetido atualiza** em vez de duplicar, para você poder corrigir a planilha e importar de novo.
- **Excel brasileiro:** separador `;` ou `,`, cabeçalho com ou sem acento, arquivo em UTF-8
  ou na codificação antiga do Windows (detectada automaticamente). Limite: 2 MB / 5000 linhas.
- Leitura do CSV com **Papa Parse** (MIT).

## 2026-12-01 — Leitura do cookie de login pelo cabeçalho

No Next.js 16.4, em modo de desenvolvimento, ler o cookie com `cookies()` numa página logo
depois de uma ação do servidor às vezes dispara um erro interno do próprio Next
("does not match either cookies or mutableCookies"). Esse trecho do Next só existe em
desenvolvimento. Para não ver o erro ao testar, a conferência de login lê o cookie direto do
cabeçalho `Cookie` da requisição (`headers()`). Gravar e apagar o cookie continua com `cookies()`.
Vale rever quando atualizar o Next.js.

## 2026-12-01 — PWA sem Serwist (mudança em relação ao plano)

O plano previa o Serwist para o funcionamento offline. Trocamos por um service worker
pequeno, escrito à mão (`public/sw.js`, ~60 linhas), porque:

- o Serwist depende de um plugin de empacotamento, e o Next.js 16 usa o Turbopack, com o
  qual a integração ainda é limitada;
- o que precisamos é simples: guardar as páginas públicas já visitadas (internet primeiro,
  cópia guardada quando cair) e os arquivos fixos do app. A área admin nunca é guardada.

Manifesto e ícones são gerados pelo próprio Next.js (`app/manifest.ts`, `app/icones/`),
sem arquivo de imagem nem biblioteca extra. Para forçar os celulares a descartar cópias
antigas, mude `VERSAO` em `public/sw.js`.

## 2026-12-01 — Otimização de imagens desligada

O app não usa fotos. Com `images.unoptimized`, o Next.js não carrega a biblioteca `sharp`,
cujo arquivo nativo foi bloqueado pela política de segurança do Windows neste computador
(erro 4551) e derrubou o servidor de desenvolvimento uma vez. Se um dia houver fotos de
ingredientes, rever isto.

## 2026-12-01 — Testes no navegador (Playwright)

Rodam contra a **versão de produção** (`next build` + `next start`), simulando um celular
(Pixel 7), numa cópia na porta 3100 com banco descartável (`dados-locais/e2e`) e admin de
teste. Cobrem: busca por sinônimo e com erro de digitação, uso só pelo teclado, agrupamento
e ordem, filtros, proteção e login do admin, manifesto e abertura sem internet.
Ficou de fora uma ferramenta automática de acessibilidade (a mais usada, axe-core, tem
licença MPL, que não é das permissivas pedidas). Acessibilidade foi tratada à mão: rótulos
em todos os campos, contorno de foco visível, selos com símbolo + texto (não só cor), letra
base de 18px, `lang="pt-BR"` e título por página.

## 2026-12-01 — Deploy: Vercel + Supabase

- O app usa o endereço **Transaction pooler** do Supabase (porta 6543, `prepare: false`),
  indicado para servidores que ligam e desligam como os da Vercel. As migrations rodam do
  seu computador pelo **Session pooler**.
- Conexão com o banco sempre criptografada (SSL) fora do seu computador.
- Na Vercel, sem `DATABASE_URL` o app para com uma mensagem clara, em vez de usar o banco
  local (que lá seria apagado a cada reinício).
- Não foi possível testar contra um Supabase de verdade durante a construção (não havia
  conta); os testes usam o mesmo PostgreSQL via PGlite.

## 2026-12-02 — Região: banco em Oregon, app perto dele

O projeto do Supabase foi criado em Oregon (`us-west-2`) e decidimos mantê-lo lá.
Para as consultas ao banco não atravessarem o continente a cada página, o app na Vercel
roda em Portland (`pdx1`, definido em `vercel.json`), ao lado do banco. Quem acessa do
Brasil espera a distância uma vez por página, e não uma vez por consulta.
Se um dia o banco mudar para São Paulo, troque `pdx1` por `gru1`.

## 2026-12-03 — Identidade visual: "laboratório de sabor"

Escolhida entre três propostas (caderno do chef, feira, laboratório), com ajustes:

- **Tema escuro único**, cor de cacau torrado (`#221812`), com destaque em amarelo maracujá.
  Não há versão clara: a identidade é escura (o `color-scheme: dark` faz caixas de escolha e
  barras de rolagem do navegador acompanharem).
- **Cores com nome, num lugar só** (`src/app/globals.css`, bloco `@theme`): `fundo`,
  `superficie`, `linha`, `texto`, `texto-suave`, `destaque`, e uma cor por tipo
  (`quimica` verde-menta, `contraste` coral, `tradicao` amarelo). As páginas usam os nomes
  (`bg-superficie`, `text-quimica`), nunca códigos de cor. Contraste conferido (AA).
- **Fontes:** Unbounded nos títulos e Work Sans no texto (ambas SIL Open Font License,
  uso comercial permitido). Carregadas com `next/font`: ficam dentro do app, sem chamada
  ao Google na hora de abrir a página, e funcionam offline. Evitamos a fonte serifada da
  primeira proposta por lembrar demais a identidade de outro produto.
- **Mapa de combinações** em cada ingrediente (`src/dominio/mapa.ts` desenha, com testes;
  `MapaDeCombinacoes.tsx` mostra): mais forte = mais perto do centro e linha mais grossa;
  cor = tipo; traço = verificação (contínuo validado, tracejado referenciado, pontilhado
  não verificado). Cada ponto é um botão (toque ou teclado) que mostra o cartão com o
  "por quê". No máximo 12 no mapa; todas continuam na lista com filtros logo abaixo.
- Animações curtas (linhas crescendo do centro), desligadas para quem pede ao sistema
  "reduzir movimento".

## 2026-12-03 — Testes de lógica um arquivo por vez

Cada teste de banco cria um PostgreSQL inteiro na memória. Rodando vários arquivos ao
mesmo tempo num computador com pouca memória livre (~200 MB), tudo ficava lento a ponto
de estourar o tempo. Agora roda um arquivo por vez (`fileParallelism: false`): cerca de
2,5 minutos, mas estável.

## 2026-12-03 — Dados de base: só fontes CC0 (domínio público)

Decisão do dono do projeto: para não correr risco com dados protegidos, a base de
ingredientes e (depois) os compostos químicos vêm **só de fontes CC0**: Wikidata (inclui o
LOTUS, sobre compostos em plantas) e, se precisar, USDA FoodData Central. Bases com uso
comercial proibido ou licença incerta ficaram de fora (FlavorDB, FooDB, Flavornet, VCF,
FlavorGraph, dados do Fenaroli). O levantamento completo, com links, está na conversa de
3/12/2026 e resumido em `docs/licencas/LEIA-ME.md`.

Como fica rastreável:

- **Ingredientes ganharam `fonte_id` e `referencia`** (migration 0001): de onde veio o cadastro
  e o link do item na fonte (ex.: o item do Wikidata). Uma fonte em uso por ingredientes
  também não pode ser apagada.
- **Página pública "Créditos e licenças"** (`/creditos`), montada a partir das fontes cadastradas.
- **Cópia datada da página de licença** de cada fonte em `docs/licencas/`.
- O script `npm.cmd run fontes:wikidata` lê a lista editorial `dados-fontes/lista-ingredientes.txt`
  (quais ingredientes e em que categoria: escolha nossa) e busca no Wikidata nome oficial,
  nomes regionais, inglês, descrição e nome científico. Confere se o item é alimento ou planta;
  o que fica em dúvida vai para `revisar.csv`, e nada entra no banco sem passar pelo
  importador do admin.
