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
