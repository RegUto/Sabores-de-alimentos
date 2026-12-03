# Sabores

App de consulta de combinações de sabor para chefs: digite um ingrediente e veja com o que
ele combina e **por quê**.

Funciona no celular como app instalável (PWA) e abre sem internet as páginas que você já
visitou. Toda combinação mostra o tipo (Química, Contraste ou Tradição), a intensidade,
a explicação, o quanto foi verificada e de qual fonte veio, com a licença.

## Como rodar no seu computador

Você precisa do **Node.js 24 ou mais novo** (o projeto usa o 26 LTS) e do **Git**.

> **No Windows, use `npm.cmd` e `npx.cmd`** no lugar de `npm` e `npx` em todos os comandos
> deste guia (ex.: `npm.cmd run dev`). O PowerShell costuma bloquear a versão `npm` sozinha
> ("a execução de scripts foi desabilitada"); a versão `.cmd` faz o mesmo sem mudar nenhuma
> configuração de segurança.

1. Abra o PowerShell na pasta do projeto (`C:\projetos\sabores`).
2. Instale as dependências (só na primeira vez, ou quando o `package.json` mudar):

   ```powershell
   npm install
   ```

3. Configure o seu login de admin. O comando cria o arquivo `.env` (se ainda não existir),
   pergunta seu e-mail e uma senha, e grava ali só o "resumo" da senha:

   ```powershell
   npm run admin:configurar
   ```

4. Prepare o banco local e, se quiser, crie os dados de exemplo (fictícios):

   ```powershell
   npm run db:migrar
   npm run exemplo:criar
   ```

5. Rode o app:

   ```powershell
   npm run dev
   ```

6. Abra http://localhost:3000 no navegador.

## Área admin

Endereço: http://localhost:3000/admin (no site publicado: `seu-endereco/admin`).

- Lá você cadastra, edita e apaga **fontes**, **ingredientes** e **combinações**.
- **Comece pelas fontes:** toda combinação precisa de uma fonte, e toda fonte precisa de licença.
- Ao cadastrar uma combinação, a ordem dos ingredientes não importa: A+B e B+A são a mesma.
  Se ela já existir com o mesmo tipo, o app avisa.
- **Trocar a senha:** rode `npm run admin:configurar` de novo e reinicie o app.
- **Proteção:** todas as páginas e ações do admin conferem o login **no servidor**. Depois de
  5 senhas erradas, o login fica bloqueado por 15 minutos.

## Importar dados de uma planilha (CSV)

No admin, abra **Importar CSV**. Lá há três modelos para baixar. Abra no Excel, preencha,
e salve como **CSV** (tanto "CSV (separado por vírgulas)" quanto "CSV UTF-8" funcionam;
o separador pode ser `;` ou `,`).

**Importe nesta ordem:** 1) fontes, 2) ingredientes, 3) combinações. As combinações
apontam para fontes e ingredientes pelo nome, então eles precisam existir antes.

1. Escolha o tipo e o arquivo e clique em **Ver prévia**. Nada é gravado ainda.
2. A prévia mostra cada linha como **Nova**, **Atualiza** (o nome já existe e o cadastro
   será atualizado) ou **Erro** (com o motivo).
3. Clique em **Importar as linhas válidas**. As linhas com erro são ignoradas; corrija-as
   na planilha e importe de novo (as que já entraram só serão atualizadas, sem duplicar).

### Colunas de cada planilha

Os nomes das colunas podem ter acento e maiúscula (`Licença` = `licenca`).
Onde há uma lista de valores, pode escrever o código ou o nome que aparece na tela
(`QUIMICA` ou `Química`, `PRATICA_PROPRIA` ou `Prática própria`).

**fontes.csv**

| Coluna        | Obrigatória? | O que vai                                                                    |
| ------------- | ------------ | ---------------------------------------------------------------------------- |
| nome          | sim          | Nome da fonte                                                                |
| tipo          | sim          | Artigo científico, Banco de dados, Livro, Prática própria ou Outro           |
| licenca       | **sim**      | Ex.: CC BY 4.0, domínio público, Própria. **Linha sem licença é rejeitada.** |
| uso_comercial | não          | Sim, Não ou Incerto (vazio = Incerto)                                        |
| url           | não          | Endereço, começando com http:// ou https://                                  |
| acessado_em   | não          | Data no formato 01/12/2026 ou 2026-12-01                                     |
| observacoes   | não          | Qualquer anotação                                                            |

**ingredientes.csv**

| Coluna      | Obrigatória? | O que vai                                                                                                                                      |
| ----------- | ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| nome        | sim          | Nome em português                                                                                                                              |
| categoria   | sim          | Fruta, Vegetal, Raiz e tubérculo, Erva, Especiaria, Laticínio, Proteína, Cereal e grão, Oleaginosa, Doce e açúcar, Bebida, Condimento ou Outro |
| sinonimos   | não          | Separados por vírgula; região opcional depois de uma barra. Ex.: `aipim \| Sul, macaxeira \| Nordeste`                                         |
| nome_ingles | não          |                                                                                                                                                |
| descricao   | não          |                                                                                                                                                |
| origem      | não          | Ex.: brasileiro/amazônico                                                                                                                      |

