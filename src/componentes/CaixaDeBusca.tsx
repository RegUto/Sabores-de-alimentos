"use client";

/**
 * Caixa de busca com sugestões (autocomplete).
 *
 * Teclado: setas ↑ ↓ escolhem, Enter abre, Esc fecha as sugestões.
 * Leitores de tela recebem os avisos certos (padrão "combobox" de acessibilidade).
 */
import { useId, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { buscar, type EntradaDoIndice } from "@/dominio/busca";
import { nomeCategoria, t } from "@/i18n";
import { SeloExemplo } from "./SeloExemplo";

export function CaixaDeBusca({ indice }: { indice: EntradaDoIndice[] }) {
  const router = useRouter();
  const id = useId();
  const [termo, setTermo] = useState("");
  const [aberta, setAberta] = useState(false);
  const [ativo, setAtivo] = useState(-1);

  const resultados = useMemo(() => buscar(termo, indice), [termo, indice]);
  const mostrarLista = aberta && termo.trim() !== "";
  const idLista = `${id}-lista`;
  const idOpcao = (i: number) => `${id}-opcao-${i}`;

  function abrir(slug: string) {
    router.push(`/ingrediente/${slug}`);
  }

  function aoApertarTecla(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setAberta(true);
      setAtivo((i) => (resultados.length ? (i + 1) % resultados.length : -1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setAtivo((i) => (resultados.length ? (i <= 0 ? resultados.length - 1 : i - 1) : -1));
    } else if (e.key === "Enter") {
      const escolhido = resultados[ativo] ?? resultados[0];
      if (escolhido) {
        e.preventDefault();
        abrir(escolhido.slug);
      }
    } else if (e.key === "Escape") {
      setAberta(false);
      setAtivo(-1);
    }
  }

  if (indice.length === 0) {
    return <p className="mt-6 text-lg">{t("busca.vazio")}</p>;
  }

  return (
    <div className="relative mt-6">
      <label htmlFor={`${id}-campo`} className="mb-1 block font-medium">
        {t("busca.rotulo")}
      </label>
      <input
        id={`${id}-campo`}
        type="search"
        role="combobox"
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        enterKeyHint="search"
        placeholder={t("busca.dica")}
        aria-expanded={mostrarLista}
        aria-controls={idLista}
        aria-autocomplete="list"
        aria-activedescendant={mostrarLista && ativo >= 0 ? idOpcao(ativo) : undefined}
        value={termo}
        onChange={(e) => {
          setTermo(e.target.value);
          setAberta(true);
          setAtivo(-1);
        }}
        onFocus={() => setAberta(true)}
        onBlur={() => setAberta(false)}
        onKeyDown={aoApertarTecla}
        className="w-full rounded-lg border-2 border-stone-400 bg-white px-4 py-3 text-xl text-stone-900 placeholder:text-stone-500 focus:border-amber-700 dark:border-stone-500 dark:bg-stone-800 dark:text-stone-100 dark:placeholder:text-stone-400"
      />

      {/* Aviso falado para leitores de tela quando a lista muda. */}
      <p className="sr-only" aria-live="polite">
        {mostrarLista && resultados.length > 0
          ? t("busca.quantidade", { n: resultados.length })
          : ""}
      </p>

      <ul
        id={idLista}
        role="listbox"
        aria-label={t("busca.rotulo")}
        hidden={!mostrarLista}
        className="absolute z-10 mt-1 max-h-[60vh] w-full overflow-y-auto rounded-lg border-2 border-stone-300 bg-white dark:border-stone-600 dark:bg-stone-800"
      >
        {resultados.map((r, i) => (
          <li
            key={r.slug}
            id={idOpcao(i)}
            role="option"
            aria-selected={i === ativo}
            // onMouseDown (e não onClick) para escolher antes de o campo perder o foco.
            onMouseDown={(e) => {
              e.preventDefault();
              abrir(r.slug);
            }}
            onMouseEnter={() => setAtivo(i)}
            className={`flex cursor-pointer flex-wrap items-baseline gap-x-2 px-4 py-3 ${
              i === ativo ? "bg-amber-100 dark:bg-stone-700" : ""
            }`}
          >
            <span className="text-lg font-medium">{r.nome}</span>
            {r.achadoPor && (
              <span className="text-stone-600 dark:text-stone-300">
                ({t("busca.achadoPor", { nome: r.achadoPor })})
              </span>
            )}
            <span className="text-base text-stone-600 dark:text-stone-300">
              · {nomeCategoria(r.categoria)}
            </span>
            {r.exemplo && <SeloExemplo />}
          </li>
        ))}
        {mostrarLista && resultados.length === 0 && (
          <li role="option" aria-selected={false} aria-disabled className="px-4 py-3">
            {t("busca.nenhum", { termo: termo.trim() })}
          </li>
        )}
      </ul>
    </div>
  );
}
