/**
 * "Service worker": um ajudante que o navegador roda por trás do app.
 *
 * O que ele faz:
 *   - páginas públicas (início e ingredientes): tenta a internet primeiro; se der certo,
 *     guarda uma cópia. Sem internet, mostra a última cópia guardada.
 *   - arquivos do app (/_next/static, ícones): usa a cópia guardada, que nunca muda.
 *   - área admin e envios de formulário: nunca guarda nada, sempre vai à internet.
 *
 * Para forçar todos os celulares a descartar as cópias antigas, mude o número da VERSAO.
 */
const VERSAO = "v1";
const PAGINAS = `paginas-${VERSAO}`;
const ARQUIVOS = `arquivos-${VERSAO}`;

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    (async () => {
      // Apaga cópias de versões antigas.
      for (const nome of await caches.keys()) {
        if (nome !== PAGINAS && nome !== ARQUIVOS) await caches.delete(nome);
      }
      await self.clients.claim();
    })(),
  );
});

function ehPaginaPublica(url) {
  return url.pathname === "/" || url.pathname.startsWith("/ingrediente/");
}

function ehArquivoFixo(url) {
  return (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/icones/") ||
    url.pathname === "/manifest.webmanifest"
  );
}

self.addEventListener("fetch", (evento) => {
  const pedido = evento.request;
  if (pedido.method !== "GET") return;
  const url = new URL(pedido.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/admin")) return;

  if (pedido.mode === "navigate" && ehPaginaPublica(url)) {
    evento.respondWith(
      (async () => {
        try {
          const resposta = await fetch(pedido);
          if (resposta.ok) {
            const copia = resposta.clone();
            evento.waitUntil(caches.open(PAGINAS).then((c) => c.put(pedido, copia)));
          }
          return resposta;
        } catch (erro) {
          const guardada = await caches.match(pedido, { cacheName: PAGINAS });
          if (guardada) return guardada;
          throw erro;
        }
      })(),
    );
    return;
  }

  if (ehArquivoFixo(url)) {
    evento.respondWith(
      (async () => {
        const guardada = await caches.match(pedido, { cacheName: ARQUIVOS });
        if (guardada) return guardada;
        const resposta = await fetch(pedido);
        if (resposta.ok) {
          const copia = resposta.clone();
          evento.waitUntil(caches.open(ARQUIVOS).then((c) => c.put(pedido, copia)));
        }
        return resposta;
      })(),
    );
  }
});
