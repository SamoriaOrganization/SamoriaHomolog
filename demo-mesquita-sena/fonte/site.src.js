// Prévia Samoria · Mesquita & Sena Advogados. Movimento: sóbrio, folhas que assentam na pasta (expo.out), nada de quique fora o carimbo final.
import { iniciar, gsap, $, $$, carregar3d } from "../../tools/previa-kit/kit.js";
import { historiaCss } from "../../tools/previa-kit/historia-css.js";

const LISTAS = {
  trabalho: { m: "Gostaria de conversar sobre uma questão trabalhista.", l: ["Carteira de trabalho (física ou digital)", "Contrato de trabalho, se houver", "Holerites ou comprovantes de pagamento", "Termo de rescisão e extrato do FGTS", "Conversas, e-mails ou mensagens sobre o caso", "Nome de quem pode servir de testemunha"] },
  familia: { m: "Gostaria de conversar sobre uma questão de família.", l: ["Documentos pessoais (RG e CPF)", "Certidão de casamento ou de nascimento dos filhos", "Comprovante de renda", "Lista dos bens e das dívidas do casal", "Gastos mensais dos filhos, se houver", "Decisões ou acordos anteriores"] },
  previdencia: { m: "Gostaria de conversar sobre aposentadoria ou benefício do INSS.", l: ["Documentos pessoais (RG e CPF)", "Carteiras de trabalho, inclusive as antigas", "Extrato do CNIS (pelo app Meu INSS)", "Carta de indeferimento do INSS, se houver", "Laudos e exames médicos, em caso de benefício por incapacidade", "Carnês e comprovantes de contribuição como autônomo"] },
  sucessoes: { m: "Gostaria de conversar sobre inventário ou herança.", l: ["Certidão de óbito", "Documentos pessoais dos herdeiros", "Certidão de casamento do falecido, se houver", "Matrículas dos imóveis e documentos dos veículos", "Extratos de contas e aplicações", "Testamento, se houver"] },
  civel: { m: "Gostaria de conversar sobre um contrato ou uma dívida.", l: ["Contrato assinado", "Boletos, faturas ou cobranças recebidas", "Recibos e comprovantes de pagamento", "Notificações recebidas ou enviadas", "Conversas, e-mails e prints com a outra parte", "Documentos pessoais (RG e CPF)"] },
};

iniciar({
  numero: "5564981632450",
  prefixo: "Olá! Vim pelo site do escritório Mesquita e Sena.",
  revelaFoto: () => "inset(0 0 0 0)",
  aoPasso: (n) => { const v = $(".pasta"); if (!v) return; v.dataset.passo = n; const c = $(".cn", v); if (c) c.textContent = n + 1; },
  extras({ ligarWa }) {
    const lista = $(".check__lista"), conta = $(".check__conta strong"), total = $(".check__conta span"), btn = $(".check .btn--wa");
    const palco = $("[data-balanca3d]"), pct = $("[data-preparo]");
    const atualiza = () => {
      const n = $$("input:checked", lista).length, tot = $$("input", lista).length || 1;
      conta.textContent = n; pct.textContent = Math.round((n / tot) * 100) + "%";
      palco.dispatchEvent(new CustomEvent("preparo", { detail: n / tot }));
    };
    const mostra = (k) => {
      const d = LISTAS[k];
      lista.replaceChildren(...d.l.map((t, i) => {
        const li = document.createElement("li"), lb = document.createElement("label"), inp = document.createElement("input"), sp = document.createElement("span");
        li.style.animationDelay = i * 50 + "ms"; inp.type = "checkbox"; sp.textContent = t;
        lb.append(inp, sp); li.append(lb); return li;
      }));
      total.textContent = d.l.length; atualiza();
      btn.dataset.wa = d.m; ligarWa(btn, d.m);
    };
    lista.addEventListener("change", atualiza);
    $$(".assuntos button").forEach((b) => b.addEventListener("click", () => {
      $$(".assuntos button").forEach((x) => x.setAttribute("aria-selected", String(x === b)));
      mostra(b.dataset.k);
    }));
    mostra("trabalho");
  },
  abertura(hero, desktop) {
    hero.from(".hero__foto img", { scale: 1.15, duration: 2.4, ease: "power2.out" }, 0);
    hero.from(".hero__mono", { opacity: 0, y: 14, scale: 0.94, duration: 1.1 }, 0.25).from(".hero__assoc", { opacity: 0, letterSpacing: "0.6em", duration: 1.1 }, 0.8);
  },
  movimentos(desktop) {
    gsap.from(".principios li span", { opacity: 0, x: -14, duration: 0.6, stagger: 0.12, scrollTrigger: { trigger: ".principios", start: "top 85%", once: true } });
    if (desktop) gsap.fromTo(".escritorio__foto img", { yPercent: -5 }, { yPercent: 5, ease: "none", scrollTrigger: { trigger: ".escritorio", start: "top bottom", end: "bottom top", scrub: true } });
  },
  historia: (vis) => historiaCss(vis, 5),
});

carregar3d("[data-balanca3d]");
