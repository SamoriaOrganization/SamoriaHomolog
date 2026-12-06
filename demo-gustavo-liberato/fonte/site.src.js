// Prévia Samoria · Dr. Gustavo Liberato. Movimento: acolhedor, curvas suaves (sine/power2), nada brusco.
import { iniciar, gsap, $, $$ } from "../../tools/previa-kit/kit.js";

const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

iniciar({
  numero: "5564992837784",
  prefixo: "Olá, Dr. Gustavo! Vim pelo site.",
  extras({ ligarWa }) {
    const form = $(".calc__form"), inp = $("#dum"), res = $(".calc__res"), erro = $(".calc__erro");
    const hoje = new Date(); hoje.setHours(12, 0, 0, 0);
    inp.max = hoje.toISOString().slice(0, 10);
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      res.hidden = true; erro.hidden = true;
      if (!inp.value) { erro.textContent = "Escolha a data do primeiro dia da última menstruação."; erro.hidden = false; return; }
      const [a, m, d] = inp.value.split("-").map(Number);
      const dum = new Date(a, m - 1, d, 12);
      const dias = Math.round((hoje - dum) / 864e5);
      if (dias < 0) { erro.textContent = "A data não pode estar no futuro."; erro.hidden = false; return; }
      if (dias > 300) { erro.textContent = "Essa data passa de 42 semanas. Confira o ano informado."; erro.hidden = false; return; }
      const dpp = new Date(dum.getTime() + 280 * 864e5);
      const txt = dpp.getDate() + " de " + MESES[dpp.getMonth()] + " de " + dpp.getFullYear();
      const s = Math.floor(dias / 7), r = dias % 7;
      $("[data-dpp]").textContent = txt;
      $("[data-sem]").textContent = s + (s === 1 ? " semana" : " semanas") + (r ? " e " + r + (r === 1 ? " dia" : " dias") : "");
      ligarWa($("[data-calc-wa]"), "Estou com " + s + " semanas de gestação (DPP estimada " + txt + ") e gostaria de agendar o pré-natal.");
      res.hidden = false;
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
        gsap.from(res.children, { y: 12, opacity: 0, duration: 0.5, stagger: 0.08, ease: "power3.out" });
    });
  },
  abertura(hero) {
    hero.from(".hero__dr", { y: 14, opacity: 0, duration: 0.6 }, 0.3)
        .from(".gl", { scale: 0.85, opacity: 0, duration: 1.2, svgOrigin: "200 200" }, 0)
        .from(".gl__anel", { strokeDashoffset: 100, duration: 1.6, ease: "power2.inOut" }, 0.3)
        .from(".gl__letras", { opacity: 0, y: 16, duration: 0.9 }, 0.7)
        .from(".hero__mini", { scale: 0.6, opacity: 0, duration: 0.9, ease: "back.out(1.6)" }, 1.0)
        .from(".hero__provas li", { y: 12, opacity: 0, duration: 0.6, stagger: 0.1 }, 1.0);
  },
  movimentos() {
    gsap.to(".gl__giro", { rotation: 120, svgOrigin: "200 200", ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    gsap.from(".coluna li", { x: -12, opacity: 0, duration: 0.5, stagger: 0.05, ease: "power2.out", scrollTrigger: { trigger: ".colunas", start: "top 80%", once: true } });
  },
  historia(vis) {
    const q = (s) => vis.querySelector(s), qa = (s) => [...vis.querySelectorAll(s)];
    const s = (k) => q(".s" + k);
    gsap.set(qa(".s"), { opacity: 0 }); gsap.set(s(0), { opacity: 1 });
    gsap.set(q(".arco"), { strokeDashoffset: 100 });
    gsap.set(q(".bebe"), { svgOrigin: "220 201", scale: 0.08, x: -20, y: -26, opacity: 0 });
    gsap.set(q(".semente"), { svgOrigin: "200 200", scale: 1, y: -24 });
    gsap.set(q(".coracao"), { svgOrigin: "200 196", scale: 0.4, opacity: 0, y: -18 });
    gsap.set(qa(".marco"), { fill: "#26342a" });
    const troca = (k, pos) => tl.to(s(k - 1), { opacity: 0, duration: 0.3 }, pos).to(s(k), { opacity: 1, duration: 0.3 }, "<0.3");
    const tl = gsap.timeline({ defaults: { ease: "sine.inOut", duration: 1 } });
    tl.to(q(".arco"), { strokeDashoffset: 67.5 }, 0.2)
      .to(q(".semente"), { scale: 0.3, opacity: 0, duration: 0.6 }, "<")
      .to(q(".bebe"), { opacity: 1, scale: 0.28 }, "<0.3")
      .to(q(".m13"), { fill: "#e7b8a6", duration: 0.3 }, ">-0.2");
    troca(1, "<-0.6"); tl.addLabel("p1");
    tl.to(q(".arco"), { strokeDashoffset: 32.5 }, "+=0.25")
      .to(q(".bebe"), { scale: 0.52 }, "<")
      .to(q(".m27"), { fill: "#e7b8a6", duration: 0.3 }, ">-0.2");
    troca(2, "<-0.6"); tl.addLabel("p2");
    tl.to(q(".arco"), { strokeDashoffset: 0 }, "+=0.25")
      .to(q(".bebe"), { scale: 0.72 }, "<")
      .to(q(".luz"), { opacity: 0.8, duration: 0.6, yoyo: true, repeat: 1 }, "<0.3")
      .to(q(".m40"), { fill: "#e7b8a6", duration: 0.3 }, ">-0.2");
    troca(3, "<-0.6"); tl.addLabel("p3");
    tl.to(q(".bebe"), { opacity: 0, scale: 0.8, duration: 0.6 }, "+=0.25")
      .to(q(".coracao"), { opacity: 1, scale: 1, ease: "back.out(1.8)", duration: 0.8 }, "<0.3");
    troca(4, "<-0.2"); tl.addLabel("p4");
    return tl;
  },
});
