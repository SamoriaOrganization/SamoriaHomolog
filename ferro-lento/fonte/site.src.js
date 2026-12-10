// Ferro Lento — a rolagem vira o filme, quadro a quadro.
// O vídeo de 5 s (121 quadros a 24 fps) foi convertido em imagens. A seção .filme fica presa
// na tela enquanto a rolagem escolhe o quadro; depois do último quadro, a "anatomia da peça"
// se desenha por cima. Rolar para cima rebobina.

// Perfil do Instagram para o convite final (deixe vazio enquanto não existir)
const PERFIL_INSTAGRAM = "";

const N = 121, FPS = 24, FIM_VIDEO = 0.74;
const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
const raiz = document.documentElement;
const filme = document.querySelector(".filme");
const tela = document.querySelector(".tela");
const ctx = tela.getContext("2d");
const amb = document.querySelector(".ambiente");
const actx = amb.getContext("2d");
const poster = document.querySelector(".poster");
const cenas = [...document.querySelectorAll(".cena")];
const marcas = [...document.querySelectorAll(".anatomia li")];
const hudCena = document.querySelector("[data-hud-cena]");
const hudTempo = document.querySelector("[data-hud-tempo]");
const hudBarra = document.querySelector("[data-hud-barra]");
const pista = document.querySelector(".pista");

const linkInsta = document.querySelector("[data-instagram]");
if (PERFIL_INSTAGRAM && linkInsta) { linkInsta.href = "https://instagram.com/" + PERFIL_INSTAGRAM; linkInsta.hidden = false; }
document.querySelector("[data-rever]")?.addEventListener("click", () => scrollTo({ top: 0, behavior: calmo ? "auto" : "smooth" }));

const io = new IntersectionObserver((itens) => itens.forEach((i) => {
  if (i.isIntersecting) { i.target.classList.add("visto"); io.unobserve(i.target); }
}), { rootMargin: "0px 0px -12% 0px" });
document.querySelectorAll(".revela").forEach((n) => io.observe(n));

const url = (i) => `quadros/q${String(i).padStart(3, "0")}.webp`;

if (calmo) {
  // sem rolagem guiada: a foto final parada, com a anatomia já aberta
  raiz.classList.add("filme-parado");
  poster.src = url(N - 1);
  marcas.forEach((m) => m.classList.add("on"));
} else {
  raiz.classList.add("filme-ativo");

  // ---------- carregamento progressivo: primeiro 1 a cada 8 quadros, depois preenche ----------
  const quadros = new Array(N);
  const prontos = new Uint8Array(N);
  const ordem = [];
  for (const passo of [8, 4, 2, 1]) for (let i = 0; i < N; i += passo) if (!ordem.includes(i)) ordem.push(i);
  if (!ordem.includes(N - 1)) ordem.splice(1, 0, N - 1);
  let fila = 0, ativos = 0;
  const carregar = () => {
    while (ativos < 6 && fila < ordem.length) {
      const i = ordem[fila++], img = new Image();
      ativos++;
      img.decoding = "async";
      img.onload = () => { quadros[i] = img; prontos[i] = 1; ativos--; if (Math.abs(i - Math.round(alvoQ)) < 9) pedir(); carregar(); };
      img.onerror = () => { ativos--; carregar(); };
      img.src = url(i);
    }
  };
  const maisPerto = (q) => {
    const k = Math.round(q);
    for (let d = 0; d < N; d++) {
      if (k - d >= 0 && prontos[k - d]) return k - d;
      if (k + d < N && prontos[k + d]) return k + d;
    }
    return -1;
  };

  // ---------- rolagem → progresso ----------
  let alvoP = 0, P = 0, alvoQ = 0, ultimoQ = -1, antes = 0, rodando = false;
  const fmt = (n) => String(Math.floor(n)).padStart(2, "0");
  const lerRolagem = () => {
    const r = filme.getBoundingClientRect();
    alvoP = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
    const dentro = r.bottom > 0 && r.top < innerHeight;
    raiz.classList.toggle("filme-fim", r.bottom <= innerHeight * 0.02);
    if (dentro) pedir();
  };
  const pedir = () => { if (!rodando) { rodando = true; requestAnimationFrame(passo); } };

  function desenhar() {
    alvoQ = Math.min(1, P / FIM_VIDEO) * (N - 1);
    const q = maisPerto(alvoQ);
    if (q >= 0 && q !== ultimoQ) {
      ctx.drawImage(quadros[q], 0, 0, tela.width, tela.height);
      actx.drawImage(quadros[q], 0, 0, amb.width, amb.height);
      ultimoQ = q;
      if (!tela.classList.contains("viva")) tela.classList.add("viva");
    }
    const quadroAtual = Math.round(alvoQ);
    hudTempo.textContent = `00:00:${fmt(quadroAtual / FPS)}:${fmt(quadroAtual % FPS)}`;
    hudBarra.style.transform = `scaleX(${P.toFixed(4)})`;
    pista.style.opacity = Math.max(0, 1 - P / 0.04).toFixed(2);
    cenas.forEach((c) => {
      const ini = +c.dataset.ini, fim = +c.dataset.fim;
      const l = (P - ini) / (fim - ini);
      const vis = l < 0 || l > 1 ? 0 : Math.min(1, l / 0.14) * Math.min(1, (1 - l) / 0.16);
      c.style.opacity = vis.toFixed(3);
      c.style.transform = `translate3d(0, ${((1 - vis) * (l < 0.5 ? 16 : -16)).toFixed(1)}px, 0)`;
      c.classList.toggle("ativa", vis > 0.5);
      if (vis > 0.5 && hudCena.textContent !== c.dataset.rotulo) hudCena.textContent = c.dataset.rotulo;
    });
    marcas.forEach((m) => m.classList.toggle("on", P >= +m.dataset.de));
    raiz.style.setProperty("--anat", Math.max(0, (P - FIM_VIDEO) / (1 - FIM_VIDEO)).toFixed(3));
  }

  function passo(agora) {
    rodando = false;
    const dt = Math.min(0.1, antes ? (agora - antes) / 1000 : 0.016); antes = agora;
    P += (alvoP - P) * (1 - Math.exp(-dt * 7));
    if (Math.abs(alvoP - P) < 0.0003) P = alvoP;
    desenhar();
    if (P !== alvoP) pedir(); else antes = 0;
  }

  // modo de gravação de vídeo (?gravar): posiciona a rolagem exata, quadro a quadro
  if (location.search.includes("gravar")) {
    window.__gravar = (p) => {
      scrollTo(0, filme.offsetTop + (filme.offsetHeight - innerHeight) * p);
      alvoP = P = p; desenhar();
    };
  }

  addEventListener("scroll", lerRolagem, { passive: true });
  addEventListener("resize", lerRolagem);
  carregar();
  lerRolagem();
  P = alvoP;
}
