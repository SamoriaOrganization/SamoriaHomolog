// Prévia Samoria · Dr. Gustavo Lobo Ferreira
// Modelo "clínica médica": troque WA_NUMERO, WA_PREFIXO e os textos do HTML.
const WA_NUMERO = "5564999001796";
const WA_PREFIXO = "Olá, vim pelo site do Dr. Gustavo Lobo.";
const calmo = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// WhatsApp com mensagem pronta
document.querySelectorAll("a[data-wa]").forEach((a) => {
  const t = (WA_PREFIXO + " " + (a.dataset.wa || "")).trim();
  a.href = "https://wa.me/" + WA_NUMERO + "?text=" + encodeURIComponent(t);
  a.target = "_blank";
  a.rel = "noopener";
});

// Menu do celular
const btnMenu = document.querySelector(".menu-btn");
const menu = document.getElementById("menu");
btnMenu.addEventListener("click", () => {
  const aberto = btnMenu.getAttribute("aria-expanded") === "true";
  btnMenu.setAttribute("aria-expanded", String(!aberto));
  menu.classList.toggle("aberto", !aberto);
});
menu.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    menu.classList.remove("aberto");
    btnMenu.setAttribute("aria-expanded", "false");
  })
);

// Cabeçalho com linha ao rolar
const topo = document.querySelector(".topo");
addEventListener("scroll", () => topo.classList.toggle("rolou", scrollY > 10), { passive: true });

// Começa sem slide ativo para a primeira entrada também animar
document.querySelectorAll(".slide").forEach((s) => s.classList.remove("ativo"));

// Títulos letra por letra (palavras não quebram no meio)
document.querySelectorAll(".letras").forEach((h) => {
  const texto = h.textContent.trim();
  h.setAttribute("aria-label", texto);
  h.textContent = "";
  let i = 0;
  texto.split(/\s+/).forEach((palavra, n, todas) => {
    const p = document.createElement("span");
    p.className = "p";
    p.setAttribute("aria-hidden", "true");
    [...palavra].forEach((c) => {
      const l = document.createElement("span");
      l.className = "l";
      l.textContent = c;
      l.style.setProperty("--i", i++);
      p.appendChild(l);
    });
    h.appendChild(p);
    if (n < todas.length - 1) h.appendChild(document.createTextNode(" "));
  });
});

// Goniômetro: marcas de 10 em 10 graus
const gonio = document.querySelector(".gonio");
const marcas = gonio.querySelector(".gonio__marcas");
for (let g = 0; g <= 180; g += 10) {
  const r = (Math.PI * g) / 180;
  const maior = g % 30 === 0;
  const r1 = 100, r2 = maior ? 88 : 93;
  const ln = document.createElementNS("http://www.w3.org/2000/svg", "line");
  ln.setAttribute("x1", 120 + r1 * Math.cos(Math.PI - r));
  ln.setAttribute("y1", 120 - r1 * Math.sin(Math.PI - r));
  ln.setAttribute("x2", 120 + r2 * Math.cos(Math.PI - r));
  ln.setAttribute("y2", 120 - r2 * Math.sin(Math.PI - r));
  if (maior) ln.classList.add("maior");
  marcas.appendChild(ln);
}
const braco = gonio.querySelector(".gonio__braco");
const graus = gonio.querySelector(".gonio__graus");
let atual = 0;
function girar(destino) {
  // o braço sai da direita (0°) e sobe no sentido anti-horário, como na medição do ombro
  braco.style.transform = "rotate(" + -destino + "deg)";
  if (calmo) { graus.textContent = destino; atual = destino; return; }
  const ini = atual, t0 = performance.now(), dur = 1400;
  (function passo(t) {
    const k = Math.min((t - t0) / dur, 1);
    const e = 1 - Math.pow(1 - k, 3);
    graus.textContent = Math.round(ini + (destino - ini) * e);
    if (k < 1) requestAnimationFrame(passo); else atual = destino;
  })(t0);
}

// Carrossel: foto, texto e ângulo mudam juntos
const fotos = document.querySelectorAll(".hero__fotos img");
const slides = document.querySelectorAll(".slide");
const pontos = document.querySelectorAll(".pontos button");
const angulos = [60, 120, 170];
let idx = 0, timer;
function mostrar(n) {
  idx = (n + slides.length) % slides.length;
  fotos.forEach((f, k) => f.classList.toggle("ativo", k === idx));
  slides.forEach((s, k) => s.classList.toggle("ativo", k === idx));
  pontos.forEach((p, k) => p.setAttribute("aria-selected", String(k === idx)));
  girar(angulos[idx]);
}
function auto() {
  clearInterval(timer);
  if (!calmo) timer = setInterval(() => mostrar(idx + 1), 6500);
}
pontos.forEach((p, k) => p.addEventListener("click", () => { mostrar(k); auto(); }));
const hero = document.querySelector(".hero");
hero.addEventListener("mouseenter", () => clearInterval(timer));
hero.addEventListener("mouseleave", auto);

requestAnimationFrame(() => {
  gonio.classList.add("pronto");
  setTimeout(() => mostrar(0), calmo ? 0 : 500);
  auto();
});

// Revelação ao rolar
const alvos = document.querySelectorAll("[data-revela]");
if ("IntersectionObserver" in window && !calmo) {
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("visivel"); io.unobserve(e.target); } });
  }, { threshold: 0.15 });
  alvos.forEach((el) => io.observe(el));
} else {
  alvos.forEach((el) => el.classList.add("visivel"));
}
