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
  "inicio.tipos": "Três jeitos de combinar",
  "inicio.creditos": "Créditos e licenças dos dados",

  "creditos.titulo": "Créditos e licenças",
  "creditos.explica":
    "Todo dado deste app tem fonte registrada. Aqui estão as fontes usadas, com a licença de cada uma e quantos ingredientes e combinações vieram dela. Cada ingrediente e cada combinação também mostra a sua fonte na própria página.",
  "creditos.vazio": "Ainda não há dados com fonte cadastrada.",
  "creditos.tipo": "Tipo",
  "creditos.acessadoEm": "Consultada em",
  "creditos.usadoEm": "Usada em",
  "creditos.contagem": "ingredientes: {i} · combinações: {c}",

  "busca.rotulo": "Ingrediente",
  "busca.dica": "Ex.: maracujá, aipim, manjericão",
  "busca.nenhum": "Nenhum ingrediente encontrado para “{termo}”.",
  "busca.achadoPor": "também chamado de {nome}",
  "busca.quantidade": "Sugestões: {n}. Use as setas para escolher.",
  "busca.vazio": "Ainda não há ingredientes cadastrados.",

  "ingrediente.voltar": "Nova busca",
  "ingrediente.naoEncontrado": "Ingrediente não encontrado.",
  "ingrediente.sinonimos": "Também chamado de",
  "ingrediente.nomeIngles": "Em inglês",
  "ingrediente.origem": "Origem",
  "ingrediente.semCombinacoes": "Ainda não há combinações cadastradas para este ingrediente.",
  "ingrediente.nenhumaComFiltros": "Nenhuma combinação com esses filtros.",
  "ingrediente.quantidade": "Combinações: {n}",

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

  "mapa.rotulo": "Mapa de combinações de {nome}",
  "mapa.no": "{nome}: {tipo}, intensidade {n} de 3, {status}",
  "mapa.ocultas": "Mais combinações (total: {n}) na lista abaixo.",
  "mapa.dica": "Toque num ingrediente do mapa para ver por que combina.",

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

  "tipoFonte.ARTIGO_CIENTIFICO": "Artigo científico",
  "tipoFonte.BANCO_DE_DADOS": "Banco de dados",
  "tipoFonte.LIVRO": "Livro",
  "tipoFonte.PRATICA_PROPRIA": "Prática própria",
  "tipoFonte.OUTRO": "Outro",

  "usoComercial.SIM": "Sim",
  "usoComercial.NAO": "Não",
  "usoComercial.INCERTO": "Incerto",

  // ── Área admin ──
  "admin.titulo": "Admin",
  "admin.painel": "Painel",
  "admin.ingredientes": "Ingredientes",
  "admin.combinacoes": "Combinações",
  "admin.fontes": "Fontes",
  "admin.importar": "Importar CSV",
  "admin.sair": "Sair",
  "admin.verSite": "Ver o site",
  "admin.novo": "Novo",
  "admin.nova": "Nova",
  "admin.editar": "Editar",
  "admin.salvar": "Salvar",
  "admin.salvando": "Salvando…",
  "admin.apagar": "Apagar",
  "admin.cancelar": "Cancelar",
  "admin.salvo": "Salvo.",
  "admin.apagado": "Apagado.",
  "admin.nenhum": "Nada cadastrado ainda.",
  "admin.naoEncontrado": "Não encontrado.",
  "admin.erroGeral": "Não foi possível salvar. Confira os campos marcados.",
  "admin.confirmarApagar": "Apagar “{nome}”? Isso não pode ser desfeito.",
  "admin.confirmarApagarIngrediente":
    "Apagar “{nome}”? Todas as combinações dele (total: {n}) também serão apagadas. Isso não pode ser desfeito.",
  "admin.usos": "combinações: {n}",
  "admin.resumo": "{i} ingredientes · {c} combinações · {f} fontes",
  "admin.dicaExemplo":
    "Há dados de EXEMPLO (fictícios) no banco. Para apagá-los, pare o app e rode: npm run exemplo:apagar",

  "entrar.titulo": "Entrar no admin",
  "entrar.email": "E-mail",
  "entrar.senha": "Senha",
  "entrar.botao": "Entrar",
  "entrar.erro": "E-mail ou senha incorretos.",
  "entrar.bloqueado": "Muitas tentativas erradas. Espere 15 minutos e tente de novo.",
  "entrar.naoConfigurado":
    "O admin ainda não foi configurado. No computador do projeto, rode: npm run admin:configurar",

  "campo.nome": "Nome",
  "campo.nomeIngles": "Nome em inglês",
  "campo.categoria": "Categoria",
  "campo.descricao": "Descrição curta",
  "campo.origem": "Origem",
  "campo.origem.dica": "Ex.: brasileiro/amazônico",
  "campo.sinonimos": "Sinônimos e nomes regionais",
  "campo.sinonimos.dica":
    "Um por linha. Região opcional depois de uma barra. Ex.: macaxeira | Nordeste",
  "campo.url": "Endereço (URL)",
  "campo.tipoFonte": "Tipo de fonte",
  "campo.licenca": "Licença",
  "campo.licenca.dica": "Ex.: CC BY 4.0, domínio público, própria. Obrigatória.",
  "campo.usoComercial": "A licença permite uso comercial?",
  "campo.acessadoEm": "Data de acesso",
  "campo.observacoes": "Observações",
  "campo.ingredienteA": "Ingrediente",
  "campo.ingredienteB": "Combina com",
  "campo.tipo": "Tipo",
  "campo.intensidade": "Intensidade",
  "campo.explicacao": "Por que combina",
  "campo.status": "Status",
  "campo.fonte": "Fonte",
  "campo.fonte.semFontes": "Cadastre uma fonte antes de cadastrar combinações.",
  "campo.escolha": "— escolha —",
  "campo.fonteIngrediente": "Fonte do cadastro",
  "campo.fonteIngrediente.dica":
    "Opcional. De onde vieram os dados deste ingrediente (nome, sinônimos, descrição).",
  "campo.semFonte": "— sem fonte —",
  "campo.referencia": "Referência na fonte",
  "campo.referencia.dica":
    "Opcional. Endereço ou código do item na fonte, ex.: https://www.wikidata.org/wiki/Q1234",
  "ingrediente.fonte": "Dados do cadastro",
  "ingrediente.verReferencia": "ver na fonte",

  "importar.tipo": "O que você vai importar?",
  "importar.tipo.fontes": "Fontes",
  "importar.tipo.ingredientes": "Ingredientes",
  "importar.tipo.combinacoes": "Combinações",
  "importar.ordem":
    "Importe nesta ordem: primeiro as fontes, depois os ingredientes, por último as combinações.",
  "importar.modelos": "Modelos de planilha (abra no Excel, preencha e salve como CSV):",
  "importar.arquivo": "Arquivo CSV",
  "importar.previa": "Ver prévia (nada é gravado ainda)",
  "importar.resumo":
    "Novas: {novos} · Atualizam um cadastro existente: {atualiza} · Com erro (serão ignoradas): {erros}",
  "importar.confirmar": "Importar as linhas válidas ({n})",
  "importar.nenhumaValida":
    "Nenhuma linha válida para importar. Corrija a planilha e envie de novo.",
  "importar.linha": "Linha",
  "importar.oque": "O quê",
  "importar.situacao": "Situação",
  "importar.acao.novo": "Nova",
  "importar.acao.atualiza": "Atualiza",
  "importar.acao.erro": "Erro",
  "importar.feito": "Linhas gravadas: {n}.",
  "importar.ignoradas": "Linhas com erro, ignoradas: {n}.",
  "importar.falha": "Linha {n}: {erro}",
  "importar.semArquivo": "Escolha um arquivo CSV.",
  "importar.grande": "Arquivo grande demais (máximo 2 MB).",
  "importar.outro": "Importar outro arquivo",
} as const;

export type ChaveDeTexto = keyof typeof ptBR;
