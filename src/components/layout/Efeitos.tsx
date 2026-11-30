"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { embaralhar } from "@/lib/embaralhar";

/** Tempo da abertura (linhas de construção) antes de revelar o site. */
const ABERTURA_MS = 1800;
/** Lado do quadrado da grade do fundo (globals.css, .grade). */
const QUADRADO = 80;

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * Efeitos globais do Modelo G (só transform/opacity; nada com movimento reduzido):
 * abertura, títulos linha a linha, card de código digitando, telas em
 * movimento, serviços empilhando, grade do fundo com quadrados acendendo,
 * marcador lateral, rolagem animada nos links do menu e cursor de ponto.
 * O carrossel de projetos tem o próprio componente (ProjetosGiro).
 */
export default function Efeitos() {
  // O layout persiste entre páginas: refaz a ligação dos efeitos a cada rota.
  const caminho = usePathname();
  useEffect(() => {
    const raiz = document.documentElement;
    const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fino = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const limpar: Array<() => void> = [];
    const depois = (fn: () => void, ms: number) => {
      const id = window.setTimeout(fn, ms);
      limpar.push(() => window.clearTimeout(id));
    };

    // Abertura: some depois das linhas; o card de código digita em seguida.
    const abertura = document.querySelector(".abertura");
    const pulou = raiz.classList.contains("sem-abertura");
    const inicio = reduzido || pulou ? 0 : ABERTURA_MS;
    try {
      sessionStorage.setItem("abertura", "1"); // só uma vez por visita
    } catch {
      // sem storage (aba privada bloqueada): a abertura volta a cada carga, sem quebrar nada
    }
    depois(() => abertura?.classList.add("fora"), inicio);
    document.querySelectorAll(".linha-codigo").forEach((ln, i) => depois(() => ln.classList.add("on"), inicio + 100 + i * 200));

    // Títulos linha a linha: ganham .visivel ao entrar na tela.
    const obs = new IntersectionObserver(
      (itens) => {
        for (const item of itens) {
          if (item.isIntersecting) {
            item.target.classList.add("visivel");
            obs.unobserve(item.target);
          }
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    document.querySelectorAll("[data-linhas]").forEach((el) => obs.observe(el));
    limpar.push(() => obs.disconnect());

    // Telas em movimento: troca o print ativo a cada 3,5 s, só enquanto visível.
    if (!reduzido) {
      document.querySelectorAll<HTMLElement>("[data-telas]").forEach((tela, n) => {
        const imgs = Array.from(tela.querySelectorAll("img"));
        if (imgs.length < 2) return;
        let i = 0;
        let timer = 0;
        const passo = () => {
          imgs[i].classList.remove("ativa");
          i = (i + 1) % imgs.length;
          imgs[i].classList.add("ativa");
        };
        const vis = new IntersectionObserver(([e]) => {
          window.clearInterval(timer);
          if (e.isIntersecting) timer = window.setInterval(passo, 3500 + n * 300);
        });
        vis.observe(tela);
        limpar.push(() => {
          vis.disconnect();
          window.clearInterval(timer);
        });
      });
    }

    // Rolagem animada nos links de âncora da própria página ("#id" ou "/#id" na home).
    function aoClicar(evento: MouseEvent) {
      const link = (evento.target as Element | null)?.closest<HTMLAnchorElement>("a[href*='#']");
      if (!link || evento.defaultPrevented || evento.button !== 0 || evento.metaKey || evento.ctrlKey) return;
      const url = new URL(link.href);
      if (url.pathname !== window.location.pathname || !url.hash) return;
      const alvo = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!alvo) return;
      evento.preventDefault();
      const fim = alvo.getBoundingClientRect().top + window.scrollY;
      history.pushState(null, "", url.hash);
      if (reduzido) {
        window.scrollTo(0, fim);
      } else {
        const ini = window.scrollY;
        const dist = fim - ini;
        const dur = Math.min(1600, 700 + Math.abs(dist) * 0.12);
        const t0 = performance.now();
        const passo = (agora: number) => {
          const t = Math.min(1, (agora - t0) / dur);
          window.scrollTo(0, ini + dist * easeInOut(t));
          if (t < 1) requestAnimationFrame(passo);
        };
        requestAnimationFrame(passo);
      }
      // Leva o foco junto, para teclado e leitor de tela continuarem dali.
      alvo.setAttribute("tabindex", alvo.getAttribute("tabindex") ?? "-1");
      alvo.focus({ preventScroll: true });
    }
    document.addEventListener("click", aoClicar);
    limpar.push(() => document.removeEventListener("click", aoClicar));

    // Marcador lateral: um risco por seção com id; o nome da atual embaralha ao trocar.
    const marcador = document.querySelector<HTMLElement>(".marcador");
    const secoes = Array.from(document.querySelectorAll<HTMLElement>("main section[id]"));
    const riscos = secoes.map(() => document.createElement("i"));
    const nome = document.createElement("span");
    if (marcador) {
      marcador.replaceChildren(...riscos, nome);
      limpar.push(() => marcador.replaceChildren());
    }
    let atual = -1;

    // Grade do fundo: quadrados acendendo em posições aleatórias.
    const grade = document.querySelector<HTMLElement>(".grade");
    if (!reduzido && grade) {
      const id = window.setInterval(() => {
        const q = document.createElement("i");
        q.className = "ladrilho";
        q.style.left = `${Math.floor(Math.random() * Math.ceil(window.innerWidth / QUADRADO)) * QUADRADO}px`;
        q.style.top = `${Math.floor(Math.random() * Math.ceil(window.innerHeight / QUADRADO)) * QUADRADO}px`;
        grade.append(q);
        requestAnimationFrame(() => q.classList.add("on"));
        window.setTimeout(() => q.classList.remove("on"), 2200);
        window.setTimeout(() => q.remove(), 3800);
      }, 450);
      limpar.push(() => window.clearInterval(id));
    }

    // Serviços empilhando: o card de baixo encolhe e esmaece quando o próximo sobe por cima.
    const pilha = Array.from(document.querySelectorAll<HTMLElement>("[data-pilha] > *"));

    let quadro = 0;
    function porQuadro() {
      if (!reduzido && grade) grade.style.transform = `translateY(${-(window.scrollY * 0.15) % QUADRADO}px)`;

      if (marcador && secoes.length) {
        const meio = window.innerHeight / 2;
        let i = 0;
        secoes.forEach((s, k) => {
          if (s.getBoundingClientRect().top <= meio) i = k;
        });
        if (i !== atual) {
          atual = i;
          riscos.forEach((r, k) => r.classList.toggle("on", k === i));
          nome.style.setProperty("--y", `${i * 10 - 6}px`);
          embaralhar(nome, (secoes[i].dataset.rotulo ?? secoes[i].id).toUpperCase());
        }
      }

      if (!reduzido) {
        pilha.forEach((card, i) => {
          const prox = pilha[i + 1];
          if (!prox) return;
          const topo = parseFloat(getComputedStyle(card).top) || 0;
          const d = prox.getBoundingClientRect().top - topo;
          const p = Math.min(1, Math.max(0, 1 - d / card.offsetHeight));
          card.style.transform = `scale(${1 - p * 0.06})`;
          (card.firstElementChild as HTMLElement | null)?.style.setProperty("opacity", String(1 - p * 0.5));
        });
      }
      quadro = requestAnimationFrame(porQuadro);
    }
    quadro = requestAnimationFrame(porQuadro);
    limpar.push(() => cancelAnimationFrame(quadro));

    // Cursor de ponto: segue o mouse quase sem atraso e cresce sobre links.
    if (fino && !reduzido) {
      const ponto = document.createElement("div");
      ponto.className = "ponto";
      ponto.setAttribute("aria-hidden", "true");
      document.body.append(ponto);
      raiz.classList.add("com-ponto");
      let x = -50;
      let y = -50;
      let px = x;
      let py = y;
      let seguir = 0;
      const mover = (e: PointerEvent) => {
        x = e.clientX;
        y = e.clientY;
        raiz.toggleAttribute("data-sobre-link", !!(e.target as Element | null)?.closest?.("a, button"));
      };
      const anda = () => {
        px += (x - px) * 0.45;
        py += (y - py) * 0.45;
        ponto.style.transform = `translate(${px}px, ${py}px)`;
        seguir = requestAnimationFrame(anda);
      };
      seguir = requestAnimationFrame(anda);
      document.addEventListener("pointermove", mover, { passive: true });
      limpar.push(() => {
        cancelAnimationFrame(seguir);
        document.removeEventListener("pointermove", mover);
        ponto.remove();
        raiz.classList.remove("com-ponto");
        raiz.removeAttribute("data-sobre-link");
      });
    }

    return () => limpar.forEach((fn) => fn());
  }, [caminho]);

  return null;
}
