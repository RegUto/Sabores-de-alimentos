import Link from "next/link";
import { CATEGORIAS } from "@/dominio/categorias";
import { TIPOS, temFiltro, type Filtros } from "@/dominio/combinacoes";
import { nomeCategoria, t } from "@/i18n";

const campo =
  "w-full rounded-md border-2 border-stone-400 bg-white px-3 py-2 text-stone-900 dark:border-stone-500 dark:bg-stone-800 dark:text-stone-100";

/**
 * Filtros da página do ingrediente. É um formulário comum: os filtros vão para o
 * endereço da página (?categoria=...), então funcionam até sem JavaScript e podem ser salvos como favorito.
 */
export function FormFiltros({ filtros, slug }: { filtros: Filtros; slug: string }) {
  return (
    <form
      method="get"
      action={`/ingrediente/${slug}`}
      className="mt-6 rounded-lg bg-stone-100 p-4 dark:bg-stone-800/60"
    >
      <fieldset>
        <legend className="mb-2 text-lg font-semibold">{t("filtros.titulo")}</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block">{t("filtros.categoria")}</span>
            <select name="categoria" defaultValue={filtros.categoria ?? ""} className={campo}>
              <option value="">{t("filtros.todas")}</option>
              {CATEGORIAS.map((c) => (
                <option key={c} value={c}>
                  {nomeCategoria(c)}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block">{t("filtros.tipo")}</span>
            <select name="tipo" defaultValue={filtros.tipo ?? ""} className={campo}>
              <option value="">{t("filtros.todos")}</option>
              {TIPOS.map((tipo) => (
                <option key={tipo} value={tipo}>
                  {t(`tipo.${tipo}`)}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="mt-3 flex items-center gap-2">
          <input
            type="checkbox"
            name="validados"
            value="1"
            defaultChecked={filtros.soValidados}
            className="size-5 accent-amber-700"
          />
          {t("filtros.soValidados")}
        </label>
      </fieldset>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <button
          type="submit"
          className="rounded-md bg-amber-800 px-4 py-2 font-medium text-white hover:bg-amber-900"
        >
          {t("filtros.aplicar")}
        </button>
        {temFiltro(filtros) && (
          <Link href={`/ingrediente/${slug}`} className="underline underline-offset-4">
            {t("filtros.limpar")}
          </Link>
        )}
      </div>
    </form>
  );
}
