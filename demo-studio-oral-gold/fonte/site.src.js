// Prévia Samoria · Studio Oral Gold. Movimento: polido e contido (expo.out), um brilho só: o dente 3D girando.
import { iniciar, gsap, ScrollTrigger, $, $$, carregar3d } from "../../tools/previa-kit/kit.js";

// aberto agora? (horário de Brasília, pelo relógio do visitante convertido)
const HORAS = { 1: [8, 19], 2: [8, 19], 3: [8, 19], 4: [8, 19], 5: [8, 19], 6: [8, 14], 0: null };
function status() {
  const agora = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Sao_Paulo" }));
  const d = agora.getDay(), h = agora.getHours() + agora.getMinutes() / 60, faixa = HORAS[d];
  const aberto = !!faixa && h >= faixa[0] && h < faixa[1];
  let txt;
  if (aberto) txt = "Aberto agora · até as " + faixa[1] + "h";
  else {
    let k = d, dias = 0;
    if (faixa && h < faixa[0]) txt = "Fechado · abre hoje às " + faixa[0] + "h";
    else { do { k = (k + 1) % 7; dias++; } while (!HORAS[k]); txt = "Fechado · abre " + (dias === 1 ? "amanhã" : ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"][k]) + " às " + HORAS[k][0] + "h"; }
  }
  $$("[data-status]").forEach((e) => { e.textContent = txt; e.classList.toggle("aberto", aberto); });
  $$(".semana tr").forEach((tr) => tr.classList.toggle("hoje", Number(tr.dataset.d) === d));
}
status(); setInterval(status, 60000);

iniciar({
  numero: "5564999080991",
  prefixo: "Olá, Studio Oral Gold! Vim pelo site.",
  extras({ ligarWa }) {
    const saida = $(".procura__saida"), msg = $(".balao-msg"), btn = $(".btn--wa", saida);
    $$(".procura button").forEach((b) => b.addEventListener("click", () => {
      $$(".procura button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      $("span", msg).textContent = b.dataset.m;
      btn.dataset.wa = b.dataset.m; ligarWa(btn, b.dataset.m);
      msg.classList.remove("troca"); void msg.offsetWidth; msg.classList.add("troca");
    }));
  },
  abertura(hero) {
    hero.from(".hero__palco", { opacity: 0, scale: 0.92, duration: 1.4 }, 0.2);
    hero.from(".hero__nome em", { backgroundPosition: "-200% 0", duration: 1.6, ease: "power2.inOut" }, 0.8);
  },
  movimentos(desktop) {
    gsap.from(".galeria img", { clipPath: "inset(100% 0 0 0)", duration: 1.1, ease: "expo.out", stagger: 0.12, scrollTrigger: { trigger: ".galeria", start: "top 85%", once: true } });
    const trilho = $(".trilho"), faixa = $(".faixa"), barra = $(".trilho__barra i");
    if (desktop) {
      const dist = () => Math.max(0, faixa.scrollWidth - innerWidth);
      gsap.to(faixa, {
        x: () => -dist(), ease: "none",
        scrollTrigger: { trigger: ".carie", start: "top top+=60", end: () => "+=" + dist(), pin: true, scrub: 0.6, invalidateOnRefresh: true,
          onUpdate: (s) => { barra.style.transform = "scaleX(" + s.progress.toFixed(3) + ")"; } },
      });
    } else {
      trilho.classList.add("livre");
      trilho.addEventListener("scroll", () => { barra.style.transform = "scaleX(" + (trilho.scrollLeft / (trilho.scrollWidth - trilho.clientWidth)).toFixed(3) + ")"; }, { passive: true });
      return () => trilho.classList.remove("livre");
    }
  },
});
// sem movimento: o trilho vira rolagem lateral comum
if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const t = $(".trilho"); t.classList.add("livre");
}
carregar3d("[data-dente3d]");
