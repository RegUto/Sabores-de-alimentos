# Sabores

App de consulta de combinações de sabor para chefs: digite um ingrediente e veja com o que
ele combina e **por quê**.

> Projeto em construção. Este README é atualizado a cada etapa.

## Como rodar no seu computador

Você precisa do **Node.js 24 ou mais novo** (o projeto usa o 26 LTS) e do **Git**.

1. Abra o PowerShell na pasta do projeto (`C:\projetos\sabores`).
2. Instale as dependências (só na primeira vez, ou quando o `package.json` mudar):

   ```powershell
   npm install
   ```

3. Copie o modelo de configurações e preencha (veja os comentários dentro dele):

   ```powershell
   Copy-Item .env.example .env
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

## Comandos úteis

| Comando                  | O que faz                                                     |
| ------------------------ | ------------------------------------------------------------- |
| `npm run dev`            | Roda o app no seu computador                                  |
| `npm test`               | Roda os testes de lógica                                      |
| `npm run lint`           | Procura erros comuns no código                                |
| `npm run typecheck`      | Confere os tipos do TypeScript                                |
| `npm run format`         | Formata todo o código no padrão                               |
| `npm run db:migrar`      | Aplica no banco as mudanças da pasta `drizzle/`               |
| `npm run db:gerar`       | Cria uma migration nova depois de mudar `src/dados/schema.ts` |
| `npm run exemplo:criar`  | Cria os dados de exemplo (fictícios)                          |
| `npm run exemplo:apagar` | Apaga todos os dados de exemplo                               |

## Documentos

- [DECISOES.md](DECISOES.md): cada decisão técnica e o motivo.
