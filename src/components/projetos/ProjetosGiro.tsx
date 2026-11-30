"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { hrefDaSecao } from "@/data/navegacao";
import { hrefDoProjeto, type ImagemProjeto, type Projeto } from "@/data/projetos";
import { embaralhar } from "@/lib/embaralhar";

/** Graus entre os cards no cilindro (corda > largura do card: não se sobrepõem). */
const PASSO = 50;
/** Raio do cilindro em larguras de card. */
const RAIO = 1.35;

/** "Sistema de clientes e orçamentos · TOP Usinagem" -> { cliente: "TOP Usinagem", sistema: "Sistema de..." }. */
function partes(titulo: string) {
  const [sistema, cliente] = titulo.includes(" · ") ? titulo.split(" · ") : [titulo, titulo];
  return { cliente, sistema };
}

/** Capa + galeria: as telas que passam no card e no visualizador. */
function telasDe(projeto: Projeto): ImagemProjeto[] {
  return [projeto.imagem, ...(projeto.galeria ?? [])];
}

/** Prints do sistema; o Efeitos.tsx troca o .ativa de tempos em tempos ([data-telas]). */
function Telas({ projeto }: { projeto: Projeto }) {
  return (
    <div data-telas="" className="tela relative aspect-[16/10] overflow-hidden bg-white">
      {telasDe(projeto).map((tela, i) => (
        <Image
          key={tela.src}
          src={tela.src}
          alt={i === 0 ? tela.alt : ""}
          fill
          sizes="(min-width: 768px) 720px, 78vw"
          className={`object-cover object-left-top ${i === 0 ? "ativa" : ""}`}
        />
      ))}
    </div>
  );
}

/**
 * Projetos (#projetos) como carrossel 3D curvo (referência alche.studio): a
 * rolagem da seção gira o cilindro; embaixo, nome, sistema e tags do projeto
 * da frente trocam com texto embaralhado. Clicar num card (ou no botão) abre
 * o visualizador com as telas e o resumo; o link leva ao estudo de caso.
 * Com movimento reduzido, os cards viram uma lista parada (globals.css).
 */
