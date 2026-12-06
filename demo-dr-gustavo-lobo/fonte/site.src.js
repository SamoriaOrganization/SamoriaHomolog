// Prévia Samoria · Dr. Gustavo Lobo Ferreira (v4)
// Conceito: "o ombro por dentro". Movimento cirúrgico: preciso, ease-out forte, sem quique.
// Gerar site.js: npm i gsap esbuild && npx esbuild fonte/site.src.js --bundle --minify --format=iife --outfile=site.js
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);
window.__motion = true;

const WA_NUMERO = "5564999001796";
const WA_PREFIXO = "Olá, vim pelo site do Dr. Gustavo Lobo.";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

// ---------- WhatsApp com mensagem pronta ----------
const linkWa = (t) => "https://wa.me/" + WA_NUMERO + "?text=" + encodeURIComponent((WA_PREFIXO + " " + (t || "")).trim());
$$("a[data-wa]").forEach((a) => { a.href = linkWa(a.dataset.wa); a.target = "_blank"; a.rel = "noopener"; });

// ---------- Menu do celular ----------
const btnMenu = $(".menu-btn"), menu = $("#menu");
btnMenu.addEventListener("click", () => {
  const aberto = btnMenu.getAttribute("aria-expanded") === "true";
  btnMenu.setAttribute("aria-expanded", String(!aberto));
  menu.classList.toggle("aberto", !aberto);
});
$$("a", menu).forEach((a) => a.addEventListener("click", () => { menu.classList.remove("aberto"); btnMenu.setAttribute("aria-expanded", "false"); }));

// ---------- Onde dói? ----------
const DORES = {
  lateral: ["Dor na lateral do ombro", "Costuma vir do manguito rotador ou da bursa: tendinite, bursite ou síndrome do impacto. Piora ao levantar o braço e ao deitar sobre o lado."],
  frente: ["Dor na frente do ombro", "Pode estar ligada ao tendão do bíceps, ao manguito rotador ou à articulação entre a clavícula e o acrômio, comum em quem pega peso."],
  instavel: ["Ombro que sai do lugar", "É a instabilidade do ombro, geralmente depois de uma primeira luxação. Pode voltar a acontecer em movimentos simples e merece avaliação."],
  fora: ["Cotovelo, lado de fora", "É o lugar típico da epicondilite lateral, o \"cotovelo de tenista\". Dói ao segurar objetos, girar uma chave ou carregar sacolas."],
  dentro: ["Cotovelo, lado de dentro", "Pode ser epicondilite medial ou compressão do nervo ulnar, que causa formigamento no anelar e no dedo mínimo."],
};
const painel = $(".doi__painel");
$$(".ponto").forEach((b, _, todos) => {
  b.setAttribute("aria-pressed", "false");
  b.addEventListener("click", () => {
    const [titulo, texto] = DORES[b.dataset.doi];
    todos.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    $("[data-doi-titulo]", painel).textContent = titulo;
    $("[data-doi-texto]", painel).textContent = texto + " Só a consulta confirma o diagnóstico.";
    const cta = $("[data-wa-doi]", painel);
    cta.href = linkWa("Estou com " + titulo.toLowerCase() + " e gostaria de agendar uma avaliação.");
    cta.target = "_blank"; cta.hidden = false;
    gsap.fromTo(painel, { y: 10, opacity: 0.3 }, { y: 0, opacity: 1, duration: 0.45, ease: "power3.out" });
  });
});

// ---------- Prótese 3D: só carrega quando a seção se aproxima ----------
const secProtese = $("#protese");
if (secProtese) {
  const io = new IntersectionObserver((es) => {
    if (es.some((e) => e.isIntersecting)) { io.disconnect(); import(/* @vite-ignore */ "./protese.js"); }
  }, { rootMargin: "600px 0px" });
  io.observe(secProtese);
}

// ---------- Entenda a dor: estados ----------
const ombro = $(".ombro");
const passos = $$(".passo");
const barras = $$(".entenda__barra li");
const trilho = $(".entenda__trilho i");
let passoAtual = -1;
function marcarPasso(n) {
  if (n === passoAtual) return;
  passoAtual = n;
  passos.forEach((p) => p.classList.toggle("ativo", Number(p.dataset.passo) === n));
  barras.forEach((b, k) => b.classList.toggle("on", k <= n));
}

