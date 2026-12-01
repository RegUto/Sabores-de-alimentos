/** Lê o arquivo .env (se existir) para os comandos da pasta scripts/. */
try {
  process.loadEnvFile(".env");
} catch {
  // Sem .env: segue com as variáveis já definidas (ou com o banco local).
}
