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

4. Rode o app:

   ```powershell
   npm run dev
   ```

5. Abra http://localhost:3000 no navegador.

## Comandos úteis

| Comando             | O que faz                       |
| ------------------- | ------------------------------- |
| `npm run dev`       | Roda o app no seu computador    |
| `npm test`          | Roda os testes de lógica        |
| `npm run lint`      | Procura erros comuns no código  |
| `npm run typecheck` | Confere os tipos do TypeScript  |
| `npm run format`    | Formata todo o código no padrão |

## Documentos

- [DECISOES.md](DECISOES.md): cada decisão técnica e o motivo.
