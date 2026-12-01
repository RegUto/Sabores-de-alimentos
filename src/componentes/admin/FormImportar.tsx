"use client";

/**
 * Tela de importação de CSV: escolher o tipo e o arquivo → ver a prévia → confirmar.
 */
import { useActionState } from "react";
import { importarCsvAcao, type EstadoDaImportacao } from "@/app/admin/importar/acoes";
import { TIPOS_IMPORTACAO } from "@/dominio/csv";
import { t } from "@/i18n";
import { Aviso, estiloBotao, estiloCampo, estiloLink } from "./campos";

const inicial: EstadoDaImportacao = {};

const COR_DA_ACAO = {
  novo: "text-green-900 dark:text-green-200",
  atualiza: "text-sky-900 dark:text-sky-200",
  erro: "text-red-800 dark:text-red-300 font-semibold",
};

export function FormImportar() {
  const [e, acao, pendente] = useActionState(importarCsvAcao, inicial);
  const validas = e.previa ? e.previa.novos + e.previa.atualiza : 0;

  // Depois de importar: mostra o resultado e um link para começar de novo.
  if (e.resultado) {
    return (
      <div>
        <Aviso tipo="ok">{t("importar.feito", { n: e.resultado.gravadas })}</Aviso>
        {e.resultado.ignoradas > 0 && (
          <p className="mb-2">{t("importar.ignoradas", { n: e.resultado.ignoradas })}</p>
        )}
        {e.resultado.falhas.length > 0 && (
          <ul className="mb-4 list-disc pl-6 text-red-800 dark:text-red-300">
            {e.resultado.falhas.map((f) => (
              <li key={f.numero}>{t("importar.falha", { n: f.numero, erro: f.erro })}</li>
            ))}
          </ul>
        )}
        <a href="/admin/importar" className={estiloLink}>
          {t("importar.outro")}
        </a>
      </div>
    );
  }

  return (
    <div>
      <p className="mb-2">{t("importar.ordem")}</p>
      <p className="mb-1">{t("importar.modelos")}</p>
      <ul className="mb-6 flex flex-wrap gap-x-5">
        {TIPOS_IMPORTACAO.map((tipo) => (
          <li key={tipo}>
            <a href={`/modelos/${tipo}.csv`} download className={estiloLink}>
              {t(`importar.tipo.${tipo}`)}.csv
            </a>
          </li>
        ))}
      </ul>

      {e.mensagem && <Aviso tipo="erro">{e.mensagem}</Aviso>}

      {/* Passo 1: escolher o arquivo e ver a prévia. */}
      <form action={acao} className="max-w-xl">
        <input type="hidden" name="etapa" value="previa" />
        <div className="mb-4">
          <label htmlFor="campo-tipo" className="mb-1 block font-medium">
            {t("importar.tipo")}
          </label>
          <select
            id="campo-tipo"
            name="tipo"
            defaultValue={e.tipo ?? "fontes"}
            className={estiloCampo}
          >
            {TIPOS_IMPORTACAO.map((tipo) => (
              <option key={tipo} value={tipo}>
                {t(`importar.tipo.${tipo}`)}
              </option>
            ))}
          </select>
        </div>
        <div className="mb-4">
          <label htmlFor="campo-arquivo" className="mb-1 block font-medium">
            {t("importar.arquivo")}
          </label>
          <input
            id="campo-arquivo"
            name="arquivo"
            type="file"
            accept=".csv,text/csv"
            required
            className="block w-full text-base"
          />
        </div>
        <button type="submit" disabled={pendente} className={estiloBotao}>
          {t("importar.previa")}
        </button>
      </form>

      {/* Passo 2: prévia e confirmação. */}
      {e.previa && (
        <section className="mt-8" aria-live="polite">
          {e.previa.erroGeral ? (
            <Aviso tipo="erro">{e.previa.erroGeral}</Aviso>
          ) : (
            <>
              <p className="mb-3 text-lg">
                {t("importar.resumo", {
                  novos: e.previa.novos,
                  atualiza: e.previa.atualiza,
                  erros: e.previa.comErro,
                })}
              </p>

              {validas > 0 ? (
                <form action={acao} className="mb-6">
                  <input type="hidden" name="etapa" value="confirmar" />
                  <input type="hidden" name="tipo" value={e.tipo} />
                  <input type="hidden" name="texto" value={e.texto} />
                  <button type="submit" disabled={pendente} className={estiloBotao}>
                    {t("importar.confirmar", { n: validas })}
                  </button>
                </form>
              ) : (
                <Aviso tipo="erro">{t("importar.nenhumaValida")}</Aviso>
              )}

              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-base">
                  <thead>
                    <tr className="border-b-2 border-stone-400">
                      <th scope="col" className="py-2 pr-3">
                        {t("importar.linha")}
                      </th>
                      <th scope="col" className="py-2 pr-3">
                        {t("importar.oque")}
                      </th>
                      <th scope="col" className="py-2">
                        {t("importar.situacao")}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {e.previa.linhas.map((l) => (
                      <tr
                        key={l.numero}
                        className="border-b border-stone-300 align-top dark:border-stone-600"
                      >
                        <td className="py-2 pr-3">{l.numero}</td>
                        <td className="py-2 pr-3">{l.descricao}</td>
                        <td className={`py-2 ${COR_DA_ACAO[l.acao]}`}>
                          {t(`importar.acao.${l.acao}`)}
                          {l.erros.length > 0 && (
                            <ul className="list-disc pl-5 font-normal">
                              {l.erros.map((erro) => (
                                <li key={erro}>{erro}</li>
                              ))}
                            </ul>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      )}
    </div>
  );
}
