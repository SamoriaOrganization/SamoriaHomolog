// Kit de prévias Samoria: palco 3D (Three.js) com o mínimo que toda cena precisa.
// Ambiente de estúdio, arrastar para girar (sem zoom, sem roubar a rolagem vertical),
// render só quando visível, botão de pausa do giro, prefers-reduced-motion e reserva sem WebGL.
// Cada prévia passa montar(cena, ferramentas) e recebe de volta { grupo, tick?(t, dt) }.
import {
  WebGLRenderer, Scene, PerspectiveCamera, PMREMGenerator, DirectionalLight,
  ACESFilmicToneMapping, SRGBColorSpace, MathUtils,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export function palco3d(el, cfg) {
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pequeno = matchMedia("(max-width: 700px)").matches;
  let renderer;
  try {
    renderer = new WebGLRenderer({ antialias: !pequeno, alpha: true, powerPreference: "high-performance" });
  } catch (e) {
    el.classList.add("sem-3d");
    return null;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, pequeno ? 1.5 : 2));
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = cfg.exposicao || 1;
  renderer.outputColorSpace = SRGBColorSpace;
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.touchAction = "pan-y";
  el.prepend(canvas);

  const cena = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  cena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const luz = new DirectionalLight(0xffffff, cfg.luz ?? 1.4);
  luz.position.set(3, 6, 8);
  cena.add(luz);
  const camera = new PerspectiveCamera(cfg.fov || 30, 1, 0.1, 100);
  camera.position.set(0, cfg.camY || 0, cfg.camZ || 8);
  camera.lookAt(0, cfg.alvoY || 0, 0);

  const { grupo, tick } = cfg.montar(cena, { renderer, camera, calmo, pequeno });
  const rotBase = { x: grupo.rotation.x, y: grupo.rotation.y };
  const giro = { x: 0, y: 0, alvoX: 0, alvoY: 0, auto: !calmo && cfg.autoGiro !== 0 };

  // arrastar para girar
  let arrastando = false, px = 0, py = 0;
  canvas.addEventListener("pointerdown", (e) => { arrastando = true; px = e.clientX; py = e.clientY; canvas.setPointerCapture(e.pointerId); el.classList.add("arrastando"); pedir(); });
  canvas.addEventListener("pointermove", (e) => {
    if (!arrastando) return;
    giro.alvoY += (e.clientX - px) * 0.01;
    giro.alvoX = MathUtils.clamp(giro.alvoX + (e.clientY - py) * 0.006, -0.6, 0.6);
    px = e.clientX; py = e.clientY; pedir();
  });
  const solta = () => { arrastando = false; el.classList.remove("arrastando"); };
  canvas.addEventListener("pointerup", solta);
  canvas.addEventListener("pointercancel", solta);

  const pausa = el.querySelector("[data-pausa]");
  if (pausa) {
    if (calmo || cfg.autoGiro === 0) pausa.hidden = true;
    else {
      pausa.hidden = false;
      pausa.addEventListener("click", () => {
        giro.auto = !giro.auto;
        api.parado = !giro.auto;
        pausa.textContent = giro.auto ? "Pausar giro" : "Girar sozinho";
        pausa.setAttribute("aria-pressed", String(!giro.auto));
        pedir();
      });
    }
  }

  const resize = () => {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return;
    renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / r.height;
    camera.updateProjectionMatrix();
    pedir();
  };
  new ResizeObserver(resize).observe(el);

  let antes = performance.now();
  let t = 0, visivel = true, pendente = true;
  function quadro() {
    const agora = performance.now(); const dt = Math.min((agora - antes) / 1000, 0.05); antes = agora;
    if (giro.auto && !arrastando) giro.alvoY += dt * (cfg.autoGiro || 0.35);
    giro.y += (giro.alvoY - giro.y) * (calmo ? 1 : 0.12);
    giro.x += (giro.alvoX - giro.x) * (calmo ? 1 : 0.12);
    grupo.rotation.y = rotBase.y + giro.y;
    grupo.rotation.x = rotBase.x + giro.x;
    t += dt;
    const mexeu = tick ? tick(t, dt, api) : false;
    renderer.render(cena, camera);
    pendente = false;
    const parado = !giro.auto && !arrastando && Math.abs(giro.alvoY - giro.y) < 0.001 && Math.abs(giro.alvoX - giro.x) < 0.001 && !mexeu;
    if (parado) renderer.setAnimationLoop(null);
  }
  function pedir() {
    pendente = true;
    if (visivel && !document.hidden) renderer.setAnimationLoop(quadro);
  }
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; if (visivel) pedir(); else renderer.setAnimationLoop(null); }).observe(el);
  document.addEventListener("visibilitychange", () => (document.hidden ? renderer.setAnimationLoop(null) : pedir()));

  const api = { cena, camera, grupo, pedir, calmo, parado: calmo, estado: {} };
  el.__3d = api;
  resize();
  el.classList.add("com-3d");
  el.dispatchEvent(new CustomEvent("pronto3d", { detail: api }));
  return api;
}
