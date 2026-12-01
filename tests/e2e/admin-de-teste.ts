/**
 * Login FICTÍCIO usado só pelos testes automáticos (Playwright).
 * Ele só existe na cópia temporária do app que os testes sobem na porta 3100;
 * não funciona no seu app de verdade, que usa o login do seu arquivo .env.
 */
export const ADMIN_DE_TESTE = {
  email: "admin@teste.invalid",
  senha: "senha-so-para-teste-automatico",
};
