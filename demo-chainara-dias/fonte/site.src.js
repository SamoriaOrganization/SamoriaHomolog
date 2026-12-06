// Prévia Samoria · Chainara Carlos Dias. Movimento: sóbrio e firme (power3/expo, sem quique), como a defesa.
import { iniciar, gsap, $, $$ } from "../../tools/previa-kit/kit.js";

iniciar({
  numero: "5564992774480",
  prefixo: "Olá, Dra. Chainara! Vim pelo site.",
  revelaFoto: (desktop) => (desktop ? "inset(0 100% 0 0)" : "inset(0 0 100% 0)"),
  extras() {
    $$(".carta").forEach((c) => c.addEventListener("click", () => {
      c.setAttribute("aria-expanded", String(c.getAttribute("aria-expanded") !== "true"));
    }));
  },
  abertura(hero) {
    hero.from(".hero__provas li", { y: 14, opacity: 0, duration: 0.6, stagger: 0.1 }, 1.0);
  },
  movimentos(desktop) {
    gsap.from(".cartas .carta", { y: 30, opacity: 0, duration: 0.7, ease: "power3.out", stagger: 0.06, scrollTrigger: { trigger: ".cartas", start: "top 85%", once: true } });
    if (desktop) gsap.fromTo(".contato__foto img", { yPercent: -6, scale: 1.12 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: ".contato", start: "top bottom", end: "bottom top", scrub: true } });
  },
  historia(vis) {
    const q = (s) => vis.querySelector(s), qa = (s) => [...vis.querySelectorAll(s)];
    const ic = (k) => q(".ic" + k), pino = (k) => q(".p" + k);
    const ang = (h) => h * 15; // 24h = 360°
    gsap.set(qa(".ic"), { opacity: 0 }); gsap.set(ic(0), { opacity: 1 });
    gsap.set(q(".arco"), { strokeDashoffset: 100 });
    gsap.set(q(".ponteiro"), { svgOrigin: "200 200", rotation: 0 });
    gsap.set(qa(".pino"), { fill: "#1d1a1c", transformOrigin: "50% 50%" }); gsap.set(pino(0), { fill: "#c23a4e", scale: 1.3 });
    const tl = gsap.timeline({ defaults: { ease: "power2.inOut", duration: 1 } });
    const passo = (k, h, rotulo) => {
      tl.to(q(".arco"), { strokeDashoffset: 100 - (h / 24) * 100 }, k === 1 ? 0.2 : "+=0.25")
        .to(q(".ponteiro"), { rotation: ang(h) }, "<")
        .to(pino(k) || {}, { fill: "#c23a4e", scale: 1.3, duration: 0.4 }, "<0.6")
        .to(ic(k - 1), { opacity: 0, y: -10, duration: 0.3 }, "<-0.4")
        .fromTo(ic(k), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.4 }, "<0.3")
        .addLabel(rotulo);
    };
    passo(1, 1.5, "p1"); passo(2, 4, "p2"); passo(3, 20, "p3"); passo(4, 24, "p4");
    return tl;
  },
});
