import type { ReactNode } from "react";
import Container from "@/components/ui/Container";

interface SectionProps {
  /** Id da âncora (ex.: "sobre"). O h2 recebe o id "<id>-titulo". */
  id: string;
  /** Nome curto da seção no marcador lateral (ex.: "Sobre"). */
  rotulo: string;
  titulo: string;
  /** Texto curto opcional sob o título. */
  descricao?: string;
  children: ReactNode;
  /** `true`: em lg+ o cabeçalho fica à esquerda (5 col) e o conteúdo à direita (7 col). */
  ladoALado?: boolean;
  className?: string;
}

/**
 * Seção da home: título grande em caixa alta que sobe de dentro de uma
 * máscara ao entrar na tela ([data-linhas], Efeitos.tsx) e h2 que nomeia a
 * região (aria-labelledby). `rotulo` alimenta o marcador lateral.
 */
export default function Section({
  id,
  rotulo,
  titulo,
  descricao,
  children,
  ladoALado = false,
  className = "",
}: SectionProps) {
  const tituloId = `${id}-titulo`;

  return (
    <section
      id={id}
      data-rotulo={rotulo}
      aria-labelledby={tituloId}
      className={`scroll-mt-16 py-24 md:py-32 ${className}`}
    >
      <Container className={ladoALado ? "lg:grid lg:grid-cols-12 lg:gap-12" : ""}>
        <div className={`mb-10 md:mb-14 ${ladoALado ? "lg:col-span-5 lg:mb-0" : ""}`}>
          <h2
            id={tituloId}
            data-linhas=""
            className="text-[clamp(2.4rem,8vw,5.5rem)] leading-[0.9] font-extrabold tracking-[-0.04em] text-fg uppercase"
          >
            <span className="l">
              <span>{titulo}</span>
            </span>
          </h2>
          {descricao ? (
            <p className="mt-5 max-w-[60ch] text-corpo text-muted md:text-corpo-lg">{descricao}</p>
          ) : null}
        </div>
        {ladoALado ? <div className="min-w-0 lg:col-span-7">{children}</div> : children}
      </Container>
    </section>
  );
}
