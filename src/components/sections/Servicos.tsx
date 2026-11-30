import Button from "@/components/ui/Button";
import Section from "@/components/ui/Section";
import { servicos } from "@/data/servicos";
import { mensagemOrcamento, whatsappUrl } from "@/lib/links";

/** Distância do topo em que cada card gruda (px); cada um desce um pouco para formar a pilha. */
const TOPO_PILHA = 110;
const DEGRAU_PILHA = 20;

/** Fundo de cada card da pilha; o último é o destaque azul. */
const FUNDOS = ["bg-surface/90 border border-border", "bg-[#181b26]/95 border border-border", "bg-accent text-on-accent"];

/**
 * Seção Serviços (#servicos): cards que grudam no topo e se empilham ao
 * rolar; o de baixo encolhe quando o próximo sobe (Efeitos.tsx, [data-pilha]).
 * "Pedir orçamento" abre o WhatsApp com a mensagem citando o serviço.
 */
export default function Servicos() {
  return (
    <Section id="servicos" rotulo="Serviços" titulo="O que eu faço">
      <ul data-pilha="" className="pilha grid gap-6">
        {servicos.map((servico, indice) => {
          const destaque = indice === servicos.length - 1;
          return (
            <li
              key={servico.id}
              style={{ top: TOPO_PILHA + indice * DEGRAU_PILHA }}
              className={`min-h-[44vh] rounded-lg backdrop-blur-sm ${FUNDOS[indice % FUNDOS.length]}`}
            >
              <article className="grid gap-5 p-7 md:p-14">
                <span className={`font-mono text-label ${destaque ? "text-on-accent/75" : "text-muted"}`}>
                  {String(indice + 1).padStart(2, "0")} / {servico.titulo}
                </span>
                <h3 className="text-[clamp(2rem,6vw,4.5rem)] leading-[0.9] font-extrabold tracking-[-0.04em] uppercase">
                  {servico.titulo}
                </h3>
                <p className={`max-w-[40ch] text-lead ${destaque ? "" : "text-muted"}`}>{servico.descricao}</p>
                <div>
                  <Button
                    href={whatsappUrl(mensagemOrcamento(servico.titulo))}
                    variante="secundario"
                    className={destaque ? "border-on-accent text-on-accent hover:border-on-accent" : ""}
                  >
                    Pedir orçamento
                    <span className="sr-only"> de {servico.titulo}</span>
                  </Button>
                </div>
              </article>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
