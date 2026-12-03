"use client";

/**
 * Formulários do admin. Ficam do lado do navegador só para mostrar os erros
 * sem recarregar a página; quem confere e grava é sempre o servidor (src/app/admin/acoes.ts).
 */
import { useActionState } from "react";
import Link from "next/link";
import {
  apagarCombinacaoAcao,
  apagarFonteAcao,
  apagarIngredienteAcao,
  entrar,
  salvarCombinacaoAcao,
  salvarFonteAcao,
  salvarIngredienteAcao,
  type EstadoDoFormulario,
} from "@/app/admin/acoes";
import { CATEGORIAS } from "@/dominio/categorias";
import { STATUS, TIPOS } from "@/dominio/combinacoes";
import { TIPOS_FONTE, USO_COMERCIAL } from "@/dominio/validacao";
import { nomeCategoria, t, type ChaveDeTexto } from "@/i18n";
import {
  Aviso,
  CampoAreaDeTexto,
  CampoEscolha,
  CampoTexto,
  estiloBotao,
  estiloBotaoPerigo,
  estiloLink,
} from "./campos";

const inicial: EstadoDoFormulario = {};

/**
 * Depois de enviar, o React limpa o formulário; as caixas de escolha não voltam sozinhas
 * para o que a pessoa tinha escolhido. Dar uma "chave" nova a cada resposta do servidor
 * faz o formulário ser montado de novo, já com os valores digitados.
 */
const chaves = new WeakMap<object, number>();
let contador = 0;
function chaveDe(estado: EstadoDoFormulario): number {
  if (!chaves.has(estado)) chaves.set(estado, ++contador);
  return chaves.get(estado)!;
}

/** Valor do campo: o que a pessoa acabou de digitar (se deu erro) ou o que está salvo. */
function valor(estado: EstadoDoFormulario, campo: string, salvo?: string | number | null) {
  return estado.valores?.[campo] ?? (salvo == null ? "" : String(salvo));
}

function Rodape({ pendente, voltar }: { pendente: boolean; voltar: string }) {
  return (
    <div className="mt-6 flex items-center gap-4">
      <button type="submit" disabled={pendente} className={estiloBotao}>
        {pendente ? t("admin.salvando") : t("admin.salvar")}
      </button>
      <Link href={voltar} className={estiloLink}>
        {t("admin.cancelar")}
      </Link>
    </div>
  );
}

// ── Entrar ─────────────────────────────────────────────────────────────

export function FormEntrar() {
  const [estado, acao, pendente] = useActionState(entrar, inicial);
  return (
    <form key={chaveDe(estado)} action={acao} className="max-w-sm">
      {estado.mensagem && <Aviso tipo="erro">{estado.mensagem}</Aviso>}
      <CampoTexto
        nome="email"
        tipo="email"
        rotulo={t("entrar.email")}
        valor={estado.valores?.email}
        obrigatorio
      />
      <div className="mb-4">
        <label htmlFor="campo-senha" className="mb-1 block font-medium">
          {t("entrar.senha")}
        </label>
        <input
          id="campo-senha"
          name="senha"
          type="password"
          required
          autoComplete="current-password"
          className="w-full rounded-md border-2 border-linha-forte bg-superficie px-3 py-2 text-texto focus:border-destaque"
        />
      </div>
      <button type="submit" disabled={pendente} className={estiloBotao}>
        {t("entrar.botao")}
      </button>
    </form>
  );
}

// ── Fonte ──────────────────────────────────────────────────────────────

type Fonte = {
  id: number;
  nome: string;
  url: string | null;
  tipo: string;
  licenca: string;
  usoComercial: string;
  acessadoEm: string | null;
  observacoes: string | null;
};

