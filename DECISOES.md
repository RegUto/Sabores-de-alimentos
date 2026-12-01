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
