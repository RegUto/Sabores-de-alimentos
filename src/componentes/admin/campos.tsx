/**
 * Peças de formulário do admin: rótulo + campo + dica + mensagem de erro, sempre ligados
 * entre si para leitores de tela (aria-describedby / aria-invalid).
 */
import type { ReactNode } from "react";

export const estiloCampo =
  "w-full rounded-md border-2 border-stone-400 bg-white px-3 py-2 text-stone-900 aria-[invalid=true]:border-red-700 dark:border-stone-500 dark:bg-stone-800 dark:text-stone-100 dark:aria-[invalid=true]:border-red-400";

type Base = {
  nome: string;
  rotulo: string;
  dica?: string;
  erro?: string;
  obrigatorio?: boolean;
};

function Moldura({
  nome,
  rotulo,
  dica,
  erro,
  obrigatorio,
  children,
}: Base & { children: ReactNode }) {
  return (
    <div className="mb-4">
      <label htmlFor={`campo-${nome}`} className="mb-1 block font-medium">
        {rotulo}
        {obrigatorio && (
          <span aria-hidden className="text-red-700 dark:text-red-400">
            {" "}
            *
          </span>
        )}
      </label>
      {children}
      {dica && (
        <p id={`dica-${nome}`} className="mt-1 text-base text-stone-600 dark:text-stone-300">
          {dica}
        </p>
      )}
      {erro && (
        <p id={`erro-${nome}`} className="mt-1 font-medium text-red-800 dark:text-red-300">
          {erro}
        </p>
      )}
    </div>
  );
}

function ligacoes({ nome, dica, erro, obrigatorio }: Base) {
  const descritos = [dica && `dica-${nome}`, erro && `erro-${nome}`].filter(Boolean).join(" ");
  return {
    id: `campo-${nome}`,
    name: nome,
    required: obrigatorio,
    "aria-invalid": erro ? true : undefined,
    "aria-describedby": descritos || undefined,
  };
}

export function CampoTexto(
  props: Base & { valor?: string | null; tipo?: "text" | "url" | "date" | "email" },
) {
  return (
    <Moldura {...props}>
      <input
        type={props.tipo ?? "text"}
        defaultValue={props.valor ?? ""}
        className={estiloCampo}
        {...ligacoes(props)}
      />
    </Moldura>
  );
}

export function CampoAreaDeTexto(props: Base & { valor?: string | null; linhas?: number }) {
  return (
    <Moldura {...props}>
      <textarea
        rows={props.linhas ?? 3}
        defaultValue={props.valor ?? ""}
        className={estiloCampo}
        {...ligacoes(props)}
      />
    </Moldura>
  );
}

export function CampoEscolha(
  props: Base & {
    valor?: string | number | null;
    opcoes: { valor: string | number; texto: string }[];
    vazio?: string;
  },
) {
  return (
    <Moldura {...props}>
      <select
        defaultValue={props.valor == null ? "" : String(props.valor)}
        className={estiloCampo}
        {...ligacoes(props)}
      >
        {props.vazio !== undefined && <option value="">{props.vazio}</option>}
        {props.opcoes.map((o) => (
          <option key={o.valor} value={o.valor}>
            {o.texto}
          </option>
        ))}
      </select>
    </Moldura>
  );
}

export function Aviso({ tipo, children }: { tipo: "erro" | "ok"; children: ReactNode }) {
  const cores =
    tipo === "erro"
      ? "border-red-800 bg-red-50 text-red-900 dark:border-red-400 dark:bg-red-950 dark:text-red-100"
      : "border-green-800 bg-green-50 text-green-900 dark:border-green-400 dark:bg-green-950 dark:text-green-100";
  return (
    <p
      role={tipo === "erro" ? "alert" : "status"}
      className={`mb-4 rounded-md border-2 px-4 py-3 ${cores}`}
    >
      {children}
    </p>
  );
}

export const estiloBotao =
  "rounded-md bg-amber-800 px-4 py-2 font-medium text-white hover:bg-amber-900 disabled:opacity-60";
export const estiloBotaoPerigo =
  "rounded-md border-2 border-red-800 px-4 py-2 font-medium text-red-800 hover:bg-red-50 dark:border-red-400 dark:text-red-300 dark:hover:bg-red-950";
export const estiloLink = "underline underline-offset-4";
