// Prévia Samoria · Dr. Gustavo Lobo Ferreira (v2)
// Modelo "ortopedia/ombro": troque WA_NUMERO, WA_PREFIXO e os textos do HTML.
const WA_NUMERO = "5564999001796";
const WA_PREFIXO = "Olá, vim pelo site do Dr. Gustavo Lobo.";
const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;

function linkWa(texto) {
  return "https://wa.me/" + WA_NUMERO + "?text=" + encodeURIComponent((WA_PREFIXO + " " + (texto || "")).trim());
}
document.querySelectorAll("a[data-wa]").forEach((a) => {
  a.href = linkWa(a.dataset.wa);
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
menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => {
  menu.classList.remove("aberto");
  btnMenu.setAttribute("aria-expanded", "false");
}));

// Título da abertura letra por letra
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
  requestAnimationFrame(() => requestAnimationFrame(() => h.classList.add("ativo")));
});

// Entenda a dor: o texto que chega ao meio da tela muda a ilustração
const ombro = document.querySelector(".ombro");
const passos = document.querySelectorAll(".passo");
const barras = document.querySelectorAll(".entenda__barra li");
function irPara(n) {
  ombro.dataset.passo = n;
  passos.forEach((p) => p.classList.toggle("ativo", p.dataset.passo === String(n)));
  barras.forEach((b, k) => b.classList.toggle("on", k <= n));
}
irPara(0);
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => { if (e.isIntersecting) irPara(Number(e.target.dataset.passo)); });
  }, { rootMargin: "-45% 0px -45% 0px" });
  passos.forEach((p) => io.observe(p));
}

// Onde dói?
const DORES = {
  lateral: ["Dor na lateral do ombro", "Costuma vir do manguito rotador ou da bursa: tendinite, bursite ou síndrome do impacto. Piora ao levantar o braço e ao deitar sobre o lado."],
  frente: ["Dor na frente do ombro", "Pode estar ligada ao tendão do bíceps, ao manguito rotador ou à articulação entre a clavícula e o acrômio, comum em quem pega peso."],
  instavel: ["Ombro que sai do lugar", "É a instabilidade do ombro, geralmente depois de uma primeira luxação. Pode voltar a acontecer em movimentos simples e merece avaliação."],
  fora: ["Cotovelo, lado de fora", "É o lugar típico da epicondilite lateral, o \"cotovelo de tenista\". Dói ao segurar objetos, girar uma chave ou carregar sacolas."],
  dentro: ["Cotovelo, lado de dentro", "Pode ser epicondilite medial ou compressão do nervo ulnar, que causa formigamento no anelar e no dedo mínimo."],
};
const painel = document.querySelector(".doi__painel");
const pontos = document.querySelectorAll(".ponto");
pontos.forEach((b) => {
  b.setAttribute("aria-pressed", "false");
  b.addEventListener("click", () => {
    const [titulo, texto] = DORES[b.dataset.doi];
    pontos.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    painel.querySelector("[data-doi-titulo]").textContent = titulo;
    painel.querySelector("[data-doi-texto]").textContent = texto + " Só a consulta confirma o diagnóstico.";
    const cta = painel.querySelector("[data-wa-doi]");
    cta.href = linkWa("Estou com " + titulo.toLowerCase() + " e gostaria de agendar uma avaliação.");
    cta.target = "_blank";
    cta.hidden = false;
    painel.classList.remove("troca"); void painel.offsetWidth; painel.classList.add("troca");
  });
});

// Revelação ao rolar
const alvos = document.querySelectorAll("[data-revela]");
if ("IntersectionObserver" in window && !calmo) {
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("visivel"); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  alvos.forEach((el) => io.observe(el));
} else {
  alvos.forEach((el) => el.classList.add("visivel"));
}

// Balão do WhatsApp: "digitando..." e depois o convite; some sozinho e volta ao passar o mouse
const balao = document.querySelector(".wa-balao");
const botaoWa = document.querySelector(".wa-botao");
if (balao) {
  const mostrar = (tempo) => {
    balao.classList.add("mostra", "digitando");
    setTimeout(() => balao.classList.remove("digitando"), calmo ? 0 : 1400);
    clearTimeout(balao._t);
    balao._t = setTimeout(() => balao.classList.remove("mostra"), tempo);
  };
  setTimeout(() => mostrar(8000), innerWidth < 700 ? 7000 : 3500);
  botaoWa.addEventListener("mouseenter", () => mostrar(4000));
}