**combinacoes.csv**

| Coluna        | Obrigatória? | O que vai                                                                    |
| ------------- | ------------ | ---------------------------------------------------------------------------- |
| ingrediente_a | sim          | Nome (ou sinônimo) de um ingrediente já cadastrado                           |
| ingrediente_b | sim          | Idem. A ordem não importa                                                    |
| tipo          | sim          | Química, Contraste ou Tradição                                               |
| intensidade   | sim          | 1, 2 ou 3                                                                    |
| explicacao    | sim          | Por que combina                                                              |
| fonte         | **sim**      | Nome de uma fonte **já cadastrada**. **Linha sem fonte é rejeitada.**        |
| status        | não          | Validado em cozinha, Referenciado ou Não verificado (vazio = Não verificado) |

## O banco de dados

- **No seu computador**, deixe `DATABASE_URL` vazio no `.env`. O app usa um banco local que
  fica na pasta `dados-locais/` (essa pasta nunca vai para o git).
- **Só um programa por vez abre o banco local.** Pare o app (Ctrl+C no terminal do
  `npm run dev`) antes de rodar comandos de banco como `npm run db:migrar` ou `npm run exemplo:criar`.
- **Para mudar uma tabela**, nunca altere o banco "na mão":
  1. mude `src/dados/schema.ts`;
  2. rode `npm run db:gerar` (cria um arquivo novo na pasta `drizzle/`);
  3. rode `npm run db:migrar` (aplica no banco);
  4. faça commit do arquivo novo da pasta `drizzle/`.
- **Para começar do zero no seu computador**, pare o app, apague a pasta `dados-locais/` e
  rode `npm run db:migrar` de novo.

## Base de ingredientes do Wikidata (CC0)

A base inicial de ingredientes vem do **Wikidata**, cujos dados são de domínio público (CC0):
podem ser usados para qualquer fim, inclusive comercial, sem pedir permissão.

1. A lista de **quais** ingredientes entram fica em `dados-fontes/lista-ingredientes.txt`
   (uma linha por ingrediente: `nome | categoria`). Edite à vontade.
2. Gere as planilhas (leva uns 10 minutos, porque o Wikidata pede calma nos pedidos):

   ```powershell
   npm.cmd run fontes:wikidata
   ```

3. Confira `dados-fontes/saida/revisar.csv`: são os nomes que o script não teve certeza de
   achar o item certo. Para corrigir, acrescente o código do item no fim da linha da lista
   (ex.: `coco | fruta | Q13187`) e rode de novo.
4. No admin, em **Importar CSV**: primeiro `fontes.csv`, depois `ingredientes-wikidata.csv`.

Cada ingrediente importado guarda a fonte (Wikidata) e o link do item original, que aparece
na página do ingrediente. A página **Créditos e licenças** (`/creditos`) lista todas as fontes.

## Dados de exemplo (fictícios)

Para testar o app sem dados reais:

```powershell
npm run exemplo:criar
```

Isso cria 9 ingredientes com "(exemplo)" no nome e 12 combinações **inventadas**, todas
com status "não verificado", fonte "seed de teste" e uma explicação que avisa que é fictícia.

**Para apagar tudo isso com um único comando:**

```powershell
npm run exemplo:apagar
```

Seus dados reais não são tocados. Se alguma combinação real estiver ligada a um
ingrediente ou fonte de exemplo, o comando não apaga nada e mostra quais são, para você corrigir antes.

## Testes

```powershell
npm test
```

Testa a lógica (busca, filtros, validação, importação, login) e as regras do banco,
num banco temporário na memória. Leva cerca de 1 minuto.

```powershell
npm run test:e2e
```

Testa o app de verdade num navegador que imita um celular: busca, filtros, área admin
e uso sem internet. Ele monta a versão de produção e sobe uma cópia na porta 3100, com um
banco descartável (`dados-locais/e2e`) e um admin de teste. Leva uns 2 minutos.
Na primeira vez no computador, instale o navegador dos testes: `npx playwright install chromium`.

## Deploy (colocar na internet)

O caminho sugerido usa dois serviços com plano gratuito: **Supabase** (o banco) e **Vercel** (o app).

### 1. Criar o banco no Supabase

1. Crie uma conta em supabase.com e um projeto novo. Anote a senha do banco que você escolher.
   Região sugerida: São Paulo (`sa-east-1`).
