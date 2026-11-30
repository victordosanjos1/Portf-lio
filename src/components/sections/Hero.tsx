import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import { hrefDaSecao } from "@/data/navegacao";
import { perfil } from "@/data/perfil";
import { stack } from "@/data/stack";

/** Quantos itens de cada categoria aparecem no card de código. */
const ITENS_POR_CATEGORIA = 3;

/**
 * Hero da home (#inicio): nome gigante que sobe linha a linha, proposta e
 * ações à esquerda; à direita o card "stack.ts" que se digita depois da
 * abertura (Efeitos.tsx). O h1 é o LCP: o texto existe no HTML desde o início.
 */
export default function Hero() {
  const [primeiro, ...resto] = perfil.nome.split(" ");

  return (
    <section
      id="inicio"
      data-rotulo="Topo"
      aria-labelledby="inicio-titulo"
      className="flex min-h-svh items-center pt-28 pb-16"
    >
      <Container className="grid items-center gap-12 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-7">
          <p className="mb-5 inline-flex items-center gap-2 font-mono text-label text-muted">
            <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-[#3ddc84]" />
            {perfil.disponibilidade}
          </p>
          <h1 id="inicio-titulo" data-linhas="" className="text-display text-fg uppercase [overflow-wrap:anywhere]">
            <span className="l">
              <span>{primeiro}</span>
            </span>
            <span className="l">
              <span className="text-accent">{resto.join(" ")}</span>
            </span>
          </h1>
          <p className="mt-6 max-w-[40ch] text-lead text-muted lg:text-lead-lg">
            {perfil.cargo} em {perfil.notaResposta.split(" · ")[0]}. {perfil.proposta}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button href={hrefDaSecao("projetos")} className="w-full sm:w-auto">
              Ver projetos
            </Button>
            <Button href={hrefDaSecao("contato")} variante="secundario" className="w-full sm:w-auto">
              Fale comigo
            </Button>
          </div>
        </div>

        <CartaoStack />
      </Container>
    </section>
  );
}

/** Card decorativo "stack.ts" (dados de src/data/stack.ts): cada linha acende em sequência. */
function CartaoStack() {
  const linhas = [
    <><span className="text-[#8fb0ff]">export const</span> <span className="text-fg">stack</span> = {"{"}</>,
    ...stack.map((categoria) => (
      <>
        {"  "}
        <span className="text-fg">&quot;{categoria.categoria}&quot;</span>: [
        {categoria.itens.slice(0, ITENS_POR_CATEGORIA).map((item, i) => (
          <span key={item}>
            {i > 0 ? ", " : ""}
            <span className="text-fg">&quot;{item}&quot;</span>
          </span>
        ))}
        ],
      </>
    )),
    <>{"};"}</>,
    <>{" "}</>,
    <>
      <span className="text-[#8fb0ff]">export const</span> <span className="text-fg">foco</span> ={" "}
      <span className="text-fg">&quot;tirar seu processo do caderno&quot;</span>;
      <span className="caret ml-0.5 inline-block h-[1.1em] w-2 translate-y-[3px] bg-accent" />
    </>,
  ];

  return (
    <div
      aria-hidden="true"
      className="hidden min-w-0 overflow-hidden rounded-lg border border-border bg-surface/85 shadow-[0_30px_80px_-30px_rgb(77_124_255/0.45)] lg:col-span-5 lg:block"
    >
      <div className="flex items-center gap-2 border-b border-border px-4 py-2.5">
        <span className="size-2.5 rounded-full bg-border-strong" />
        <span className="size-2.5 rounded-full bg-border-strong" />
        <span className="size-2.5 rounded-full bg-border-strong" />
        <span className="ml-3 font-mono text-label text-muted">stack.ts</span>
      </div>
      <pre className="p-5 font-mono text-[0.8125rem] leading-[1.85] whitespace-pre-wrap text-muted [overflow-wrap:anywhere]">
        <code>
          {linhas.map((linha, i) => (
            <span key={i} className="linha-codigo">
              {linha}
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}
