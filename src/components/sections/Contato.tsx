import { ArrowUpRight, ExternalLink, Mail, MessageCircle, type LucideIcon } from "lucide-react";
import { ehLinkExterno } from "@/components/ui/Button";
import { perfil } from "@/data/perfil";
import { ehPreenchido, ehUrlExterna, mailtoUrl, whatsappUrl } from "@/lib/links";

/** Mensagem pré-preenchida do botão de WhatsApp da seção Contato. */
const MENSAGEM_WHATSAPP = "Olá! Vi seu portfólio e quero conversar sobre um projeto.";

interface LinhaContato {
  rotulo: string;
  href: string;
  icone: LucideIcon;
  /** Texto secundário (endereço, número, perfil). Omitido enquanto for placeholder. */
  valor?: string;
  /** Linha em destaque (estilo do botão primário). */
  destaque?: boolean;
}

/** Tira o protocolo e a barra final para exibir a URL de forma curta. */
function urlCurta(url: string): string {
  return url.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/+$/, "");
}

/**
 * Monta as linhas de contato a partir de src/data/perfil.ts.
 * WhatsApp sempre aparece (com o fallback "/#contato" de whatsappUrl), para a
 * seção nunca ficar sem botão. E-mail só quando preenchido (mailtoUrl devolve
 * null com placeholder); LinkedIn e GitHub só com URL http(s)
 * (docs/03-design.md).
 */
function linhasDeContato(): LinhaContato[] {
  const { email, whatsapp, linkedin, github } = perfil.contatos;
  const linhas: LinhaContato[] = [
    {
      rotulo: "WhatsApp",
      href: whatsappUrl(MENSAGEM_WHATSAPP, whatsapp),
      icone: MessageCircle,
      valor: ehPreenchido(whatsapp) ? whatsapp : undefined,
      destaque: true,
    },
  ];
  const mailto = mailtoUrl(email);
  if (mailto) {
    linhas.push({ rotulo: "E-mail", href: mailto, icone: Mail, valor: email.trim() });
  }
  if (ehUrlExterna(linkedin)) {
    linhas.push({ rotulo: "LinkedIn", href: linkedin.trim(), icone: ExternalLink, valor: urlCurta(linkedin.trim()) });
  }
  if (ehUrlExterna(github)) {
    linhas.push({ rotulo: "GitHub", href: github.trim(), icone: ExternalLink, valor: urlCurta(github.trim()) });
  }
  return linhas;
}

/** WhatsApp legível: 5547999635023 -> (47) 99963-5023. */
function telefone(digitos: string): string {
  const d = digitos.replace(/\D/g, "").replace(/^55/, "");
  return d.length === 11 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : digitos;
}

/**
 * Seção Contato (#contato). Sem formulário: o WhatsApp é um botão largo em
 * destaque e e-mail, LinkedIn e GitHub viram cards abaixo.
 */
export default function Contato() {
  const [whatsapp, ...outras] = linhasDeContato();
  const externo = (href: string) => (ehLinkExterno(href) ? { target: "_blank", rel: "noopener noreferrer" } : {});

  return (
    <section id="contato" data-rotulo="Contato" aria-labelledby="contato-titulo" className="scroll-mt-16 pt-32 pb-16">
      <div className="mx-auto w-full max-w-site px-4 sm:px-6">
        <h2
          id="contato-titulo"
          data-linhas=""
          className="text-[clamp(3rem,11vw,9rem)] leading-[0.9] font-extrabold tracking-[-0.045em] uppercase"
        >
          <span className="l"><span>Vamos</span></span>
          <span className="l"><span className="text-accent">conversar?</span></span>
        </h2>
        <p className="mt-6 mb-8 max-w-[50ch] text-lead text-muted">{perfil.chamadaContato}</p>

        <a
          href={whatsapp.href}
          {...externo(whatsapp.href)}
          className="flex flex-wrap items-center justify-between gap-4 rounded-lg bg-accent px-7 py-7 text-[clamp(1.4rem,3vw,2.2rem)] font-extrabold tracking-[-0.02em] text-on-accent transition-[transform,background-color] duration-200 ease-out hover:bg-accent-hover motion-safe:active:scale-[0.98] md:px-8"
        >
          <span>Chamar no WhatsApp ↗</span>
          {whatsapp.valor ? <span className="font-mono text-pequeno font-medium">{telefone(whatsapp.valor)}</span> : null}
          {ehLinkExterno(whatsapp.href) ? <span className="sr-only"> (abre em nova aba)</span> : null}
        </a>

        <ul className="mt-4 grid gap-4 md:grid-cols-3">
          {outras.map((linha) => (
            <li key={linha.rotulo}>
              <a
                href={linha.href}
                {...externo(linha.href)}
                className="group flex min-h-20 items-center justify-between gap-3 rounded-md border border-border bg-surface/60 px-6 py-5 transition-[border-color,transform] duration-150 ease-out hover:border-border-strong motion-safe:active:scale-[0.97]"
              >
                <span className="min-w-0">
                  <span className="block font-mono text-label text-muted">{linha.rotulo}</span>
                  <span className="block [overflow-wrap:anywhere]">{linha.valor}</span>
                </span>
                {ehLinkExterno(linha.href) ? <span className="sr-only"> (abre em nova aba)</span> : null}
                <ArrowUpRight aria-hidden="true" size={18} strokeWidth={1.75} className="shrink-0 motion-safe:transition-transform motion-safe:duration-150 motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