export default function ProjetosGiro({ projetos }: { projetos: Projeto[] }) {
  const secaoRef = useRef<HTMLElement>(null);
  const cilindroRef = useRef<HTMLDivElement>(null);
  const tituloRef = useRef<HTMLHeadingElement>(null);
  const visorRef = useRef<HTMLDialogElement>(null);
  const [frente, setFrente] = useState(0);
  const [aberto, setAberto] = useState<Projeto | null>(null);
  const [tela, setTela] = useState(0);
  const total = projetos.length + 1; // + card "o próximo pode ser o seu"

  // Gira o cilindro conforme a rolagem da seção.
  useEffect(() => {
    const secao = secaoRef.current;
    const cilindro = cilindroRef.current;
    if (!secao || !cilindro) return;
    const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduzido) return;
    const faces = Array.from(cilindro.children) as HTMLElement[];
    let quadro = 0;
    let ultimo = -1;
    const girar = () => {
      const r = secao.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / (r.height - window.innerHeight)));
      const angulo = p * PASSO * (faces.length - 1);
      const raio = cilindro.offsetWidth * RAIO;
      cilindro.style.transform = `translateZ(${-raio}px) rotateY(${-angulo}deg)`;
      faces.forEach((face, i) => {
        face.style.transform = `rotateY(${i * PASSO}deg) translateZ(${raio}px)`;
        face.style.opacity = String(Math.max(0.35, 1 - Math.abs(i * PASSO - angulo) / 90));
      });
      const atual = Math.round(angulo / PASSO);
      if (atual !== ultimo) {
        ultimo = atual;
        setFrente(atual);
      }
      quadro = requestAnimationFrame(girar);
    };
    quadro = requestAnimationFrame(girar);
    return () => cancelAnimationFrame(quadro);
  }, []);

  // Nome do projeto da frente entra embaralhado.
  const projetoFrente = projetos[frente] ?? null;
  const nomeFrente = projetoFrente ? partes(projetoFrente.titulo).cliente : "O seu projeto";
  useEffect(() => {
    if (tituloRef.current) embaralhar(tituloRef.current, nomeFrente);
  }, [nomeFrente]);

  function abrir(projeto: Projeto) {
    setAberto(projeto);
    setTela(0);
    visorRef.current?.showModal();
  }

  const telasAbertas = aberto ? telasDe(aberto) : [];
  const telaAtual = telasAbertas[tela];
  const mudarTela = (passo: number) => setTela((t) => (t + passo + telasAbertas.length) % telasAbertas.length);

  return (
    <section
      ref={secaoRef}
      id="projetos"
      data-rotulo="Projetos"
      aria-labelledby="projetos-titulo"
      className="giro relative scroll-mt-0"
      style={{ height: `${100 + total * 70}vh` }}
    >
      <div className="fixo sticky top-0 grid h-svh grid-rows-[auto_1fr_auto] overflow-hidden pt-24 pb-10">
        <div className="mx-auto w-full max-w-site px-4 sm:px-6">
          <h2
            id="projetos-titulo"
            data-linhas=""
            className="text-[clamp(2.4rem,8vw,5.5rem)] leading-[0.9] font-extrabold tracking-[-0.04em] uppercase"
          >
            <span className="l">
              <span>Projetos</span>
            </span>
          </h2>
        </div>

        <div className="grid place-items-center [perspective:1600px]">
          <div ref={cilindroRef} className="cilindro">
            {projetos.map((projeto) => (
              <a
                key={projeto.slug}
                href={hrefDoProjeto(projeto.slug)}
                onClick={(e) => {
                  e.preventDefault();
                  abrir(projeto);
                }}
                className="face block overflow-hidden rounded-md border border-white/15 bg-black"
              >
                <span className="sr-only">Ver {projeto.titulo} por dentro</span>
                <Telas projeto={projeto} />
              </a>
            ))}
            <Link
              href={hrefDaSecao("contato")}
              className="face grid place-items-center rounded-md bg-accent p-8 text-center text-[clamp(1.6rem,3.4vw,2.8rem)] leading-[1.05] font-extrabold tracking-[-0.02em] text-on-accent"
            >
              O próximo
              <br />
              pode ser o seu ↗
            </Link>
          </div>
        </div>

        <div className="mx-auto flex w-full max-w-site flex-col gap-4 px-4 sm:px-6 md:flex-row md:items-end md:justify-between">
          <div>
            <h3 ref={tituloRef} className="text-[clamp(2rem,5vw,3.6rem)] leading-none font-extrabold tracking-[-0.03em]">
              {nomeFrente}
            </h3>
            <p className="mt-2 text-corpo text-muted">
              {projetoFrente ? partes(projetoFrente.titulo).sistema : "Vamos tirar o seu processo do caderno."}
            </p>
            {projetoFrente ? (
              <ul aria-label="Tecnologias" className="mt-3 flex flex-wrap gap-1.5">
                {projetoFrente.tags.map((tag) => (
                  <li key={tag} className="rounded-sm border border-border px-2 py-0.5 font-mono text-label">
                    {tag}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          <div className="flex items-center gap-5 md:flex-col md:items-end">
            {projetoFrente ? (
              <button
                type="button"
                onClick={() => abrir(projetoFrente)}
                className="h-12 rounded-full bg-accent px-6 font-mono text-pequeno font-medium text-on-accent transition-transform duration-150 ease-out hover:bg-accent-hover motion-safe:active:scale-[0.97]"
              >
                Ver projeto por dentro ↗
              </button>
            ) : (
              <Link
                href={hrefDaSecao("contato")}
                className="inline-flex h-12 items-center rounded-full bg-accent px-6 font-mono text-pequeno font-medium text-on-accent motion-safe:active:scale-[0.97]"
              >
                Pedir orçamento ↗
              </Link>
            )}
            <p aria-hidden="true" className="font-mono text-pequeno text-muted">
              <b className="font-medium text-fg">{String(frente + 1).padStart(2, "0")}</b> / {String(total).padStart(2, "0")}
            </p>
          </div>
        </div>
      </div>

      <dialog
        ref={visorRef}
        aria-labelledby="visor-titulo"
        onClose={() => setAberto(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) visorRef.current?.close(); // clique no fundo fecha
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") mudarTela(1);
          if (e.key === "ArrowLeft") mudarTela(-1);
        }}
        className="visor m-auto max-h-[92svh] w-[min(1280px,94vw)] overflow-auto rounded-lg border border-border bg-[#0b0d14] p-0 text-fg"
      >
        {aberto && telaAtual ? (
          <>
            <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-border bg-[#0b0d14] px-5 py-4">
              <div>
                <p className="font-mono text-label text-muted">{partes(aberto.titulo).sistema}</p>
                <h3 id="visor-titulo" className="text-[clamp(1.4rem,3vw,2rem)] font-extrabold tracking-[-0.02em]">
                  {partes(aberto.titulo).cliente}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => visorRef.current?.close()}
                aria-label="Fechar"
                className="grid size-11 place-items-center rounded-full border border-border transition-transform duration-150 motion-safe:active:scale-[0.94]"
              >
                <X aria-hidden="true" size={20} />
              </button>
            </div>

            <div className="grid gap-7 p-5 md:grid-cols-[1.6fr_1fr]">
              <div className="min-w-0">
                <div className="relative overflow-hidden rounded-md border border-border bg-white">
                  <Image
                    key={telaAtual.src}
                    src={telaAtual.src}
                    alt={telaAtual.alt}
                    width={telaAtual.width}
                    height={telaAtual.height}
                    sizes="(min-width: 768px) 780px, 94vw"
                    className="h-auto w-full"
                  />
                  {telasAbertas.length > 1 ? (
                    <div className="absolute right-3 bottom-3 flex gap-2">
                      <button type="button" onClick={() => mudarTela(-1)} aria-label="Tela anterior" className="grid size-11 place-items-center rounded-full bg-[#07080d]/80 text-white motion-safe:active:scale-[0.94]">
                        <ArrowLeft aria-hidden="true" size={18} />
                      </button>
                      <button type="button" onClick={() => mudarTela(1)} aria-label="Próxima tela" className="grid size-11 place-items-center rounded-full bg-[#07080d]/80 text-white motion-safe:active:scale-[0.94]">
                        <ArrowRight aria-hidden="true" size={18} />
                      </button>
                    </div>
                  ) : null}
                </div>
                <p className="mt-2.5 text-pequeno text-muted">
                  {tela + 1} / {telasAbertas.length} · {telaAtual.alt}
                </p>
                {telasAbertas.length > 1 ? (
                  <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1">
                    {telasAbertas.map((t, i) => (
                      <button
                        key={t.src}
                        type="button"
                        onClick={() => setTela(i)}
                        aria-label={`Ver tela ${i + 1}: ${t.alt}`}
                        aria-current={i === tela}
                        className={`relative aspect-[16/10] w-28 shrink-0 overflow-hidden rounded-sm border-2 bg-white transition-opacity ${i === tela ? "border-accent opacity-100" : "border-transparent opacity-55 hover:opacity-80"}`}
                      >
                        <Image src={t.src} alt="" fill sizes="112px" className="object-cover object-left-top" />
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>

              <div className="text-[0.97rem] text-fg/85">
                {[
                  ["Problema", aberto.problema],
                  ["Solução", aberto.solucao],
                ].map(([rotulo, texto]) => (
                  <div key={rotulo} className="mb-5">
                    <h4 className="mb-1.5 font-mono text-label tracking-wider text-accent uppercase">{rotulo}</h4>
                    <p>{texto}</p>
                  </div>
                ))}
                <h4 className="mb-1.5 font-mono text-label tracking-wider text-accent uppercase">Resultados</h4>
                <ul className="mb-5 list-disc space-y-2 pl-5">
                  {aberto.resultados.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
                <Link
                  href={hrefDoProjeto(aberto.slug)}
                  className="inline-flex h-12 items-center rounded-full bg-accent px-6 font-semibold text-on-accent hover:bg-accent-hover motion-safe:active:scale-[0.97]"
                >
                  Ver estudo de caso completo ↗
                </Link>
              </div>
            </div>
          </>
        ) : null}
      </dialog>
    </section>
  );
}
