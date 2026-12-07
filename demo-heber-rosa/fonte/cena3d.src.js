// Dr. Heber Rosa · esfera macia que guia a respiração (5 s inspirando, 5 s soltando = 6 respirações por minuto).
// Só se move depois que a pessoa aperta "Começar"; para sozinha em 1 minuto. Com movimento reduzido, a esfera fica parada e o guia é só texto.
import { Group, Mesh, IcosahedronGeometry, MeshPhysicalMaterial, Color, Vector3 } from "three";
import { palco3d } from "../../tools/previa-kit/tres.js";

const el = document.querySelector("[data-respiro3d]");
if (el) palco3d(el, {
  camZ: 7.5, fov: 30, autoGiro: 0, exposicao: 0.85, luz: 0.9,
  montar(cena) {
    const grupo = new Group();
    cena.add(grupo);
    const geo = new IcosahedronGeometry(1.35, 24);
    const base = geo.attributes.position.array.slice();
    const mat = new MeshPhysicalMaterial({ color: 0x7f9c79, roughness: 0.55, envMapIntensity: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.4 });
    const bola = new Mesh(geo, mat);
    grupo.add(bola);
    const salvia = new Color(0x7f9c79), pessego = new Color(0xe39a6c), v = new Vector3();

    const est = { ativo: false, inicio: 0, fase: "" };
    const rotulo = document.querySelector("[data-respiro-rotulo]");
    const btn = document.querySelector("[data-respiro-btn]");
    const anel = document.querySelector("[data-respiro-anel]");
    const CICLO = 10, TOTAL = 60;

    function ondular(t, forca) {
      const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        v.set(base[i * 3], base[i * 3 + 1], base[i * 3 + 2]);
        const n = Math.sin(v.x * 2.1 + t * 0.7) * Math.sin(v.y * 1.8 + t * 0.5) * Math.sin(v.z * 2.4 + t * 0.6);
        v.multiplyScalar(1 + n * 0.06 * forca);
        p.setXYZ(i, v.x, v.y, v.z);
      }
      p.needsUpdate = true;
      geo.computeVertexNormals();
    }
    ondular(0, 1);

    let relogio = 0;
    function parar(txt) {
      est.ativo = false;
      btn.textContent = "Começar de novo"; btn.setAttribute("aria-pressed", "false");
      rotulo.textContent = txt;
      if (anel) anel.style.setProperty("--feito", 0);
    }
    btn.addEventListener("click", () => {
      if (est.ativo) { parar("Pausado. Quando quiser, comece de novo."); return; }
      est.ativo = true; est.inicio = relogio;
      btn.textContent = "Parar"; btn.setAttribute("aria-pressed", "true");
      el.__3d && el.__3d.pedir();
    });

    return {
      grupo,
      tick(t, dt, api) {
        relogio = t;
        if (!est.ativo) return false;
        const e = t - est.inicio;
        if (e >= TOTAL) { parar("Pronto. Um minuto só seu."); return false; }
        const c = (e % CICLO) / CICLO;              // 0..1 dentro da respiração
        const entra = c < 0.5;
        const s = entra ? Math.sin((c / 0.5) * Math.PI / 2) : Math.cos(((c - 0.5) / 0.5) * Math.PI / 2); // 0..1..0 suave
        const fase = entra ? "Inspire devagar" : "Solte o ar";
        const falta = Math.ceil((entra ? 0.5 - c : 1 - c) * CICLO);
        const txt = fase + " · " + falta;
        if (rotulo.textContent !== txt) rotulo.textContent = txt;
        if (anel) anel.style.setProperty("--feito", (e / TOTAL).toFixed(3));
        if (!api.calmo) {
          bola.scale.setScalar(0.78 + s * 0.32);
          mat.color.copy(salvia).lerp(pessego, s);
          ondular(t, 0.6 + s * 0.6);
          grupo.rotation.y += dt * 0.08;
        }
        return true;
      },
    };
  },
});
