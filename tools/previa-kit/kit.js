// Kit de prévias Samoria: WhatsApp, menu, abertura, revelação, história fixada pela rolagem e balão.
// Cada prévia importa este arquivo e passa só o que é dela (número, timeline da história, extras).
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
gsap.registerPlugin(ScrollTrigger, SplitText);
export { gsap, ScrollTrigger };

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export function iniciar(cfg) {
  window.__motion = true;
  const linkWa = (t) => "https://wa.me/" + cfg.numero + "?text=" + encodeURIComponent((cfg.prefixo + " " + (t || "")).trim());
  const ligarWa = (a, t) => { a.href = linkWa(t); a.target = "_blank"; a.rel = "noopener"; };
  $$("a[data-wa]").forEach((a) => ligarWa(a, a.dataset.wa));

  // menu do celular
  const btnMenu = $(".menu-btn"), menu = $("#menu");
  if (btnMenu && menu) {
    btnMenu.addEventListener("click", () => {
      const aberto = btnMenu.getAttribute("aria-expanded") === "true";
      btnMenu.setAttribute("aria-expanded", String(!aberto));
      menu.classList.toggle("aberto", !aberto);
    });
    $$("a", menu).forEach((a) => a.addEventListener("click", () => { menu.classList.remove("aberto"); btnMenu.setAttribute("aria-expanded", "false"); }));
  }

  // história: estados
  const vis = $(".vis");
  const passos = $$(".passo");
  const barras = $$(".hist__barra li");
  const trilho = $(".hist__trilho i");
  let atual = -1;
  const marcar = (n) => {
    if (n === atual) return;
    atual = n;
    passos.forEach((p) => { const k = Number(p.dataset.passo); p.classList.toggle("ativo", k === n); p.classList.toggle("antes", k < n); });
    barras.forEach((b, k) => b.classList.toggle("on", k <= n));
    if (cfg.aoPasso) cfg.aoPasso(n);
  };

  if (cfg.extras) cfg.extras({ linkWa, ligarWa, gsap });

  const mm = gsap.matchMedia();
  mm.add({ desktop: "(min-width: 861px)", mobile: "(max-width: 860px)", ok: "(prefers-reduced-motion: no-preference)", calmo: "(prefers-reduced-motion: reduce)" }, (ctx) => {
    const { desktop, ok } = ctx.conditions;

    if (!ok) {
      gsap.set("[data-reveal], .chip", { clearProps: "all", opacity: 1 });
      if (vis) vis.classList.remove("gsap");
      const io = new IntersectionObserver((es) => es.forEach((e) => {
        if (e.isIntersecting) { if (vis) vis.dataset.passo = e.target.dataset.passo; marcar(Number(e.target.dataset.passo)); }
      }), { rootMargin: "-45% 0px -45% 0px" });
      passos.forEach((p) => io.observe(p));
      marcar(0);
      return () => io.disconnect();
    }

    // abertura
    const hero = gsap.timeline({ defaults: { ease: "expo.out" } });
    if ($(".hero__foto")) {
      hero.from(".hero__foto", { clipPath: cfg.revelaFoto ? cfg.revelaFoto(desktop) : (desktop ? "inset(0 0 0 100%)" : "inset(100% 0 0 0)"), duration: 1.3 })
          .from(".hero__foto img", { scale: 1.2, duration: 1.8 }, "<");
    }
    hero.from(".hero__selo", { y: 16, opacity: 0, duration: 0.6 }, 0.2);
    if ($(".hero__nome")) SplitText.create(".hero__nome", {
      type: "lines", mask: "lines", autoSplit: true,
      onSplit: (self) => hero.from(self.lines, { yPercent: 105, duration: 0.9, stagger: 0.09 }, 0.35),
    });
    hero.from(".hero__sub, .hero__acoes, .hero__provas", { y: 18, opacity: 0, duration: 0.7, stagger: 0.08 }, 0.7);
    if ($(".chip")) hero.from(".chip", { y: 16, opacity: 0, scale: 0.96, duration: 0.7, stagger: 0.15 }, 1.0);
    $$("[data-conta]").forEach((el) => {
      const alvo = Number(el.dataset.conta), casas = (el.dataset.conta.split(".")[1] || "").length, o = { v: 0 };
      hero.to(o, { v: alvo, duration: 1.4, ease: "power2.out", onUpdate: () => (el.textContent = o.v.toFixed(casas).replace(".", ",")) }, 1.1);
    });
    if (cfg.abertura) cfg.abertura(hero, desktop);
    if (desktop && $(".hero__foto img")) {
      gsap.to(".hero__foto img", { yPercent: 6, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    }

    ScrollTrigger.batch("[data-reveal]", {
      start: "top 88%", once: true,
      onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 0.7, ease: "power3.out", stagger: 0.07, overwrite: true }),
    });
    if (cfg.movimentos) cfg.movimentos(desktop);

    // momento-assinatura: história fixada
    const sec = $(".hist");
    if (!sec || !cfg.historia) return;
    sec.classList.add("pin");
    vis.classList.add("gsap");
    vis.dataset.passo = "0";
    marcar(0);
    const tl = cfg.historia(vis, desktop);
    tl.to({}, { duration: tl.duration() * 0.14 }); // respiro no fim: o último passo fica na tela antes de soltar
    const n = passos.length;
    const labels = [0];
    for (let k = 1; k < n; k++) labels.push(tl.labels["p" + k] / tl.duration());
    const st = ScrollTrigger.create({
      trigger: ".hist__in",
      start: desktop ? "top top+=70" : "top top+=58",
      end: () => "+=" + window.innerHeight * (desktop ? 0.9 : 0.8) * n,
      pin: true, scrub: 0.6, animation: tl,
      onUpdate: (self) => {
        const p = self.progress;
        let k = 0;
        labels.forEach((l, i) => { if (p >= l - 0.06) k = i; });
        marcar(k);
        if (trilho) trilho.style.transform = "scaleX(" + p.toFixed(3) + ")";
      },
    });
    return () => { st.kill(); sec.classList.remove("pin"); vis.classList.remove("gsap"); };
  });

  // balão do WhatsApp
  const balao = $(".wa-balao"), botaoWa = $(".wa-botao");
  if (balao) {
    const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mostrar = (tempo) => {
      balao.classList.add("mostra", "digitando");
      setTimeout(() => balao.classList.remove("digitando"), calmo ? 0 : 1400);
      clearTimeout(balao._t);
      balao._t = setTimeout(() => balao.classList.remove("mostra"), tempo);
    };
    setTimeout(() => mostrar(8000), innerWidth < 700 ? 7000 : 4000);
    botaoWa.addEventListener("mouseenter", () => mostrar(4000));
  }
  addEventListener("load", () => ScrollTrigger.refresh());
  return { linkWa };
}

const SRC_SITE = (document.currentScript && document.currentScript.src) || location.href;
// carrega a cena 3D (cena3d.js) só quando o palco se aproxima da tela
export function carregar3d(seletor, arquivo = "./cena3d.js") {
  const el = document.querySelector(seletor);
  if (!el) return;
  const io = new IntersectionObserver((es) => {
    if (es.some((e) => e.isIntersecting)) {
      io.disconnect();
      const url = new URL(arquivo, SRC_SITE).href + new URL(SRC_SITE).search;
      import(/* @vite-ignore */ url).catch(() => el.classList.add("sem-3d"));
    }
  }, { rootMargin: "500px 0px" });
  io.observe(el);
}