2. No projeto, clique em **Connect** e copie dois endereços (troque `[YOUR-PASSWORD]` pela senha):
   - **Session pooler** (porta 5432): para criar as tabelas a partir do seu computador.
   - **Transaction pooler** (porta 6543): para o app na Vercel.

### 2. Criar as tabelas no Supabase

1. Na pasta do projeto, crie um arquivo chamado `.env.producao` (no Bloco de Notas: Salvar como,
   tipo "Todos os arquivos") com uma linha só:

   ```
   DATABASE_URL=COLE-AQUI-O-ENDERECO-SESSION-POOLER
   ```

   Esse arquivo guarda a senha do banco e **nunca vai para o git** (já está ignorado).
   O seu `.env` continua apontando para o banco local.

2. Rode:

   ```powershell
   npm run db:migrar:producao
   ```

Repita o passo 2 sempre que uma atualização trouxer arquivos novos na pasta `drizzle/`.

### 3. Publicar na Vercel

**Como está hoje:** projeto `sabores-de-alimentos` na Vercel, publicado pelo computador
(sem login pelo GitHub), em https://sabores-de-alimentos.vercel.app. Os passos foram:

1. Criar conta em vercel.com com **Sign Up > Continue with Email**.
2. `npx.cmd vercel login` e depois `npx.cmd vercel link` (dentro da pasta do projeto).
3. `npm.cmd run vercel:variaveis` mostra as 4 variáveis; cole-as em **Settings > Environment
   Variables** do projeto (no primeiro campo "Key"), ambientes Preview e Production, e limpe
   a tela com `cls`.
4. Publicar:

   ```powershell
   npx.cmd vercel deploy --prod
   ```

**Para publicar uma atualização**, rode esse mesmo comando de novo. A lista `.vercelignore`
garante que `.env`, `.env.producao` e o banco local nunca são enviados.

**Caminho alternativo, pelo GitHub** (publica sozinho a cada `git push`):

1. Suba o projeto para um repositório **privado** no GitHub.
2. Crie uma conta em vercel.com, clique em **Add New > Project** e escolha o repositório.
3. Em **Environment Variables**, cadastre:

   | Nome                  | Valor                                                                                      |
   | --------------------- | ------------------------------------------------------------------------------------------ |
   | `DATABASE_URL`        | o endereço **Transaction pooler** (porta 6543)                                             |
   | `ADMIN_EMAIL`         | igual ao do seu `.env`                                                                     |
   | `ADMIN_PASSWORD_HASH` | igual ao do seu `.env`                                                                     |
   | `SESSION_SECRET`      | igual ao do seu `.env` (ou rode `npm run admin:configurar` num `.env` novo para ter outro) |

4. Clique em **Deploy**. A Vercel dá um endereço com `https://`, que é obrigatório para o
   celular oferecer "Instalar app" / "Adicionar à tela de início".

Se `DATABASE_URL` estiver faltando, o app avisa com uma mensagem clara em vez de
funcionar pela metade.

### Depois de publicar

- O banco do Supabase começa **vazio**. Cadastre seus dados pelo admin (`/admin`) ou pela importação de CSV.
- Para testar com os dados de exemplo no Supabase: `npm run exemplo:criar -- --producao`,
  e depois `npm run exemplo:apagar -- --producao`.
- Publicando pelo computador: `npx.cmd vercel deploy --prod` a cada atualização. Pelo
  GitHub: cada `git push` na branch principal publica sozinho.
- **Trocou a senha do banco no Supabase?** Rode `npm.cmd run db:senha-producao`, depois
  `npm.cmd run vercel:variaveis`, atualize `DATABASE_URL` na Vercel e publique de novo.
- **Atualizou o app e ele não mudou no celular?** Feche e abra o app: o ajudante offline
  busca a versão nova a cada abertura.

## Comandos úteis

| Comando                    | O que faz                                                     |
| -------------------------- | ------------------------------------------------------------- |
| `npm run dev`              | Roda o app no seu computador                                  |
| `npm test`                 | Roda os testes de lógica                                      |
| `npm run lint`             | Procura erros comuns no código                                |
| `npm run typecheck`        | Confere os tipos do TypeScript                                |
| `npm run format`           | Formata todo o código no padrão                               |
| `npm run db:migrar`        | Aplica no banco as mudanças da pasta `drizzle/`               |
| `npm run db:gerar`         | Cria uma migration nova depois de mudar `src/dados/schema.ts` |
| `npm run exemplo:criar`    | Cria os dados de exemplo (fictícios)                          |
| `npm run exemplo:apagar`   | Apaga todos os dados de exemplo                               |
| `npm run admin:configurar` | Define (ou troca) o e-mail e a senha do admin                 |
| `npm run test:e2e`         | Testa o app num navegador de celular simulado                 |
| `npm run build`            | Monta a versão de produção (a Vercel faz isso sozinha)        |

## Documentos

- [DECISOES.md](DECISOES.md): cada decisão técnica e o motivo.
