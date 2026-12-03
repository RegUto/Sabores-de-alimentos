/**
 * Monta o MAPA DE COMBINAÇÕES de um ingrediente (sem nada de tela).
 *
 * Regras de desenho:
 *   - o ingrediente da página fica no centro;
 *   - quanto MAIS FORTE a combinação, mais PERTO do centro e mais GROSSA a linha;
 *   - a cor diz o TIPO (química, contraste, tradição);
 *   - o traço diz o quanto foi VERIFICADO: contínuo = validado em cozinha,
 *     tracejado = referenciado, pontilhado = não verificado;
 *   - parceiros do mesmo tipo ficam vizinhos, para as cores formarem "setores".
 *
 * Com muitas combinações, o mapa mostra só as mais fortes (as outras seguem na lista).
 */
import { TIPOS, type CombinacaoVista, type Status } from "./combinacoes";

export type NoDoMapa = {
  combinacao: CombinacaoVista;
  x: number;
  y: number;
  /** Raio da bolinha do parceiro. */
  raio: number;
  /** Grossura da linha até o centro. */
  espessura: number;
  /** Padrão de traço da linha (vazio = contínuo). */
  traco: string;
  /** Nome curto para caber no mapa. */
  rotulo: string;
  /** Onde fica o nome: acima ou abaixo da bolinha. */
  rotuloY: number;
};

export type Mapa = {
  largura: number;
  altura: number;
  centro: { x: number; y: number; raio: number };
  nos: NoDoMapa[];
  /** Quantas combinações ficaram fora do mapa por falta de espaço. */
  ocultas: number;
};

export const MAXIMO_NO_MAPA = 12;

/** Distância do centro, em fração do raio útil, para cada intensidade. */
const DISTANCIA: Record<number, number> = { 3: 0.5, 2: 0.72, 1: 0.94 };

export const TRACO_POR_STATUS: Record<Status, string> = {
  VALIDADO_EM_COZINHA: "",
  REFERENCIADO: "7 4",
  NAO_VERIFICADO: "2 4",
};

/** "Pimenta-de-cheiro (exemplo)" → "Pimenta-de-cheiro"; nomes muito longos ganham "…". */
export function rotuloCurto(nome: string, limite = 14): string {
  const semParenteses = nome.replace(/\s*\([^)]*\)\s*$/, "").trim() || nome;
  return semParenteses.length > limite
    ? `${semParenteses.slice(0, limite - 1).trimEnd()}…`
    : semParenteses;
}

export function montarMapa(
  lista: CombinacaoVista[],
  { largura = 340, altura: alturaPedida = 320, maximo = MAXIMO_NO_MAPA } = {},
): Mapa {
  // Com um ou dois parceiros eles ficam dos lados (direita/esquerda): o desenho pode ser mais baixo.
  const poucos = Math.min(lista.length, maximo) <= 2;
  const altura = poucos ? Math.min(alturaPedida, 180) : alturaPedida;
  const cx = largura / 2;
  const cy = altura / 2;
  // Espaço reservado nas bordas para os nomes não saírem do desenho.
  const raioUtil = (poucos ? largura : Math.min(largura, altura)) / 2 - 40;

  // 1. As mais fortes entram no mapa (empate: ordem alfabética, para o mapa ser sempre igual).
  const escolhidas = [...lista]
    .sort(
      (a, b) =>
        b.intensidade - a.intensidade || a.parceiro.nome.localeCompare(b.parceiro.nome, "pt-BR"),
    )
    .slice(0, maximo);

  // 2. Agrupa por tipo ao redor do círculo (mesmo tipo, mesma "fatia").
  const emVolta = escolhidas.sort(
    (a, b) =>
      TIPOS.indexOf(a.tipo) - TIPOS.indexOf(b.tipo) ||
      b.intensidade - a.intensidade ||
      a.parceiro.nome.localeCompare(b.parceiro.nome, "pt-BR"),
  );

  const n = emVolta.length;
  const nos = emVolta.map((combinacao, i) => {
    // Começa no alto e gira no sentido do relógio. Com poucos itens, começa pela direita.
    const inicio = poucos ? 0 : -Math.PI / 2;
    const angulo = inicio + (i * 2 * Math.PI) / Math.max(n, 1);
    const distancia = (DISTANCIA[combinacao.intensidade] ?? 0.94) * raioUtil;
    const x = Math.round(cx + Math.cos(angulo) * distancia);
    const y = Math.round(cy + Math.sin(angulo) * distancia);
    const raio = 5 + combinacao.intensidade * 1.5;
    return {
      combinacao,
      x,
      y,
      raio,
      espessura: 0.8 + combinacao.intensidade * 0.9,
      traco: TRACO_POR_STATUS[combinacao.status],
      rotulo: rotuloCurto(combinacao.parceiro.nome),
      // Nome acima de quem está na metade de cima, abaixo de quem está na de baixo.
      rotuloY: y < cy ? y - raio - 7 : y + raio + 15,
    };
  });

  return {
    largura,
    altura,
    centro: { x: cx, y: cy, raio: 36 },
    nos,
    ocultas: Math.max(0, lista.length - nos.length),
  };
}
