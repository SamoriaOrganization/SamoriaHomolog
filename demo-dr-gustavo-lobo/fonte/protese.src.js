// Prótese reversa de ombro em 3D (montagem animada + giro ao arrastar)
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, Vector2, Vector3,
  LatheGeometry, SphereGeometry, CylinderGeometry, TorusGeometry,
  MeshPhysicalMaterial, PMREMGenerator, PointLight, DirectionalLight,
  ACESFilmicToneMapping, SRGBColorSpace, MathUtils, DoubleSide,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const palco = document.querySelector("[data-protese]");
if (palco) iniciar(palco);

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
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = SRGBColorSpace;
  palco.prepend(renderer.domElement);

  const cena = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  cena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0.3, 13);

  // Luzes de recorte com as cores da marca, refletidas no metal
  const azul = new PointLight(0x3d8bff, 60, 30); azul.position.set(-5, 3, 4); cena.add(azul);
  const coral = new PointLight(0xff6a5a, 35, 30); coral.position.set(5, -2, 3); cena.add(coral);
  const chave = new DirectionalLight(0xffffff, 1.4); chave.position.set(3, 6, 8); cena.add(chave);

  const titanio = new MeshPhysicalMaterial({ color: 0xa7b1ba, metalness: 1, roughness: 0.34 });
  const cromo = new MeshPhysicalMaterial({ color: 0xeef2f6, metalness: 1, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.05 });
  const poli = new MeshPhysicalMaterial({ color: 0xf6f8f9, metalness: 0, roughness: 0.42, sheen: 0.4, sheenColor: 0xdfe8ef, side: DoubleSide });

  const protese = new Group();
  cena.add(protese);

  // Haste umeral (afunilada) com o colo que recebe o inserto
  const perfilHaste = [
    [0.0, -4.6], [0.1, -4.55], [0.2, -4.2], [0.3, -3.2], [0.4, -2.0], [0.5, -1.0],
    [0.68, -0.35], [0.95, 0.0], [1.08, 0.12], [1.1, 0.3], [0.0, 0.3],
  ].map(([x, y]) => new Vector2(x, y));
  const haste = new Mesh(new LatheGeometry(perfilHaste, 96), titanio);
  // aletas de fixação
  for (let i = 0; i < 3; i++) {
    const aleta = new Mesh(new CylinderGeometry(0.05, 0.05, 1.4, 12), titanio);
    aleta.position.set(Math.cos((i * Math.PI * 2) / 3) * 0.55, -1.2, Math.sin((i * Math.PI * 2) / 3) * 0.55);
    aleta.rotation.z = Math.cos((i * Math.PI * 2) / 3) * 0.25;
    aleta.rotation.x = -Math.sin((i * Math.PI * 2) / 3) * 0.25;
    haste.add(aleta);
  }

  // Inserto de polietileno: copo com concavidade esférica
  const Rc = 1.02, topo = 0.62, fundo = 0.08, rin = 0.9;
  const perfilCopo = [new Vector2(0.0, 0.0), new Vector2(1.08, 0.0), new Vector2(1.12, topo), new Vector2(rin, topo)];
  for (let i = 1; i <= 28; i++) {
    const x = rin * (1 - i / 28);
    perfilCopo.push(new Vector2(x, fundo + Rc - Math.sqrt(Rc * Rc - x * x)));
  }
  const copo = new Mesh(new LatheGeometry(perfilCopo, 96), poli);

  // Glenosfera (meia esfera polida) + base com pino e parafusos
  const glenoide = new Group();
  const esfera = new Mesh(new SphereGeometry(1.0, 96, 48, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), cromo);
  esfera.rotation.x = Math.PI; // face curva para baixo
  const tampa = new Mesh(new CylinderGeometry(1.0, 1.0, 0.06, 96), cromo);
  tampa.position.y = 0.03;
  const base = new Mesh(new CylinderGeometry(0.7, 0.72, 0.16, 64), titanio);
  base.position.y = 0.14;
  const pino = new Mesh(new CylinderGeometry(0.16, 0.12, 1.0, 32), titanio);
  pino.position.y = 0.72;
  glenoide.add(esfera, tampa, base, pino);
  [-1, 1].forEach((lado) => {
    const parafuso = new Group();
    const corpo = new Mesh(new CylinderGeometry(0.09, 0.05, 1.3, 20), titanio);
    parafuso.add(corpo);
    for (let k = 0; k < 7; k++) {
      const rosca = new Mesh(new TorusGeometry(0.095 - k * 0.005, 0.018, 8, 24), titanio);
      rosca.rotation.x = Math.PI / 2;
      rosca.position.y = 0.5 - k * 0.16;
      parafuso.add(rosca);
    }
    const cabeca = new Mesh(new CylinderGeometry(0.16, 0.12, 0.1, 24), titanio);
    cabeca.position.y = -0.65;
    parafuso.add(cabeca);
    parafuso.position.set(lado * 0.42, 0.75, 0);
    parafuso.rotation.z = -lado * 0.35;
    glenoide.add(parafuso);
  });

  protese.add(haste, copo, glenoide);
  protese.rotation.set(0.12, 0.6, -0.08);
  protese.scale.setScalar(0.82);
  protese.position.y = 1.1;

  // Posições montadas e "explodidas"
  const montado = { copo: 0.3, glenoide: 1.4 };
  const explodido = { copo: 1.6, glenoide: 3.8, haste: -0.8 };
  let montagem = calmo ? 1 : 0; // 0 = peças separadas, 1 = montada
  const t0 = performance.now() + 500;

  // Rótulos que acompanham as peças
  const rotulos = [...palco.querySelectorAll("[data-peca]")].map((el) => ({
    el,
    alvo: { esfera: new Vector3(1.0, -0.2, 0), copo: new Vector3(1.1, 0.3, 0), haste: new Vector3(0.5, -2.6, 0) }[el.dataset.peca],
    obj: { esfera: glenoide, copo, haste }[el.dataset.peca],
  }));

  // Arrastar para girar (só na horizontal, para não travar a rolagem no celular)
  let arrastando = false, ultimoX = 0, giro = 0, velocidade = calmo ? 0 : 0.0035;
  palco.addEventListener("pointerdown", (e) => { arrastando = true; ultimoX = e.clientX; palco.setPointerCapture(e.pointerId); });
  palco.addEventListener("pointermove", (e) => { if (!arrastando) return; giro += (e.clientX - ultimoX) * 0.01; ultimoX = e.clientX; });
  ["pointerup", "pointercancel"].forEach((ev) => palco.addEventListener(ev, () => (arrastando = false)));

  // Ao rolar para fora do topo, a prótese se "desmonta" um pouco
  let desmonte = 0;
  addEventListener("scroll", () => {
    const h = palco.getBoundingClientRect();
    desmonte = MathUtils.clamp(-h.top / (h.height * 0.9), 0, 1);
  }, { passive: true });

  function ajustar() {
    const w = palco.clientWidth, h = palco.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = w < 560 ? 14.5 : 13;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(ajustar).observe(palco);
  ajustar();

  let visivel = true;
  new IntersectionObserver(([e]) => (visivel = e.isIntersecting)).observe(palco);

  const v = new Vector3();
  function quadro(t) {
    requestAnimationFrame(quadro);
    if (!visivel) return;
    if (!calmo) montagem = MathUtils.clamp((t - t0) / 2200, 0, 1);
    const e = 1 - Math.pow(1 - montagem, 4);
    const sep = Math.max(1 - e, desmonte * 0.55);
    copo.position.y = MathUtils.lerp(montado.copo, explodido.copo, sep);
    glenoide.position.y = MathUtils.lerp(montado.glenoide, explodido.glenoide, sep);
    haste.position.y = MathUtils.lerp(0, explodido.haste, sep);
    glenoide.rotation.y = sep * 1.2;
    giro += arrastando ? 0 : velocidade;
    protese.rotation.y = 0.6 + giro;
    protese.position.y = 1.1 + Math.sin(t / 1600) * (calmo ? 0 : 0.08);
    renderer.render(cena, camera);

    palco.classList.toggle("montada", montagem >= 1);
    const w = palco.clientWidth, h = palco.clientHeight;
    rotulos.forEach((r) => {
      v.copy(r.alvo);
      r.obj.localToWorld(v);
      v.project(camera);
      r.el.style.transform = `translate(${(v.x * 0.5 + 0.5) * w}px, ${(-v.y * 0.5 + 0.5) * h}px)`;
    });
  }
  requestAnimationFrame(quadro);
}
