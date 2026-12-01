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

## Documentos

- [DECISOES.md](DECISOES.md): cada decisão técnica e o motivo.
