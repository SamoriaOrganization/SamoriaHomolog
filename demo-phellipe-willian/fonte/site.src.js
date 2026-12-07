// Prévia Samoria · Dr. Phellipe Willian. Movimento: tensão que se solta. Entradas firmes (power3) e alívio suave (sine).
import { iniciar, gsap, $, $$, carregar3d } from "../../tools/previa-kit/kit.js";
import { historiaCss } from "../../tools/previa-kit/historia-css.js";

const ZONAS = {
  lombar: ["Dor na lombar", "É a região mais comum. Pode vir de músculos, articulações ou do disco. Se a dor fica só nas costas e piora ao ficar muito tempo sentado, vale uma avaliação.", "Estou com dor na lombar e gostaria de agendar uma avaliação."],
  nadega: ["Dor na nádega", "Pode vir da própria musculatura do quadril ou ser uma dor que nasce na coluna e se espalha. Formigamento junto com a dor é sinal de que um nervo pode estar envolvido.", "Estou com dor na nádega e gostaria de agendar uma avaliação."],
  coxa: ["Dor atrás da coxa", "Dor que desce pela parte de trás da coxa é um sinal típico de irritação do nervo ciático, muitas vezes ligada a uma hérnia na lombar.", "Estou com dor que desce pela coxa e gostaria de agendar uma avaliação."],
  perna: ["Dor, choque ou formigamento na perna e no pé", "Quando a dor chega abaixo do joelho, a raiz do nervo costuma estar mais comprometida. A avaliação também confere a força e a sensibilidade do pé.", "Estou com dor e formigamento na perna e gostaria de agendar uma avaliação."],
  pescoco: ["Dor no pescoço que desce para o braço", "A hérnia também pode acontecer na coluna cervical. Aí a dor e o formigamento descem pelo braço e podem chegar aos dedos.", "Estou com dor no pescoço que desce para o braço e gostaria de agendar uma avaliação."],
};

iniciar({
  numero: "5564992704367",
  prefixo: "Olá, Dr. Phellipe! Vim pelo site.",
  aoPasso: (n) => { const v = $(".espinha"); if (v) v.dataset.passo = n; },
  extras({ ligarWa }) {
    const palco = $("[data-coluna3d]"), leg = $(".hero__legenda");
    const LEG = ["O disco amortece o peso entre as vértebras. Ao lado, as raízes nervosas descem para as pernas.", "Parte do miolo do disco escapa para trás e encosta na raiz do nervo, que inflama: é daí que vem a dor que desce pela perna."];
    $$(".troca-hernia button").forEach((b) => b.addEventListener("click", () => {
      const h = b.dataset.h === "1";
      $$(".troca-hernia button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      leg.textContent = LEG[h ? 1 : 0];
      palco.dispatchEvent(new CustomEvent("hernia", { detail: h }));
    }));
    const resp = $(".resposta");
    const escolhe = (z) => {
      const [t, x, m] = ZONAS[z];
      $$(".zonas-btn button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.z === z)));
      $$(".zona").forEach((e) => e.classList.toggle("on", e.dataset.z === z));
      $(".resposta__t").textContent = t; $(".resposta__x").textContent = x;
      const a = $(".btn--wa", resp); a.dataset.wa = m; ligarWa(a, m);
      resp.classList.remove("troca"); void resp.offsetWidth; resp.classList.add("troca");
    };
    $$(".zonas-btn button").forEach((b) => b.addEventListener("click", () => escolhe(b.dataset.z)));
    $$(".zona").forEach((e) => e.addEventListener("click", () => escolhe(e.dataset.z)));
    escolhe("lombar");
  },
  abertura(hero) {
    hero.from(".hero__palco", { opacity: 0, scale: 0.9, duration: 1.3 }, 0.3).from(".hero__baixo > *", { y: 16, opacity: 0, duration: 0.6, stagger: 0.1 }, 0.9);
  },
  movimentos(desktop) {
    gsap.from(".zona", { opacity: 0, scale: 0.3, transformOrigin: "50% 50%", duration: 0.5, stagger: 0.08, scrollTrigger: { trigger: ".corpo", start: "top 80%", once: true } });
    gsap.from(".etapas li", { x: -20, opacity: 0, duration: 0.6, ease: "power3.out", stagger: 0.1, scrollTrigger: { trigger: ".etapas", start: "top 85%", once: true } });
  },
  historia: (vis) => historiaCss(vis, 5),
});

carregar3d("[data-coluna3d]");
