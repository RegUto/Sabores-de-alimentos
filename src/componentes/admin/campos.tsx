/**
 * Peças de formulário do admin: rótulo + campo + dica + mensagem de erro, sempre ligados
 * entre si para leitores de tela (aria-describedby / aria-invalid).
 */
import type { ReactNode } from "react";

export const estiloCampo =
  "w-full rounded-md border-2 border-linha-forte bg-superficie px-3 py-2 text-texto placeholder:text-texto-fraco focus:border-destaque aria-[invalid=true]:border-erro";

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
          <span aria-hidden className="text-erro">
            {" "}
            *
          </span>
        )}
      </label>
      {children}
      {dica && (
        <p id={`dica-${nome}`} className="mt-1 text-base text-texto-suave">
          {dica}
        </p>
      )}
      {erro && (
        <p id={`erro-${nome}`} className="mt-1 font-medium text-erro">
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
    tipo === "erro" ? "border-erro bg-superficie text-texto" : "border-ok bg-superficie text-texto";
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
  "rounded-md bg-destaque px-4 py-2 font-semibold text-fundo hover:bg-destaque-forte disabled:opacity-60";
export const estiloBotaoPerigo =
  "rounded-md border-2 border-erro px-4 py-2 font-medium text-erro hover:bg-superficie-forte";
export const estiloLink = "underline underline-offset-4";
