const GLIFOS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=/<>";
const QUADROS = 18;
const INTERVALO_MS = 30;

const timers = new WeakMap<HTMLElement, number>();

/**
 * Troca o texto do elemento com letras aleatórias que vão assentando da
 * esquerda para a direita até formar `texto` (~0,5 s). Com movimento
 * reduzido, troca direto.
 */
export function embaralhar(el: HTMLElement, texto: string) {
  window.clearInterval(timers.get(el));
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    el.textContent = texto;
    return;
  }
  let quadro = 0;
  const timer = window.setInterval(() => {
    quadro++;
    const assentadas = (quadro / QUADROS) * texto.length;
    el.textContent = Array.from(texto)
      .map((ch, i) => (ch === " " || i < assentadas ? ch : GLIFOS[Math.floor(Math.random() * GLIFOS.length)]))
      .join("");
    if (quadro >= QUADROS) {
      window.clearInterval(timer);
      el.textContent = texto;
    }
  }, INTERVALO_MS);
  timers.set(el, timer);
}
