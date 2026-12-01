"use server";

/**
 * Ações da área admin (o que acontece quando você aperta Salvar, Apagar, Entrar...).
 *
 * REGRA: toda ação começa com `await exigirAdmin()`. Para o servidor, cada ação é
 * como um endereço público; sem essa conferência, qualquer pessoa poderia chamá-la.
 */
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { exigirAdmin, criarSessao, encerrarSessao } from "@/auth/dal";
import { limiteLogin } from "@/auth/limite";
import { conferirSenha } from "@/auth/senha";
import { adminConfigurado } from "@/auth/sessao";
import { banco } from "@/dados/conexao";
import {
  apagarCombinacao,
  apagarFonte,
  apagarIngrediente,
  ErroDeCadastro,
  salvarCombinacao,
  salvarFonte,
  salvarIngrediente,
} from "@/dados/gravacao";
import {
  errosPorCampo,
  esquemaCombinacao,
  esquemaFonte,
  esquemaIngrediente,
  type ErrosDeCampo,
} from "@/dominio/validacao";
import { t } from "@/i18n";

export type EstadoDoFormulario = {
  erros?: ErrosDeCampo;
  mensagem?: string;
  /** O que a pessoa digitou, para não perder o texto quando der erro. */
  valores?: Record<string, string>;
};

function valoresDigitados(formData: FormData): Record<string, string> {
  const valores: Record<string, string> = {};
  formData.forEach((v, k) => {
    if (typeof v === "string" && !k.startsWith("$")) valores[k] = v;
  });
  return valores;
}

function idDoFormulario(formData: FormData): number | undefined {
  const id = Number(formData.get("id"));
  return Number.isInteger(id) && id > 0 ? id : undefined;
}

// ── Entrar e sair ──────────────────────────────────────────────────────

export async function entrar(
  _anterior: EstadoDoFormulario,
  formData: FormData,
): Promise<EstadoDoFormulario> {
  if (!adminConfigurado()) return { mensagem: t("entrar.naoConfigurado") };

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "local";
  if (limiteLogin.bloqueado(ip)) return { mensagem: t("entrar.bloqueado") };

  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const senha = String(formData.get("senha") ?? "");
  const emailCerto = email === process.env.ADMIN_EMAIL!.trim().toLowerCase();
  // Confere a senha mesmo com e-mail errado, para o tempo de resposta não entregar qual dos dois errou.
  const senhaCerta = await conferirSenha(senha, process.env.ADMIN_PASSWORD_HASH!.trim());

  if (!emailCerto || !senhaCerta) {
    limiteLogin.registrarErro(ip);
    return { mensagem: t("entrar.erro"), valores: { email } };
  }
  limiteLogin.limpar(ip);
  await criarSessao();
  redirect("/admin");
}

export async function sair(): Promise<void> {
  await encerrarSessao();
  redirect("/");
}

// ── Ajudante comum para salvar ─────────────────────────────────────────

async function tentarSalvar(
  formData: FormData,
  salvar: () => Promise<unknown>,
  destino: string,
): Promise<EstadoDoFormulario> {
  try {
    await salvar();
  } catch (erro) {
    if (erro instanceof ErroDeCadastro) {
      return { mensagem: erro.message, valores: valoresDigitados(formData) };
    }
    throw erro;
  }
  redirect(destino);
}

// ── Fontes ─────────────────────────────────────────────────────────────

export async function salvarFonteAcao(
  _anterior: EstadoDoFormulario,
  formData: FormData,
): Promise<EstadoDoFormulario> {
  await exigirAdmin();
  const r = esquemaFonte.safeParse(Object.fromEntries(formData));
  if (!r.success) {
    return {
      erros: errosPorCampo(r.error),
      mensagem: t("admin.erroGeral"),
      valores: valoresDigitados(formData),
    };
  }
  return tentarSalvar(
    formData,
    () => salvarFonte(banco(), r.data, idDoFormulario(formData)),
    "/admin/fontes?ok=salvo",
  );
}

export async function apagarFonteAcao(
  _anterior: EstadoDoFormulario,
  formData: FormData,
): Promise<EstadoDoFormulario> {
  await exigirAdmin();
  const id = idDoFormulario(formData);
  if (id) {
    try {
      await apagarFonte(banco(), id);
    } catch (erro) {
      if (erro instanceof ErroDeCadastro) return { mensagem: erro.message };
      throw erro;
    }
  }
  redirect("/admin/fontes?ok=apagado");
}

// ── Ingredientes ───────────────────────────────────────────────────────

export async function salvarIngredienteAcao(
  _anterior: EstadoDoFormulario,
  formData: FormData,
): Promise<EstadoDoFormulario> {
  await exigirAdmin();
  const r = esquemaIngrediente.safeParse(Object.fromEntries(formData));
  if (!r.success) {
    return {
      erros: errosPorCampo(r.error),
      mensagem: t("admin.erroGeral"),
      valores: valoresDigitados(formData),
    };
  }
  return tentarSalvar(
    formData,
    () => salvarIngrediente(banco(), r.data, idDoFormulario(formData)),
    "/admin/ingredientes?ok=salvo",
  );
}

export async function apagarIngredienteAcao(
  _anterior: EstadoDoFormulario,
  formData: FormData,
): Promise<EstadoDoFormulario> {
  await exigirAdmin();
  const id = idDoFormulario(formData);
  if (id) await apagarIngrediente(banco(), id);
  redirect("/admin/ingredientes?ok=apagado");
}

// ── Combinações ────────────────────────────────────────────────────────

export async function salvarCombinacaoAcao(
  _anterior: EstadoDoFormulario,
  formData: FormData,
): Promise<EstadoDoFormulario> {
  await exigirAdmin();
  const r = esquemaCombinacao.safeParse(Object.fromEntries(formData));
  if (!r.success) {
    return {
      erros: errosPorCampo(r.error),
      mensagem: t("admin.erroGeral"),
      valores: valoresDigitados(formData),
    };
  }
  return tentarSalvar(
    formData,
    () => salvarCombinacao(banco(), r.data, idDoFormulario(formData)),
    "/admin/combinacoes?ok=salvo",
  );
}

export async function apagarCombinacaoAcao(
  _anterior: EstadoDoFormulario,
  formData: FormData,
): Promise<EstadoDoFormulario> {
  await exigirAdmin();
  const id = idDoFormulario(formData);
  if (id) await apagarCombinacao(banco(), id);
  redirect("/admin/combinacoes?ok=apagado");
}
