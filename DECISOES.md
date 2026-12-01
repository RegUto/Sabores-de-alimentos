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
