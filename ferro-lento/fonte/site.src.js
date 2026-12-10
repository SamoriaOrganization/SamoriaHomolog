// Ferro Lento — rolagem vira tempo de filme.
import { criarPalco, DURACAO } from "./cena.src.js";

// Perfil do Instagram para o convite final (deixe vazio enquanto não existir)
const PERFIL_INSTAGRAM = "";

const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
const raiz = document.documentElement;
const filme = document.querySelector(".filme");
const palcoEl = document.querySelector(".palco");
const cenas = [...document.querySelectorAll(".cena")];
const hudCena = document.querySelector("[data-hud-cena]");
const hudTempo = document.querySelector("[data-hud-tempo]");
const hudBarra = document.querySelector("[data-hud-barra]");
const pista = document.querySelector("[data-pista]");

const linkInsta = document.querySelector("[data-instagram]");
if (linkInsta) {
  if (PERFIL_INSTAGRAM) { linkInsta.href = "https://instagram.com/" + PERFIL_INSTAGRAM; linkInsta.hidden = false; }
}
document.querySelector("[data-rever]")?.addEventListener("click", () => scrollTo({ top: 0, behavior: calmo ? "auto" : "smooth" }));

// ---------- revelação das seções depois do filme ----------
const io = new IntersectionObserver((itens) => itens.forEach((i) => {
  if (i.isIntersecting) { i.target.classList.add("visto"); io.unobserve(i.target); }
}), { rootMargin: "0px 0px -12% 0px" });
document.querySelectorAll(".revela").forEach((n) => io.observe(n));

// ---------- filme ----------
let palco = null;
try { palco = criarPalco(palcoEl, { calmo }); } catch (e) { console.warn(e); }
if (!palco) raiz.classList.add("sem-3d");

const fmt = (n) => String(Math.floor(n)).padStart(2, "0");
const tempoCodigo = (T) => `00:00:${fmt(T)}:${fmt((T % 1) * 24)}`;

if (calmo || !palco) {
  // sem rolagem guiada: imagem final parada atrás da abertura e textos em sequência normal
  raiz.classList.add("filme-parado");
  if (palco) { palco.medir(); palco.quadro(DURACAO, 0); addEventListener("resize", () => { palco.medir(); palco.quadro(DURACAO, 0); }); }
} else {
  raiz.classList.add("filme-ativo");
  let alvoT = 0, T = 0, ativo = true, ultimo = -1, rodando = false, antes = 0;
  const progresso = () => {
    const r = filme.getBoundingClientRect();
    const total = r.height - innerHeight;
    return Math.min(1, Math.max(0, -r.top / total));
  };
  const lerRolagem = () => {
    const p = progresso();
    alvoT = p * DURACAO;
    ativo = filme.getBoundingClientRect().bottom > 0;
    palcoEl.classList.toggle("fora", !ativo);
    raiz.classList.toggle("filme-fim", !ativo);
    if (ativo) pedir(); else { T = alvoT; antes = 0; }
  };
  const pedir = () => { if (!rodando) { rodando = true; requestAnimationFrame(passo); } };
  const atualizarTextos = () => {
    cenas.forEach((c) => {
      const ini = +c.dataset.ini, fim = +c.dataset.fim;
      const l = (T - ini) / (fim - ini);
      const vis = l < 0 || l > 1 ? 0 : Math.min(1, l / 0.12) * Math.min(1, (1 - l) / 0.14);
      c.style.opacity = vis.toFixed(3);
      c.style.transform = `translate3d(0, ${((1 - vis) * (l < 0.5 ? 18 : -18)).toFixed(1)}px, 0)`;
      c.classList.toggle("ativa", vis > 0.5);
      if (vis > 0.5 && hudCena.textContent !== c.dataset.rotulo) hudCena.textContent = c.dataset.rotulo;
    });
    hudTempo.textContent = tempoCodigo(T);
    hudBarra.style.transform = `scaleX(${(T / DURACAO).toFixed(4)})`;
    pista.style.opacity = T < 1.5 ? 1 - T / 1.5 : 0;
  };
  function passo(agora) {
    rodando = false;
    if (!ativo || document.hidden) { antes = 0; return; }
    const dt = Math.min(0.25, antes ? (agora - antes) / 1000 : 0.016); antes = agora;
    T += (alvoT - T) * (1 - Math.exp(-dt * 5.5));
    if (Math.abs(alvoT - T) < 0.002) T = alvoT;
    palco.quadro(T, agora / 1000);
    if (Math.abs(T - ultimo) > 0.001) { atualizarTextos(); ultimo = T; }
    // continua desenhando enquanto a cena se move ou o metal ainda está quente ("respira" parado)
    if (T !== alvoT || T < 34) pedir(); else antes = 0;
  }
  // modo de gravação de vídeo (?gravar): posiciona rolagem e tempo exatos, quadro a quadro
  if (location.search.includes("gravar")) {
    window.__gravar = (p, relogio) => {
      const total = filme.offsetHeight - innerHeight;
      scrollTo(0, filme.offsetTop + total * p);
      alvoT = T = p * DURACAO; ultimo = T;
      palco.quadro(T, relogio ?? T); atualizarTextos();
    };
  }
  addEventListener("scroll", lerRolagem, { passive: true });
  addEventListener("resize", () => { palco.medir(); lerRolagem(); });
  document.addEventListener("visibilitychange", lerRolagem);
  lerRolagem();
  T = alvoT; atualizarTextos();
}