export function FormFonte({ fonte }: { fonte?: Fonte }) {
  const [e, acao, pendente] = useActionState(salvarFonteAcao, inicial);
  const erro = (c: string) => e.erros?.[c];
  return (
    <form key={chaveDe(e)} action={acao} noValidate className="max-w-xl">
      {e.mensagem && <Aviso tipo="erro">{e.mensagem}</Aviso>}
      {fonte && <input type="hidden" name="id" value={fonte.id} />}
      <CampoTexto
        nome="nome"
        rotulo={t("campo.nome")}
        valor={valor(e, "nome", fonte?.nome)}
        erro={erro("nome")}
        obrigatorio
      />
      <CampoEscolha
        nome="tipo"
        rotulo={t("campo.tipoFonte")}
        valor={valor(e, "tipo", fonte?.tipo)}
        vazio={t("campo.escolha")}
        opcoes={TIPOS_FONTE.map((v) => ({ valor: v, texto: t(`tipoFonte.${v}`) }))}
        erro={erro("tipo")}
        obrigatorio
      />
      <CampoTexto
        nome="licenca"
        rotulo={t("campo.licenca")}
        dica={t("campo.licenca.dica")}
        valor={valor(e, "licenca", fonte?.licenca)}
        erro={erro("licenca")}
        obrigatorio
      />
      <CampoEscolha
        nome="usoComercial"
        rotulo={t("campo.usoComercial")}
        valor={valor(e, "usoComercial", fonte?.usoComercial ?? "INCERTO")}
        opcoes={USO_COMERCIAL.map((v) => ({ valor: v, texto: t(`usoComercial.${v}`) }))}
        erro={erro("usoComercial")}
        obrigatorio
      />
      <CampoTexto
        nome="url"
        tipo="url"
        rotulo={t("campo.url")}
        valor={valor(e, "url", fonte?.url)}
        erro={erro("url")}
      />
      <CampoTexto
        nome="acessadoEm"
        tipo="date"
        rotulo={t("campo.acessadoEm")}
        valor={valor(e, "acessadoEm", fonte?.acessadoEm)}
        erro={erro("acessadoEm")}
      />
      <CampoAreaDeTexto
        nome="observacoes"
        rotulo={t("campo.observacoes")}
        valor={valor(e, "observacoes", fonte?.observacoes)}
      />
      <Rodape pendente={pendente} voltar="/admin/fontes" />
    </form>
  );
}

// ── Ingrediente ────────────────────────────────────────────────────────

type Ingrediente = {
  id: number;
  nome: string;
  nomeIngles: string | null;
  categoria: string;
  descricao: string | null;
  origem: string | null;
  sinonimosTexto: string;
  fonteId: number | null;
  referencia: string | null;
};

export function FormIngrediente({
  ingrediente,
  fontes,
}: {
  ingrediente?: Ingrediente;
  fontes: { id: number; nome: string; licenca: string }[];
}) {
  const [e, acao, pendente] = useActionState(salvarIngredienteAcao, inicial);
  const erro = (c: string) => e.erros?.[c];
  const i = ingrediente;
  return (
    <form key={chaveDe(e)} action={acao} noValidate className="max-w-xl">
      {e.mensagem && <Aviso tipo="erro">{e.mensagem}</Aviso>}
      {i && <input type="hidden" name="id" value={i.id} />}
      <CampoTexto
        nome="nome"
        rotulo={t("campo.nome")}
        valor={valor(e, "nome", i?.nome)}
        erro={erro("nome")}
        obrigatorio
      />
      <CampoEscolha
        nome="categoria"
        rotulo={t("campo.categoria")}
        valor={valor(e, "categoria", i?.categoria)}
        vazio={t("campo.escolha")}
        opcoes={CATEGORIAS.map((c) => ({ valor: c, texto: nomeCategoria(c) }))}
        erro={erro("categoria")}
        obrigatorio
      />
      <CampoAreaDeTexto
        nome="sinonimos"
        rotulo={t("campo.sinonimos")}
        dica={t("campo.sinonimos.dica")}
        valor={valor(e, "sinonimos", i?.sinonimosTexto)}
        erro={erro("sinonimos")}
      />
      <CampoTexto
        nome="nomeIngles"
        rotulo={t("campo.nomeIngles")}
        valor={valor(e, "nomeIngles", i?.nomeIngles)}
      />
      <CampoAreaDeTexto
        nome="descricao"
        rotulo={t("campo.descricao")}
        valor={valor(e, "descricao", i?.descricao)}
      />
      <CampoTexto
        nome="origem"
        rotulo={t("campo.origem")}
        dica={t("campo.origem.dica")}
        valor={valor(e, "origem", i?.origem)}
      />
      <CampoEscolha
        nome="fonteId"
        rotulo={t("campo.fonteIngrediente")}
        dica={t("campo.fonteIngrediente.dica")}
        valor={valor(e, "fonteId", i?.fonteId)}
        vazio={t("campo.semFonte")}
        opcoes={fontes.map((f) => ({ valor: f.id, texto: `${f.nome} (${f.licenca})` }))}
        erro={erro("fonteId")}
      />
      <CampoTexto
        nome="referencia"
        rotulo={t("campo.referencia")}
        dica={t("campo.referencia.dica")}
        valor={valor(e, "referencia", i?.referencia)}
        erro={erro("referencia")}
      />
      <Rodape pendente={pendente} voltar="/admin/ingredientes" />
    </form>
  );
}

// ── Combinação ─────────────────────────────────────────────────────────

type Combinacao = {
  id: number;
  ingredienteAId: number;
  ingredienteBId: number;
  tipo: string;
  intensidade: number;
  explicacao: string;
  status: string;
  fonteId: number;
};

