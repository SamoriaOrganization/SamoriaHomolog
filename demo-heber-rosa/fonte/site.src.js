// Prévia Samoria · Dr. Heber Rosa. Movimento: lento e respirado (sine.inOut, durações longas), nada brusco.
import { iniciar, gsap, $, $$, carregar3d } from "../../tools/previa-kit/kit.js";
import { historiaCss } from "../../tools/previa-kit/historia-css.js";

const PQ = {
  adulto: { t: "Consulta de adulto", l: ["Traga exames recentes e receitas que você já usa", "Anote o que sente e desde quando, se ajudar a lembrar", "Se quiser, venha com alguém de confiança"], b: "Agendar para mim", m: "Gostaria de agendar uma consulta para mim." },
  crianca: { t: "Consulta de criança ou adolescente", l: ["Um responsável participa da consulta", "Traga relatórios da escola e de outros profissionais, se houver", "Parte da conversa pode ser só com a criança ou o adolescente, quando fizer sentido"], b: "Agendar para meu filho ou filha", m: "Gostaria de agendar uma consulta para meu filho ou filha." },
};

iniciar({
  numero: "5564999463456",
  prefixo: "Olá! Vim pelo site do Dr. Heber Rosa.",
  revelaFoto: () => "inset(100% 0 0 0 round 999px 999px 32px 32px)",
  aoPasso: (n) => { const v = $(".sala"); if (v) v.dataset.passo = n; },
  extras({ ligarWa }) {
    const painel = $(".pq__painel"), foto = $(".pq__foto"), troca = $(".pq__troca");
    $$(".pq__troca button").forEach((b) => b.addEventListener("click", () => {
      const k = b.dataset.k, d = PQ[k];
      $$(".pq__troca button").forEach((x) => x.setAttribute("aria-selected", String(x === b)));
      troca.classList.toggle("direita", k === "crianca");
      foto.classList.toggle("crianca", k === "crianca");
      $(".pq__t").textContent = d.t;
      $(".pq__lista").replaceChildren(...d.l.map((i) => Object.assign(document.createElement("li"), { textContent: i })));
      const a = $(".btn--wa", painel); a.textContent = d.b; a.dataset.wa = d.m; ligarWa(a, d.m);
      painel.classList.remove("troca"); void painel.offsetWidth; painel.classList.add("troca");
    }));
  },
  abertura(hero) {
    hero.from(".hero__provas li", { y: 12, opacity: 0, duration: 0.9, ease: "sine.out", stagger: 0.15 }, 1.1);
  },
  movimentos(desktop) {
    gsap.from(".sinais li", { y: 30, opacity: 0, duration: 1, ease: "sine.out", stagger: 0.1, scrollTrigger: { trigger: ".sinais", start: "top 85%", once: true } });
  },
  historia: (vis) => historiaCss(vis, 5),
});

carregar3d("[data-respiro3d]");
