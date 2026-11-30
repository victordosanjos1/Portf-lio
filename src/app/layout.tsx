import type { Metadata } from "next";
import { Bricolage_Grotesque, JetBrains_Mono } from "next/font/google";
import Efeitos from "@/components/layout/Efeitos";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SkipLink from "@/components/layout/SkipLink";
import { perfil } from "@/data/perfil";
import { OG_BASE, OG_IMAGEM, SITE_NOME, SITE_URL } from "@/lib/site";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

// Metadata padrão do site. Cada página completa com a sua (title, description,
// canonical, openGraph). A imagem OG é public/og.png (ver OG_IMAGEM em lib/site.ts).
const TITULO_PADRAO = `${perfil.nome} · ${perfil.cargo}`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: TITULO_PADRAO,
    template: `%s · ${perfil.nome}`,
  },
  description: perfil.proposta,
  applicationName: SITE_NOME,
  openGraph: {
    ...OG_BASE,
    type: "website",
    title: TITULO_PADRAO,
    description: perfil.proposta,
  },
  twitter: {
    card: "summary_large_image",
    images: [OG_IMAGEM.url],
    title: TITULO_PADRAO,
    description: perfil.proposta,
  },
};

// Marca JS ativo e, se a abertura já rodou nesta visita (sessionStorage), pula ela.
const SCRIPT_JS_ATIVO =
  "var h=document.documentElement;h.classList.add('js');try{if(sessionStorage.getItem('abertura'))h.classList.add('sem-abertura')}catch(e){}";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${bricolage.variable} ${jetbrains.variable} antialiased`}
      // O script abaixo acrescenta a classe "js" antes da hidratação.
      suppressHydrationWarning
    >
      <head>
        {/* Marca que o JS está ativo: só então Reveal, abertura e títulos animam (globals.css). */}
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_JS_ATIVO }} />
      </head>
      <body className="flex min-h-screen flex-col bg-bg font-sans text-fg">
        {/* Abertura (linhas de construção), fundo com grade e marcador lateral: decorativos. */}
        <div aria-hidden="true" className="abertura">
          <div className="palco">
            <i className="h" style={{ top: "30%" }} />
            <i className="h" style={{ top: "70%", animationDelay: "120ms" }} />
            <i className="v" style={{ left: "30%", animationDelay: "60ms" }} />
            <i className="v" style={{ left: "70%", animationDelay: "180ms" }} />
            <i className="circ" />
            <i className="d" style={{ ["--r" as string]: "-22deg", animationDelay: "350ms" }} />
            <i className="d" style={{ ["--r" as string]: "22deg", animationDelay: "450ms" }} />
            <p>{perfil.nome.toUpperCase()}</p>
          </div>
        </div>
        <div aria-hidden="true" className="fundo">
          <div className="grade" />
        </div>
        <div aria-hidden="true" className="marcador" />
        {/* Skip link é o 1º foco da página. */}
        <SkipLink />
        <Header />
        {/* O header é fixo (64 px): cada página/seção reserva o espaço do topo. */}
        {/* tabIndex -1: o skip link e "Voltar ao topo" movem o foco de fato para o main. */}
        <main id="conteudo" tabIndex={-1} className="flex-1 focus:outline-none">
          {children}
        </main>
        <Footer />
        <Efeitos />
      </body>
    </html>
  );
}
