/**
 * TODOS os textos que aparecem na tela ficam aqui.
 *
 * Para mudar um texto, mude só o lado direito (entre aspas).
 * Para traduzir o app no futuro, crie um arquivo igual a este (ex.: en.ts)
 * com as mesmas chaves do lado esquerdo.
 *
 * {nome} entre chaves é um espaço que o app preenche na hora (ex.: o nome do ingrediente).
 */
export const ptBR = {
  "app.nome": "Sabores",
  "app.descricao": "Com o que cada ingrediente combina, e por quê.",
  "app.carregando": "Carregando…",

  "inicio.titulo": "Com o que combina?",
  "inicio.subtitulo": "Digite um ingrediente para ver as combinações e o motivo de cada uma.",

  "busca.rotulo": "Ingrediente",
  "busca.dica": "Ex.: maracujá, aipim, manjericão",
  "busca.nenhum": "Nenhum ingrediente encontrado para “{termo}”.",
  "busca.achadoPor": "também chamado de {nome}",
  "busca.quantidade": "{n} sugestões. Use as setas para escolher.",
  "busca.vazio": "Ainda não há ingredientes cadastrados.",

  "ingrediente.voltar": "Nova busca",
  "ingrediente.naoEncontrado": "Ingrediente não encontrado.",
  "ingrediente.sinonimos": "Também chamado de",
  "ingrediente.nomeIngles": "Em inglês",
  "ingrediente.origem": "Origem",
  "ingrediente.semCombinacoes": "Ainda não há combinações cadastradas para este ingrediente.",
  "ingrediente.nenhumaComFiltros": "Nenhuma combinação com esses filtros.",
  "ingrediente.quantidade": "{n} combinações",

  "tipo.QUIMICA": "Química",
  "tipo.CONTRASTE": "Contraste",
  "tipo.TRADICAO": "Tradição",
  "tipo.QUIMICA.explica": "Compartilham compostos aromáticos.",
  "tipo.CONTRASTE.explica": "Gostos ou texturas opostos que se equilibram.",
  "tipo.TRADICAO.explica": "Combinação clássica, consagrada pelo uso.",

  "status.VALIDADO_EM_COZINHA": "Validado em cozinha",
  "status.REFERENCIADO": "Referenciado",
  "status.NAO_VERIFICADO": "Não verificado",

  "intensidade.1": "Sutil",
  "intensidade.2": "Boa",
  "intensidade.3": "Marcante",
  "intensidade.rotulo": "Intensidade {n} de 3: {nome}",

  "fonte.rotulo": "Fonte",
  "fonte.licenca": "Licença",

  "filtros.titulo": "Filtros",
  "filtros.categoria": "Categoria do ingrediente",
  "filtros.todas": "Todas",
  "filtros.tipo": "Tipo de combinação",
  "filtros.todos": "Todos",
  "filtros.soValidados": "Só validados em cozinha",
  "filtros.aplicar": "Aplicar filtros",
  "filtros.limpar": "Limpar filtros",

  "selo.exemplo": "Exemplo",

  "categoria.fruta": "Fruta",
  "categoria.vegetal": "Vegetal",
  "categoria.raiz": "Raiz e tubérculo",
  "categoria.erva": "Erva",
  "categoria.especiaria": "Especiaria",
  "categoria.laticinio": "Laticínio",
  "categoria.proteina": "Proteína",
  "categoria.cereal": "Cereal e grão",
  "categoria.oleaginosa": "Oleaginosa",
  "categoria.doce": "Doce e açúcar",
  "categoria.bebida": "Bebida",
  "categoria.condimento": "Condimento",
  "categoria.outro": "Outro",
} as const;

export type ChaveDeTexto = keyof typeof ptBR;
