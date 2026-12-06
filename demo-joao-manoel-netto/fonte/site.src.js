// Prévia Samoria · João Manoel Netto. Movimento: direto e firme, como um plantão (power3/expo, carimbo com impacto curto).
import { iniciar, gsap, $, $$ } from "../../tools/previa-kit/kit.js";

iniciar({
  numero: "5564999502366",
  prefixo: "Olá, Dr. João Manoel! Vim pelo site.",
  revelaFoto: (desktop) => (desktop ? "inset(0 0 0 100% round 14px)" : "inset(100% 0 0 0 round 14px)"),
  extras() {
    // relógio do plantão
    const el = $("[data-hora]");
    const tique = () => { const d = new Date(); el.textContent = String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); };
    tique(); setInterval(tique, 15000);
    // testemunha x investigado
    const seletor = $(".seletor"), abas = $$(".aba"), painel = $("#painel-c");
    const escolher = (b) => {
      const c = b.dataset.c;
      seletor.dataset.c = c;
      abas.forEach((a) => { const on = a === b; a.setAttribute("aria-selected", String(on)); a.tabIndex = on ? 0 : -1; });
      painel.setAttribute("aria-labelledby", b.id);
      const dds = $$("dd", painel);
      const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (calmo) { dds.forEach((d) => (d.textContent = d.dataset[c])); return; }
      gsap.to(dds, { opacity: 0, y: -6, duration: 0.18, stagger: 0.03, onComplete: () => {
        dds.forEach((d) => (d.textContent = d.dataset[c]));
        gsap.fromTo(dds, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.35, stagger: 0.05, ease: "power3.out" });
      } });
    };
    abas.forEach((b, i) => {
      b.addEventListener("click", () => escolher(b));
      b.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") { const o = abas[(i + 1) % 2]; o.focus(); escolher(o); }
      });
    });
  },
  abertura(hero) {
    hero.from(".agora", { opacity: 0, y: 10, duration: 0.6 }, 1.0);
  },
  movimentos(desktop) {
    gsap.from(".mosaico figure", { clipPath: "inset(100% 0 0 0)", duration: 1, ease: "expo.out", stagger: 0.1, scrollTrigger: { trigger: ".mosaico", start: "top 80%", once: true } });
  },
  historia(vis, desktop) {
    const q = (s) => vis.querySelector(s);
    gsap.set(q(".folha"), { svgOrigin: "200 220", rotation: -5, y: 6 });
    gsap.set(q(".marca-data"), { opacity: 0.55, scaleX: 0, svgOrigin: "86 169" });
    gsap.set(q(".circulo"), { strokeDashoffset: 100 });
    gsap.set(q(".carimbo"), { opacity: 0, scale: 1.8, svgOrigin: "262 318", rotation: -18 });
    gsap.set(q(".assinatura"), { strokeDashoffset: 100, opacity: 0 });
    gsap.set(q(".visto"), { opacity: 0, scale: 0.4, svgOrigin: "300 380" });
    const tl = gsap.timeline({ defaults: { ease: "power2.inOut", duration: 1 } });
    tl.to(q(".folha"), { rotation: 0, y: 0, scale: desktop ? 1.04 : 1 }, 0.2)
      .to(q(".marca-data"), { scaleX: 1, ease: "power3.out" }, "<0.3")
      .addLabel("p1")
      .to(q(".marca-data"), { opacity: 0.25, duration: 0.4 }, "+=0.25")
      .to(q(".circulo"), { strokeDashoffset: 0, ease: "power1.inOut" }, "<")
      .addLabel("p2")
      .to(q(".carimbo"), { opacity: 1, scale: 1, rotation: -12, duration: 0.45, ease: "power4.in" }, "+=0.35")
      .to(q(".folha"), { y: 4, duration: 0.12, yoyo: true, repeat: 1, ease: "power1.out" }, ">-0.02")
      .addLabel("p3")
      .set(q(".assinatura"), { opacity: 1 }, "+=0.35")
      .to(q(".assinatura"), { strokeDashoffset: 0, duration: 1.2, ease: "none" })
      .to(q(".visto"), { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2)" }, ">-0.1")
      .addLabel("p4");
    return tl;
  },
});