export function FormCombinacao({
  combinacao,
  ingredientes,
  fontes,
}: {
  combinacao?: Combinacao;
  ingredientes: { id: number; nome: string }[];
  fontes: { id: number; nome: string; licenca: string }[];
}) {
  const [e, acao, pendente] = useActionState(salvarCombinacaoAcao, inicial);
  const erro = (c: string) => e.erros?.[c];
  const c = combinacao;
  const opcoesIngredientes = ingredientes.map((i) => ({ valor: i.id, texto: i.nome }));

  if (fontes.length === 0) {
    return (
      <Aviso tipo="erro">
        {t("campo.fonte.semFontes")}{" "}
        <Link href="/admin/fontes/nova" className={estiloLink}>
          {t("admin.fontes")}
        </Link>
      </Aviso>
    );
  }

  return (
    <form key={chaveDe(e)} action={acao} noValidate className="max-w-xl">
      {e.mensagem && <Aviso tipo="erro">{e.mensagem}</Aviso>}
      {c && <input type="hidden" name="id" value={c.id} />}
      <CampoEscolha
        nome="ingredienteAId"
        rotulo={t("campo.ingredienteA")}
        valor={valor(e, "ingredienteAId", c?.ingredienteAId)}
        vazio={t("campo.escolha")}
        opcoes={opcoesIngredientes}
        erro={erro("ingredienteAId")}
        obrigatorio
      />
      <CampoEscolha
        nome="ingredienteBId"
        rotulo={t("campo.ingredienteB")}
        valor={valor(e, "ingredienteBId", c?.ingredienteBId)}
        vazio={t("campo.escolha")}
        opcoes={opcoesIngredientes}
        erro={erro("ingredienteBId")}
        obrigatorio
      />
      <CampoEscolha
        nome="tipo"
        rotulo={t("campo.tipo")}
        valor={valor(e, "tipo", c?.tipo)}
        vazio={t("campo.escolha")}
        opcoes={TIPOS.map((v) => ({
          valor: v,
          texto: `${t(`tipo.${v}`)} — ${t(`tipo.${v}.explica`)}`,
        }))}
        erro={erro("tipo")}
        obrigatorio
      />
      <CampoEscolha
        nome="intensidade"
        rotulo={t("campo.intensidade")}
        valor={valor(e, "intensidade", c?.intensidade ?? 2)}
        opcoes={[1, 2, 3].map((n) => ({
          valor: n,
          texto: `${n} — ${t(`intensidade.${n}` as ChaveDeTexto)}`,
        }))}
        erro={erro("intensidade")}
        obrigatorio
      />
      <CampoAreaDeTexto
        nome="explicacao"
        rotulo={t("campo.explicacao")}
        valor={valor(e, "explicacao", c?.explicacao)}
        erro={erro("explicacao")}
        linhas={4}
        obrigatorio
      />
      <CampoEscolha
        nome="status"
        rotulo={t("campo.status")}
        valor={valor(e, "status", c?.status ?? "NAO_VERIFICADO")}
        opcoes={STATUS.map((v) => ({ valor: v, texto: t(`status.${v}`) }))}
        erro={erro("status")}
        obrigatorio
      />
      <CampoEscolha
        nome="fonteId"
        rotulo={t("campo.fonte")}
        valor={valor(e, "fonteId", c?.fonteId)}
        vazio={t("campo.escolha")}
        opcoes={fontes.map((f) => ({ valor: f.id, texto: `${f.nome} (${f.licenca})` }))}
        erro={erro("fonteId")}
        obrigatorio
      />
      <Rodape pendente={pendente} voltar="/admin/combinacoes" />
    </form>
  );
}

// ── Botão de apagar (pede confirmação) ─────────────────────────────────

const ACOES_DE_APAGAR = {
  fonte: apagarFonteAcao,
  ingrediente: apagarIngredienteAcao,
  combinacao: apagarCombinacaoAcao,
};

export function BotaoApagar({
  qual,
  id,
  confirmacao,
}: {
  qual: keyof typeof ACOES_DE_APAGAR;
  id: number;
  confirmacao: string;
}) {
  const [e, acao, pendente] = useActionState(ACOES_DE_APAGAR[qual], inicial);
  return (
    <form
      action={acao}
      onSubmit={(ev) => {
        if (!window.confirm(confirmacao)) ev.preventDefault();
      }}
      className="mt-10 border-t border-linha pt-6"
    >
      {e.mensagem && <Aviso tipo="erro">{e.mensagem}</Aviso>}
      <input type="hidden" name="id" value={id} />
      <button type="submit" disabled={pendente} className={estiloBotaoPerigo}>
        {t("admin.apagar")}
      </button>
    </form>
  );
}