// ---------- Movimento ----------
const mm = gsap.matchMedia();
mm.add({
  desktop: "(min-width: 861px)",
  mobile: "(max-width: 860px)",
  ok: "(prefers-reduced-motion: no-preference)",
  calmo: "(prefers-reduced-motion: reduce)",
}, (ctx) => {
  const { desktop, ok } = ctx.conditions;

  if (!ok) {
    // Sem animação: tudo visível, ilustração muda por estado conforme o texto chega ao meio da tela
    gsap.set("[data-reveal], [data-tela], .chip", { clearProps: "all", opacity: 1 });
    ombro.classList.remove("gsap");
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { ombro.dataset.passo = e.target.dataset.passo; marcarPasso(Number(e.target.dataset.passo)); }
    }), { rootMargin: "-45% 0px -45% 0px" });
    passos.forEach((p) => io.observe(p));
    marcarPasso(0);
    return () => io.disconnect();
  }

  // 1) Abertura: a foto se abre como uma cortina, o nome sobe linha a linha
  const hero = gsap.timeline({ defaults: { ease: "expo.out" } });
  hero.from(".hero__foto", { clipPath: desktop ? "inset(0 0 0 100%)" : "inset(100% 0 0 0)", duration: 1.3 })
      .from(".hero__foto img", { scale: 1.25, duration: 1.8 }, "<")
      .from(".hero__selo", { y: 16, opacity: 0, duration: 0.6 }, "-=1.1")
      .from(".hero__dr", { y: 20, opacity: 0, duration: 0.6 }, "<0.05");
  SplitText.create(".hero__nome", {
    type: "lines", mask: "lines", autoSplit: true,
    onSplit: (self) => hero.from(self.lines, { yPercent: 105, duration: 0.9, stagger: 0.09 }, 0.35),
  });
  hero.from(".hero__sub, .hero__acoes, .hero__provas", { y: 18, opacity: 0, duration: 0.7, stagger: 0.08 }, 0.7)
      .from(".chip", { y: 16, opacity: 0, scale: 0.96, duration: 0.7, stagger: 0.15 }, 1.0);
  $$("[data-conta]").forEach((el) => {
    const alvo = Number(el.dataset.conta), o = { v: 0 };
    hero.to(o, { v: alvo, duration: 1.4, ease: "power2.out", onUpdate: () => (el.textContent = Math.round(o.v)) }, 1.1);
  });
  if (desktop) {
    gsap.to(".hero__foto img", { yPercent: 8, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  }

  // 2) Padrão recorrente: revelação ao entrar na tela, uma vez
  ScrollTrigger.batch("[data-reveal]", {
    start: "top 88%", once: true,
    onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 0.7, ease: "power3.out", stagger: 0.07, overwrite: true }),
  });

  // 3) Monitores do "Quem vai cuidar": entram cruzados e se separam ao rolar
  gsap.from(".tela--rm", { x: -50, rotate: -6, opacity: 0, duration: 1, ease: "expo.out", scrollTrigger: { trigger: ".telas", start: "top 80%", once: true } });
  gsap.from(".tela--art", { x: 50, rotate: 6, opacity: 0, duration: 1, ease: "expo.out", delay: 0.12, scrollTrigger: { trigger: ".telas", start: "top 80%", once: true } });
  if (desktop) {
    gsap.to(".tela--rm", { yPercent: -8, ease: "none", scrollTrigger: { trigger: ".telas", start: "top bottom", end: "bottom top", scrub: true } });
    gsap.to(".tela--art", { yPercent: 6, ease: "none", scrollTrigger: { trigger: ".telas", start: "top bottom", end: "bottom top", scrub: true } });
  }

  // 4) Momento-assinatura: o ombro por dentro, conduzido pela rolagem
  const sec = $(".entenda");
  sec.classList.add("pin");
  ombro.classList.add("gsap");
  ombro.dataset.passo = "0";
  marcarPasso(0);
  const q = (s) => ombro.querySelector(s);
  const um = q(".umero"), inteiro = q(".inteiro"), pa = q(".parte-a"), pb = q(".parte-b");
  const bursa = q(".bursa"), brilho = q(".brilho"), cart = $$(".cartilagem", ombro), osteo = $$(".osteofitos path", ombro);
  const rot = (k) => $$(".r" + k, ombro);
  gsap.set(um, { svgOrigin: "350 238" });
  gsap.set(inteiro, { svgOrigin: "300 184" });
  gsap.set(bursa, { svgOrigin: "350 176" });
  gsap.set(brilho, { x: 350, y: 186, opacity: 0 });
  gsap.set([pa, pb], { opacity: 0 });
  gsap.set(cart, { strokeDasharray: "200 0" }); // parte de um traço "cheio" para nunca gerar traços minúsculos
  gsap.set($$(".r", ombro), { opacity: 0 });
  gsap.set(rot(0), { opacity: 1 });

  const tl = gsap.timeline({ defaults: { ease: "power2.inOut", duration: 1 } });
  // 0 → 1 impacto
  tl.to(um, { rotation: -26 }, 0.25)
    .to(inteiro, { rotation: -8, x: 4, y: -6 }, "<")
    .to(bursa, { scaleX: 1.35, scaleY: 2, fill: "rgba(255,93,79,.9)", stroke: "#ff5d4f" }, "<")
    .to(brilho, { opacity: 1, x: 352, y: 176 }, "<")
    .to(rot(0), { opacity: 0, duration: 0.3 }, "<")
    .to(rot(1), { opacity: 1, duration: 0.3 }, "<0.4")
    .addLabel("p1")
  // 1 → 2 ruptura
    .to(um, { rotation: 0 }, "+=0.25")
    .to(inteiro, { rotation: 0, x: 0, y: 0, opacity: 0, duration: 0.4 }, "<")
    .to(pa, { opacity: 1, x: -10, y: -1 }, "<")
    .to(pb, { opacity: 1, x: 10, y: 4 }, "<")
    .to(bursa, { scaleX: 1, scaleY: 1, fill: "rgba(255,214,102,.6)", stroke: "#ffd166" }, "<")
    .to(brilho, { x: 356, y: 190 }, "<")
    .to(rot(1), { opacity: 0, duration: 0.3 }, "<")
    .to(rot(2), { opacity: 1, duration: 0.3 }, "<0.4")
    .addLabel("p2")
  // 2 → 3 luxação
    .to([pa, pb], { opacity: 0, x: 0, y: 0, duration: 0.4 }, "+=0.25")
    .to(inteiro, { opacity: 1, rotation: 14, x: -14, y: 30 }, "<")
    .to(um, { x: -34, y: 72, rotation: 10 }, "<")
    .to(brilho, { x: 318, y: 300 }, "<")
    .to(rot(2), { opacity: 0, duration: 0.3 }, "<")
    .to(rot(3), { opacity: 1, duration: 0.3 }, "<0.4")
    .addLabel("p3")
  // 3 → 4 artrose
    .to(um, { x: -6, y: 0, rotation: 0 }, "+=0.25")
    .to(inteiro, { rotation: 0, x: 0, y: 0 }, "<")
    .to(cart, { stroke: "#ff8b7f", strokeDasharray: "2 9" }, "<")
    .to(osteo, { opacity: 1, stagger: 0.08 }, "<0.3")
    .to(brilho, { x: 312, y: 244 }, "<")
    .to(rot(3), { opacity: 0, duration: 0.3 }, "<")
    .to(rot(4), { opacity: 1, duration: 0.3 }, "<0.4")
    .addLabel("p4");

  const labels = [0, tl.labels.p1, tl.labels.p2, tl.labels.p3, tl.labels.p4].map((t) => t / tl.duration());
  const st = ScrollTrigger.create({
    trigger: ".entenda__in",
    start: desktop ? "top top+=70" : "top top+=58",
    end: () => "+=" + window.innerHeight * (desktop ? 3.6 : 3.2),
    pin: true,
    scrub: 0.6,
    animation: tl,
    onUpdate: (self) => {
      const p = self.progress;
      let n = 0;
      labels.forEach((l, k) => { if (p >= l - 0.06) n = k; });
      marcarPasso(n);
      if (trilho) trilho.style.transform = "scaleX(" + p.toFixed(3) + ")";
    },
  });

  return () => { st.kill(); sec.classList.remove("pin"); ombro.classList.remove("gsap"); };
});

// ---------- Balão do WhatsApp ----------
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

// recalcula posições depois que fontes e imagens carregam
addEventListener("load", () => ScrollTrigger.refresh());
