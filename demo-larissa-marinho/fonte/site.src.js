// Prévia Samoria · Dra. Larissa Marinho. Movimento: delicado e preciso (ease-out suave, sem quique).
import { iniciar, gsap, $, $$ } from "../../tools/previa-kit/kit.js";

const OPCOES = {
  lentes: ["Lentes em resina", "Na primeira consulta a doutora avalia dentes e gengiva, entende o que você quer mudar e explica se as lentes em resina são indicadas, quantas etapas são e como cuidar depois.", "Tenho interesse em lentes em resina e gostaria de agendar uma avaliação."],
  criancas: ["Dentista para criança", "A primeira visita é para a criança conhecer o ambiente, a cadeira e os instrumentos sem pressa. Depois vêm a avaliação, a orientação de escovação e, se preciso, o tratamento.", "Gostaria de agendar uma consulta para o meu filho(a)."],
  rotina: ["Limpeza e rotina", "Revisão, limpeza e restaurações simples mantêm o sorriso saudável e evitam tratamentos maiores. O ideal é voltar periodicamente, no intervalo que a dentista indicar.", "Gostaria de agendar uma limpeza e revisão."],
  medo: ["Tenho medo de dentista", "Você não precisa começar por um procedimento. A primeira consulta pode ser só conversa e avaliação, com tudo explicado antes, e um sinal combinado para pausar quando quiser.", "Tenho medo de dentista e queria conversar antes de marcar um procedimento."],
};

iniciar({
  numero: "5564992359724",
  prefixo: "Olá, Dra. Larissa! Vim pelo site.",
  revelaFoto: () => "inset(100% 0 0 0 round 999px 999px 10px 10px)",
  extras({ linkWa }) {
    const painel = $(".procura__painel");
    $$(".opcao").forEach((b, _, todas) => {
      b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", () => {
        const [t, txt, msg] = OPCOES[b.dataset.op];
        todas.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        $("[data-op-titulo]", painel).textContent = t;
        $("[data-op-texto]", painel).textContent = txt;
        const a = $("[data-op-wa]", painel);
        a.href = linkWa(msg); a.target = "_blank"; a.rel = "noopener"; a.hidden = false;
        if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
          gsap.fromTo(painel, { y: 12, opacity: 0.4 }, { y: 0, opacity: 1, duration: 0.5, ease: "power3.out" });
      });
    });
  },
  abertura(hero) {
    hero.from(".hero__dra", { y: 14, opacity: 0, duration: 0.6 }, 0.3);
  },
  movimentos(desktop) {
    gsap.from(".calma__foto img", { scale: 1.15, ease: "none", scrollTrigger: { trigger: ".calma", start: "top bottom", end: "bottom top", scrub: true } });
  },
  historia(vis) {
    const q = (s) => vis.querySelector(s), qa = (s) => [...vis.querySelectorAll(s)];
    const r = (k) => q(".r" + k);
    gsap.set(qa(".r"), { opacity: 0 }); gsap.set(r(0), { opacity: 1 });
    gsap.set(q(".grade"), { opacity: 0 });
    gsap.set(q(".gel"), { opacity: 0, scaleY: 0, svgOrigin: "168 96" });
    gsap.set(qa(".camada"), { opacity: 0, y: -50 });
    gsap.set(q(".brilho"), { opacity: 0, x: 0 });
    gsap.set(q(".faiscas"), { opacity: 0 });
    gsap.set(qa(".faiscas path"), { scale: 0, transformOrigin: "50% 50%" });
    const tl = gsap.timeline({ defaults: { ease: "power2.inOut", duration: 1 } });
    tl.to(q(".grade"), { opacity: 1 }, 0.2)
      .from(qa(".grade path"), { scale: 0.2, transformOrigin: "50% 50%", stagger: 0.06, duration: 0.7 }, "<")
      .to(r(0), { opacity: 0, duration: 0.3 }, "<").to(r(1), { opacity: 1, duration: 0.3 }, "<0.4")
      .addLabel("p1")
      .to(q(".grade"), { opacity: 0, duration: 0.4 }, "+=0.25")
      .to(q(".gel"), { opacity: 0.55, scaleY: 1 }, "<")
      .to(r(1), { opacity: 0, duration: 0.3 }, "<").to(r(2), { opacity: 1, duration: 0.3 }, "<0.4")
      .addLabel("p2")
      .to(q(".gel"), { opacity: 0, duration: 0.5 }, "+=0.25")
      .to(qa(".camada"), { opacity: 1, y: 0, stagger: 0.35, ease: "power3.out" }, "<0.2")
      .to(r(2), { opacity: 0, duration: 0.3 }, "<").to(r(3), { opacity: 1, duration: 0.3 }, "<0.6")
      .addLabel("p3")
      .to(q(".brilho"), { opacity: 1, duration: 0.2 }, "+=0.25")
      .to(q(".brilho"), { x: 420, duration: 1.2, ease: "power1.inOut" }, "<")
      .to(q(".faiscas"), { opacity: 1, duration: 0.2 }, "<0.5")
      .to(qa(".faiscas path"), { scale: 1, stagger: 0.15, ease: "back.out(2)", duration: 0.5 }, "<")
      .to(r(3), { opacity: 0, duration: 0.3 }, "<").to(r(4), { opacity: 1, duration: 0.3 }, "<0.3")
      .addLabel("p4");
    return tl;
  },
});
