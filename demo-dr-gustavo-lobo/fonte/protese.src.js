// Prótese reversa de ombro em 3D, na posição anatômica, dentro de ossos translúcidos (efeito raio-x)
// Gerar protese.js: npm i three esbuild && npx esbuild fonte/protese.src.js --bundle --minify --format=esm --outfile=protese.js
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, Vector2, Vector3,
  LatheGeometry, SphereGeometry, CylinderGeometry, TorusGeometry,
  MeshPhysicalMaterial, MeshBasicMaterial, PMREMGenerator, PointLight, DirectionalLight,
  ACESFilmicToneMapping, SRGBColorSpace, MathUtils, DoubleSide, BackSide, FrontSide, AdditiveBlending,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const palco = document.querySelector("[data-protese]");
if (palco) iniciar(palco);

function lathe(pontos, mat, seg = 96) {
  return new Mesh(new LatheGeometry(pontos.map(([x, y]) => new Vector2(x, y)), seg), mat);
}

function iniciar(palco) {
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let renderer;
  try {
    renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch (e) {
    palco.classList.add("sem-3d");
    return;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.outputColorSpace = SRGBColorSpace;
  palco.prepend(renderer.domElement);

  const cena = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  cena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new PerspectiveCamera(30, 1, 0.1, 100);

  const azul = new PointLight(0x3d8bff, 70, 30); azul.position.set(-6, 3, 5); cena.add(azul);
  const coral = new PointLight(0xff6a5a, 30, 30); coral.position.set(6, -3, 3); cena.add(coral);
  const chave = new DirectionalLight(0xffffff, 1.5); chave.position.set(3, 6, 8); cena.add(chave);

  const titanio = new MeshPhysicalMaterial({ color: 0xa9b3bc, metalness: 1, roughness: 0.32 });
  const cromo = new MeshPhysicalMaterial({ color: 0xf0f4f8, metalness: 1, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.04 });
  const poli = new MeshPhysicalMaterial({ color: 0xf6f8f9, roughness: 0.42, sheen: 0.5, sheenColor: 0xdfe8ef, side: DoubleSide });
  // osso "de raio-x": casca azulada translúcida
  const ossoFrente = new MeshPhysicalMaterial({ color: 0x9fd2ff, transparent: true, opacity: 0.14, roughness: 0.25, depthWrite: false, side: FrontSide, emissive: 0x1d4f86, emissiveIntensity: 0.4 });
  const ossoFundo = new MeshBasicMaterial({ color: 0x5aa8ff, transparent: true, opacity: 0.08, depthWrite: false, side: BackSide, blending: AdditiveBlending });
  const fantasma = (pontos) => { const g = new Group(); g.add(lathe(pontos, ossoFundo, 64), lathe(pontos, ossoFrente, 64)); return g; };

  // Eixo da articulação inclinado ~45° para dentro (como o colo do úmero)
  const ANG = Math.PI / 4;
  const eixo = new Vector3(-Math.sin(ANG), Math.cos(ANG), 0);
  const BASE_COPO = new Vector3(-0.18, 0.12, 0);

  const conjunto = new Group();
  cena.add(conjunto);

  // ---- Úmero ----
  const umero = new Group();
  const haste = lathe([[0, -5.2], [0.1, -5.15], [0.2, -4.8], [0.3, -3.6], [0.4, -2.4], [0.5, -1.4], [0.62, -0.8], [0.9, -0.25], [1.05, 0.0], [0, 0.0]], titanio);
  const aleta = new Mesh(new CylinderGeometry(0.06, 0.06, 1.6, 12), titanio);
  aleta.position.set(0.62, -1.2, 0); aleta.rotation.z = 0.32; haste.add(aleta);
  const Rc = 1.02, topo = 0.62, fundo = 0.08, rin = 0.9;
  const pc = [[0, 0], [1.1, 0], [1.14, topo], [rin, topo]];
  for (let i = 1; i <= 28; i++) { const x = rin * (1 - i / 28); pc.push([x, fundo + Rc - Math.sqrt(Rc * Rc - x * x)]); }
  const copoGrupo = new Group();
  copoGrupo.add(lathe([[0, -0.14], [1.12, -0.14], [1.16, 0.0], [0, 0.0]], titanio), lathe(pc, poli));
  copoGrupo.rotation.z = ANG;
  copoGrupo.position.copy(BASE_COPO);
  const ossoUmero = fantasma([[0, -6.4], [0.72, -6.4], [0.78, -4.5], [0.82, -2.6], [0.98, -1.3], [1.35, -0.5], [1.55, 0.05], [1.45, 0.3], [0, 0.3]]);
  umero.add(ossoUmero, haste, copoGrupo);

  // ---- Escápula ----
  const glenoide = new Group();
  const esfera = new Mesh(new SphereGeometry(1.0, 96, 48, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), cromo);
  esfera.rotation.x = Math.PI;
  const tampa = new Mesh(new CylinderGeometry(1.0, 1.0, 0.06, 96), cromo); tampa.position.y = 0.03;
  const base = new Mesh(new CylinderGeometry(0.7, 0.72, 0.16, 64), titanio); base.position.y = 0.14;
  const pino = new Mesh(new CylinderGeometry(0.16, 0.12, 1.1, 32), titanio); pino.position.y = 0.76;
  glenoide.add(esfera, tampa, base, pino);
  [-1, 1].forEach((lado) => {
    const p = new Group();
    p.add(new Mesh(new CylinderGeometry(0.09, 0.05, 1.4, 20), titanio));
    for (let k = 0; k < 8; k++) {
      const r = new Mesh(new TorusGeometry(0.095 - k * 0.005, 0.018, 8, 24), titanio);
      r.rotation.x = Math.PI / 2; r.position.y = 0.55 - k * 0.16; p.add(r);
    }
    p.position.set(lado * 0.42, 0.8, 0); p.rotation.z = -lado * 0.35;
    glenoide.add(p);
  });
  const ossoEscapula = fantasma([[0, 0.2], [1.15, 0.2], [1.05, 0.6], [0.95, 1.2], [1.4, 2.2], [2.2, 3.2], [0, 3.2]]);
  ossoEscapula.scale.set(1, 1, 0.45);
  glenoide.add(ossoEscapula);
  glenoide.rotation.z = ANG;

  conjunto.add(umero, glenoide);
  conjunto.position.set(0.9, 1.0, 0);

  const montado = BASE_COPO.clone().addScaledVector(eixo, fundo + Rc);
  let montagem = calmo ? 1 : 0;

  const rotulos = [...palco.querySelectorAll("[data-peca]")].map((el) => ({
    el,
    alvo: { esfera: new Vector3(0, 0.9, 0.9), copo: new Vector3(1.15, 0.3, 0), haste: new Vector3(0.45, -3.2, 0) }[el.dataset.peca],
    obj: { esfera: glenoide, copo: copoGrupo, haste }[el.dataset.peca],
  }));

  let arrastando = false, ultimoX = 0, giro = 0;
  const vel = calmo ? 0 : 0.006;
  palco.addEventListener("pointerdown", (e) => { arrastando = true; ultimoX = e.clientX; palco.setPointerCapture(e.pointerId); });
  palco.addEventListener("pointermove", (e) => { if (arrastando) { giro += (e.clientX - ultimoX) * 0.006; ultimoX = e.clientX; } });
  ["pointerup", "pointercancel"].forEach((ev) => palco.addEventListener(ev, () => (arrastando = false)));

  function ajustar() {
    const w = palco.clientWidth, h = palco.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.set(0, 0, w < 560 ? 22 : 18);
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(ajustar).observe(palco);
  ajustar();

  let visivel = false, inicio = null;
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; }, { threshold: 0.2 }).observe(palco);

  const v = new Vector3();
  function quadro(t) {
    requestAnimationFrame(quadro);
    if (!visivel) return;
    if (inicio === null) inicio = t; // a montagem começa quando a seção aparece na tela
    if (!calmo) montagem = MathUtils.clamp((t - inicio - 300) / 2400, 0, 1);
    const sep = 1 - (1 - Math.pow(1 - montagem, 4));
    glenoide.position.copy(montado).addScaledVector(eixo, sep * 3.2);
    copoGrupo.position.copy(BASE_COPO).addScaledVector(eixo, sep * 1.4);
    haste.position.y = -sep * 1.2;
    glenoide.rotation.y = sep * 1.4;
    if (!arrastando) giro += vel * 0.016 * 60 / 60;
    conjunto.rotation.y = -0.35 + Math.sin(giro) * 0.85; // balança de um lado a outro, sem dar as costas
    conjunto.position.y = 1.0 + Math.sin(t / 1700) * (calmo ? 0 : 0.07);
    renderer.render(cena, camera);

    palco.classList.toggle("montada", montagem >= 1);
    const w = palco.clientWidth, h = palco.clientHeight;
    rotulos.forEach((r) => {
      v.copy(r.alvo); r.obj.localToWorld(v); v.project(camera);
      r.el.style.transform = `translate(${(v.x * 0.5 + 0.5) * w}px, ${(-v.y * 0.5 + 0.5) * h}px)`;
    });
  }
  requestAnimationFrame(quadro);
}
