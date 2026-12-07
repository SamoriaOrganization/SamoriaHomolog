// Prospec · carimbo 3D sobre uma guia de imposto. Ao carregar (e a cada clique em "Carimbar"), desce e marca "EM DIA".
import {
  Group, Mesh, Vector2, LatheGeometry, BoxGeometry, CylinderGeometry, PlaneGeometry,
  MeshPhysicalMaterial, MeshBasicMaterial, CanvasTexture, SRGBColorSpace, MathUtils,
} from "three";
import { palco3d } from "../../tools/previa-kit/tres.js";

function texturaGuia() {
  const c = document.createElement("canvas"); c.width = 768; c.height = 1024;
  const g = c.getContext("2d");
  g.fillStyle = "#fbf8f1"; g.fillRect(0, 0, 768, 1024);
  g.fillStyle = "#123c3a"; g.font = "700 54px Georgia, serif"; g.fillText("Guia do mês", 64, 120);
  g.font = "600 30px sans-serif"; g.fillStyle = "#4f5b58"; g.fillText("Simples Nacional · vencimento dia 20", 64, 175);
  g.strokeStyle = "rgba(18,60,58,.14)"; g.lineWidth = 3;
  for (let y = 250; y < 960; y += 58) { g.beginPath(); g.moveTo(64, y); g.lineTo(704, y); g.stroke(); }
  g.fillStyle = "rgba(18,60,58,.22)";
  [[64, 290, 380], [64, 348, 300], [64, 406, 420], [64, 522, 260], [64, 580, 340], [64, 696, 300]].forEach(([x, y, w]) => g.fillRect(x, y - 22, w, 14));
  g.fillStyle = "#123c3a"; g.font = "700 40px sans-serif"; g.fillText("Total", 64, 880); g.textAlign = "right"; g.fillText("R$ ●●●,●●", 704, 880);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t;
}
function texturaMarca() {
  const c = document.createElement("canvas"); c.width = 512; c.height = 512;
  const g = c.getContext("2d");
  g.translate(256, 256); g.rotate(-0.22);
  g.strokeStyle = "#e0684b"; g.fillStyle = "#e0684b";
  g.lineWidth = 16; g.beginPath(); g.arc(0, 0, 200, 0, Math.PI * 2); g.stroke();
  g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 168, 0, Math.PI * 2); g.stroke();
  g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "800 104px Georgia, serif"; g.fillText("EM DIA", 0, 8);
  g.font = "700 34px sans-serif"; g.fillText("PROSPEC", 0, -96); g.fillText("CONTÁBIL", 0, 104);
  // textura de tinta: falhas aleatórias
  g.globalCompositeOperation = "destination-out";
  for (let i = 0; i < 900; i++) { g.globalAlpha = Math.random() * 0.5; g.beginPath(); g.arc((Math.random() - 0.5) * 420, (Math.random() - 0.5) * 420, Math.random() * 5, 0, 7); g.fill(); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
}

const el = document.querySelector("[data-carimbo3d]");
if (el) palco3d(el, {
  camZ: 11.5, camY: 7, alvoY: 0.9, fov: 30, autoGiro: 0.12, exposicao: 1,
  montar(cena, { calmo }) {
    const grupo = new Group();
    grupo.rotation.set(0, -0.35, 0);
    cena.add(grupo);

    const papel = new Mesh(new BoxGeometry(3.6, 0.03, 4.8), [
      new MeshPhysicalMaterial({ color: 0xf3ede0 }), new MeshPhysicalMaterial({ color: 0xf3ede0 }),
      new MeshPhysicalMaterial({ map: texturaGuia(), roughness: 0.9 }), new MeshPhysicalMaterial({ color: 0xe8e0cf }),
      new MeshPhysicalMaterial({ color: 0xf3ede0 }), new MeshPhysicalMaterial({ color: 0xf3ede0 }),
    ]);
    papel.rotation.y = 0.08;
    grupo.add(papel);
    const marcaMat = new MeshBasicMaterial({ map: texturaMarca(), transparent: true, opacity: 0, depthWrite: false });
    const marca = new Mesh(new PlaneGeometry(1.9, 1.9), marcaMat);
    marca.rotation.x = -Math.PI / 2; marca.position.set(0.55, 0.03, 0.75);
    papel.add(marca);

    // carimbo
    const carimbo = new Group();
    const laca = new MeshPhysicalMaterial({ color: 0x123c3a, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08 });
    const metal = new MeshPhysicalMaterial({ color: 0xc9c2b4, metalness: 1, roughness: 0.3 });
    const borracha = new MeshPhysicalMaterial({ color: 0xe0684b, roughness: 0.7 });
    const cabo = new Mesh(new LatheGeometry([[0, 0], [0.32, 0.02], [0.42, 0.25], [0.3, 0.6], [0.24, 1.0], [0.42, 1.35], [0.38, 1.55], [0, 1.62]].map(([x, y]) => new Vector2(x, y)), 48), laca);
    cabo.position.y = 0.62;
    const pescoco = new Mesh(new CylinderGeometry(0.2, 0.26, 0.32, 32), metal);
    pescoco.position.y = 0.48;
    const bloco = new Mesh(new BoxGeometry(1.95, 0.36, 1.95), laca);
    bloco.position.y = 0.2;
    const placa = new Mesh(new CylinderGeometry(0.94, 0.94, 0.1, 64), borracha);
    placa.position.y = -0.03;
    carimbo.add(cabo, pescoco, bloco, placa);
    carimbo.position.set(0.55, 2.4, 0.75);
    grupo.add(carimbo);
    grupo.position.y = -0.6;

    // estado do carimbo: 0 parado no alto, 1 descendo, 2 pressionando, 3 subindo
    let fase = 0, tf = 0;
    const carimbar = () => { if (fase === 0) { fase = 1; tf = 0; el.__3d && el.__3d.pedir(); } };
    el.addEventListener("carimbar", carimbar);
    if (!calmo) setTimeout(carimbar, 1200); else marcaMat.opacity = 1;

    return {
      grupo,
      tick(t, dt, api) {
        tf += dt;
        if (api.calmo && fase) { marcaMat.opacity = 1; fase = 0; carimbo.position.y = 2.4; return false; }
        if (fase === 1) {
          const k = Math.min(tf / 0.38, 1);
          carimbo.position.y = MathUtils.lerp(2.4, 0.08, k * k * k);
          if (k >= 1) { fase = 2; tf = 0; marcaMat.opacity = 0.95; }
        } else if (fase === 2) {
          const k = Math.min(tf / 0.22, 1);
          carimbo.scale.y = 1 - Math.sin(k * Math.PI) * 0.07;
          if (k >= 1) { fase = 3; tf = 0; }
        } else if (fase === 3) {
          const k = Math.min(tf / 0.7, 1);
          carimbo.position.y = MathUtils.lerp(0.08, 2.4, 1 - Math.pow(1 - k, 3));
          if (k >= 1) { fase = 0; el.dispatchEvent(new Event("carimbou")); }
        } else if (!api.parado) {
          carimbo.position.y = 2.4 + Math.sin(t * 1.4) * 0.08;
        }
        return fase !== 0 || !api.parado;
      },
    };
  },
});
