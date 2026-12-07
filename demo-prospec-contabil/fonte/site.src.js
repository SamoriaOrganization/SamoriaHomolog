// Prévia Samoria · Prospec Soluções Contábeis. Movimento: organizado e preciso (power2/expo), como um livro-caixa em dia.
import { iniciar, gsap, $, $$, carregar3d } from "../../tools/previa-kit/kit.js";
import { historiaCss } from "../../tools/previa-kit/historia-css.js";

const SIT = {
  abrir: { t: "Abrir o CNPJ do consultório do jeito certo", l: ["Conversa para entender sua atividade e quanto você fatura", "Escolha do tipo de empresa e do regime de impostos", "Registro, CNPJ, inscrições, alvará e emissão de notas"], m: "Sou da área da saúde e quero abrir meu CNPJ." },
  pfpj: { t: "Pessoa física ou CNPJ: a conta certa", l: ["Simulação do imposto como pessoa física (carnê-leão) e como empresa", "No Simples, o peso da folha de pagamento muda a alíquota (fator R)", "Recomendação por escrito para você decidir com segurança"], m: "Atendo como pessoa física e quero saber se vale a pena abrir CNPJ." },
  trocar: { t: "Troca de contabilidade sem dor de cabeça", l: ["Levantamento do que já foi entregue e do que está pendente", "Pedido dos documentos ao escritório anterior", "Calendário de obrigações organizado a partir do primeiro mês"], m: "Quero trocar de contabilidade e gostaria de conversar." },
  ir: { t: "Imposto de Renda conferido", l: ["Lista dos documentos que você precisa separar", "Conferência de rendimentos, despesas e bens", "Entrega dentro do prazo e orientação sobre a restituição"], m: "Preciso declarar o Imposto de Renda e gostaria de ajuda." },
};

iniciar({
  numero: "5564999604412",
  prefixo: "Olá, Prospec! Vim pelo site.",
  aoPasso: (n) => { const v = $(".cal"); if (v) v.dataset.passo = n; },
  extras({ ligarWa }) {
    const painel = $(".painel");
    $$(".opcoes button").forEach((b) => b.addEventListener("click", () => {
      $$(".opcoes button").forEach((x) => x.setAttribute("aria-selected", String(x === b)));
      const s = SIT[b.dataset.k];
      $(".painel__t", painel).textContent = s.t;
      $(".painel__lista", painel).replaceChildren(...s.l.map((i) => Object.assign(document.createElement("li"), { textContent: i })));
      const a = $(".btn--wa", painel); a.dataset.wa = s.m; ligarWa(a, s.m);
      painel.classList.remove("troca"); void painel.offsetWidth; painel.classList.add("troca");
    }));
  },
  abertura(hero) {
    hero.from(".hero__palco", { opacity: 0, y: 30, duration: 1.1 }, 0.3);
  },
  movimentos(desktop) {
    gsap.from(".livro li", { y: 24, opacity: 0, duration: 0.6, ease: "power2.out", stagger: 0.07, scrollTrigger: { trigger: ".livro", start: "top 85%", once: true } });
    gsap.from(".livro", { "--x": 0, borderTopColor: "rgba(18,60,58,0)", duration: 1, scrollTrigger: { trigger: ".livro", start: "top 85%", once: true } });
    if (desktop) gsap.fromTo(".painel", { y: 30 }, { y: 0, ease: "none", scrollTrigger: { trigger: ".situacao", start: "top bottom", end: "top 30%", scrub: true } });
  },
  historia: (vis) => historiaCss(vis, 5),
});

const palcoCarimbo = $("[data-carimbo3d]");
$("[data-carimbar]").addEventListener("click", () => palcoCarimbo.dispatchEvent(new Event("carimbar")));
carregar3d("[data-carimbo3d]");
