// Ferro Lento — cena 3D guiada pela rolagem.
// A faca nasce como barra incandescente, é forjada (golpes com faíscas), temperada,
// revelada pelo ácido (damasco), afiada e recebe o cabo. Tudo é função de um "tempo de filme"
// T (0 a 60 s) calculado a partir da rolagem: rolar para trás rebobina a cena.
import {
  WebGLRenderer, Scene, PerspectiveCamera, PMREMGenerator, DirectionalLight, PointLight,
  ACESFilmicToneMapping, SRGBColorSpace, BufferGeometry, BufferAttribute, Float32BufferAttribute,
  MeshStandardMaterial, MeshPhysicalMaterial, Mesh, Group, DoubleSide, Shape, ExtrudeGeometry,
  CylinderGeometry, CanvasTexture, RepeatWrapping, Sprite, SpriteMaterial, AdditiveBlending,
  Points, ShaderMaterial, Vector3, Color, Euler,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export const DURACAO = 60;

// ---------- utilidades ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const suave = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const saida = (t) => 1 - Math.pow(1 - clamp(t), 3);
const mix = (a, b, t) => a + (b - a) * t;

// ---------- perfil da lâmina (gyuto) ----------
function perfil(u) {
  const x = mix(-1.55, 2.75, u);
  let lombada = 0;
  if (u > 0.7) { const k = (u - 0.7) / 0.3; lombada = -0.5 * k * k; }
  let fio = -0.98;
  if (u > 0.42) { const k = (u - 0.42) / 0.58; fio = -0.98 + 0.48 * Math.pow(k, 1.9); }
  if (u < 0.03) fio = mix(-0.9, -0.98, u / 0.03); // calcanhar levemente arredondado
  return { x, lombada, fio };
}
const espessura = (u) => 0.052 * (1 - 0.78 * u);
const desbaste = (v) => (v < 0.45 ? 1 : mix(1, 0.05, Math.pow((v - 0.45) / 0.55, 0.9)));

function geometriaLamina(NU, M) {
  const R = 2 * (M + 1);
  const pos = [], bar = [], uv = [], idx = [];
  const anel = (u) => {
    const p = perfil(u), T = espessura(u);
    const pts = [];
    for (let i = 0; i <= M; i++) { const v = i / M; pts.push([v, 1]); }
    for (let i = M; i >= 0; i--) { const v = i / M; pts.push([v, -1]); }
    return pts.map(([v, lado]) => ({
      b: [p.x, mix(p.lombada, p.fio, v), lado * T * desbaste(v)],
      t: [mix(-1.25, 1.25, u), mix(-0.2, -0.78, v), lado * 0.2],
      uv: [u, v],
    }));
  };
  for (let j = 0; j <= NU; j++) {
    for (const q of anel(j / NU)) { pos.push(...q.b); bar.push(...q.t); uv.push(...q.uv); }
  }
  for (let j = 0; j < NU; j++) {
    for (let k = 0; k < R; k++) {
      const a = j * R + k, b = j * R + ((k + 1) % R), c = (j + 1) * R + k, d = (j + 1) * R + ((k + 1) % R);
      idx.push(a, c, b, b, c, d);
    }
  }
  // tampas (calcanhar e ponta) com vértices próprios, para a barra ter faces retas
  for (const u of [0, 1]) {
    const base = pos.length / 3;
    const q = anel(u);
    const cb = [0, 0, 0], ct = [0, 0, 0];
    q.forEach((p) => { for (let i = 0; i < 3; i++) { cb[i] += p.b[i] / R; ct[i] += p.t[i] / R; } });
    pos.push(...cb); bar.push(...ct); uv.push(u, 0.5);
    q.forEach((p) => { pos.push(...p.b); bar.push(...p.t); uv.push(...p.uv); });
    for (let k = 0; k < R; k++) {
      const a = base + 1 + k, b = base + 1 + ((k + 1) % R);
      if (u === 0) idx.push(base, b, a); else idx.push(base, a, b);
    }
  }
  const gBarra = new BufferGeometry();
  gBarra.setAttribute("position", new Float32BufferAttribute(bar, 3));
  gBarra.setIndex(idx); gBarra.computeVertexNormals();
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setIndex(idx); g.computeVertexNormals();
  g.setAttribute("aBarra", new Float32BufferAttribute(bar, 3));
  g.setAttribute("aBarraN", gBarra.getAttribute("normal"));
  g.setAttribute("aUV", new Float32BufferAttribute(uv, 2));
  g.computeBoundingSphere(); g.boundingSphere.radius += 1;
  return g;
}

// ---------- material do aço (forja, calor, damasco, hamon, fio) ----------
const GLSL_RUIDO = /* glsl */ `
float h21(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float vruido(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float s=0., a=.5; for(int i=0;i<4;i++){ s+=a*vruido(p); p*=2.03; a*=.5; } return s; }
vec3 rampaCalor(float h){
  vec3 c = mix(vec3(.2,.004,0.), vec3(.75,.035,0.), smoothstep(0.,.45,h));
  c = mix(c, vec3(1.,.12,.005), smoothstep(.45,.82,h));
  return mix(c, vec3(1.,.27,.035), smoothstep(.82,1.,h));
}`;

function materialAco(u) {
  const m = new MeshStandardMaterial({ color: 0x9a9ca0, metalness: 1, roughness: 0.3, side: DoubleSide });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", `#include <common>
        attribute vec3 aBarra; attribute vec3 aBarraN; attribute vec2 aUV;
        uniform float uForja; varying vec2 vUV; varying vec3 vLoc;`)
      .replace("#include <beginnormal_vertex>", `vec3 objectNormal = normalize(mix(aBarraN, normal, uForja));
        #ifdef USE_TANGENT
        vec3 objectTangent = vec3( tangent.xyz );
        #endif`)
      .replace("#include <begin_vertex>", `vec3 transformed = mix(aBarra, position, uForja); vUV = aUV; vLoc = position;`);
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>
        uniform float uCalor, uCamadas, uHamon, uPolimento, uFioLuz, uRelogio;
        varying vec2 vUV; varying vec3 vLoc; ${GLSL_RUIDO}`)
      .replace("#include <color_fragment>", `#include <color_fragment>
        float rn = fbm(vLoc.xy*vec2(1.1,2.2));
        float bandas = sin(vLoc.y*88.0 + rn*16.0 + fbm(vLoc.xy*vec2(2.5,7.0))*7.0 + vLoc.x*4.0);
        float dam = smoothstep(-0.55, 0.55, bandas) * uCamadas;
        vec3 aco = mix(vec3(.5,.51,.53), mix(vec3(.3,.31,.33), vec3(.72,.73,.75), dam), uCamadas);
        float linha = .66 + .05*sin(vUV.x*34.0) + .07*(fbm(vUV*vec2(18.,3.))-.5);
        float ham = smoothstep(linha, linha+.05, vUV.y) * uHamon;
        aco = mix(aco, vec3(.86,.87,.9), ham*.55);
        diffuseColor.rgb = mix(vec3(.13,.12,.11) + .05*rn, aco, uPolimento);`)
      .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
        roughnessFactor = mix(.82, mix(.36,.16,dam) - ham*.08, uPolimento);`)
      .replace("#include <metalnessmap_fragment>", `#include <metalnessmap_fragment>
        metalnessFactor = mix(.45, 1., uPolimento);`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        float cintila = .06*(vruido(vLoc.xy*9.0 + uRelogio*.7)-.5);
        float h = clamp(uCalor*1.3 - vUV.y*.45*(1.-uCalor) + cintila, 0., 1.);
        float casca = .7 + .6*fbm(vLoc.xy*vec2(3.,9.) + uRelogio*.04);
        totalEmissiveRadiance += rampaCalor(h) * h*h * 0.55 * casca;
        float faixa = 1. - smoothstep(0., .03, abs(vUV.x - uFioLuz));
        totalEmissiveRadiance += vec3(1.,.93,.82) * faixa * smoothstep(.88,.99,vUV.y) * 4.0 * step(.001,uFioLuz) * step(uFioLuz,.999);`);
  };
  return m;
}

// ---------- madeira (pau-ferro) desenhada em canvas ----------
function texturaMadeira() {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 256;
  const g = c.getContext("2d");
  g.fillStyle = "#3b2218"; g.fillRect(0, 0, 1024, 256);
  for (let i = 0; i < 140; i++) {
    const y0 = Math.random() * 256, amp = 4 + Math.random() * 14, f = 0.004 + Math.random() * 0.01, ph = Math.random() * 6;
    const claro = Math.random() < 0.45;
    g.strokeStyle = claro ? `rgba(122,74,48,${0.15 + Math.random() * 0.3})` : `rgba(20,9,5,${0.2 + Math.random() * 0.4})`;
    g.lineWidth = 0.6 + Math.random() * 2.6;
    g.beginPath();
    for (let x = 0; x <= 1024; x += 8) {
      const y = y0 + Math.sin(x * f + ph) * amp + Math.sin(x * f * 3.1 + ph * 2) * amp * 0.25;
      x ? g.lineTo(x, y) : g.moveTo(x, y);
    }
    g.stroke();
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(0.55, 1.6); t.anisotropy = 4;
  return t;
}

function montarCabo() {
  const cabo = new Group();
  const forma = new Shape();
  forma.moveTo(-1.6, -0.07);
  forma.bezierCurveTo(-2.3, -0.02, -3.0, 0.0, -3.42, -0.07);
  forma.bezierCurveTo(-3.64, -0.13, -3.64, -0.66, -3.42, -0.74);
  forma.bezierCurveTo(-3.0, -0.81, -2.3, -0.73, -1.6, -0.7);
  forma.lineTo(-1.6, -0.07);
  const madeira = new MeshPhysicalMaterial({ map: texturaMadeira(), roughness: 0.5, clearcoat: 0.55, clearcoatRoughness: 0.35, sheen: 0.2 });
  const gEsc = new ExtrudeGeometry(forma, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.045, bevelSize: 0.04, bevelSegments: 5, curveSegments: 40 });
  const escD = new Mesh(gEsc, madeira); escD.position.z = 0.067;
  const escE = new Mesh(gEsc, madeira); escE.position.z = -0.067 - 0.1;
  const espiga = new Mesh(new ExtrudeGeometry(forma, { depth: 0.044, bevelEnabled: false, curveSegments: 40 }),
    new MeshStandardMaterial({ color: 0x8d8f93, metalness: 1, roughness: 0.28 }));
  espiga.position.z = -0.022;

  const fBol = new Shape();
  fBol.moveTo(-1.56, -0.02); fBol.lineTo(-1.56, -0.86);
  fBol.quadraticCurveTo(-1.6, -0.9, -1.66, -0.84); fBol.lineTo(-1.74, -0.76);
  fBol.quadraticCurveTo(-1.79, -0.72, -1.79, -0.66); fBol.lineTo(-1.79, -0.1);
  fBol.quadraticCurveTo(-1.79, -0.02, -1.72, -0.02); fBol.lineTo(-1.56, -0.02);
  const bolster = new Mesh(new ExtrudeGeometry(fBol, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.025, bevelSegments: 4, curveSegments: 16 }),
    new MeshStandardMaterial({ color: 0x2a2b2e, metalness: 1, roughness: 0.18 }));
  bolster.position.z = -0.1;

  const latao = new MeshStandardMaterial({ color: 0xc89a55, metalness: 1, roughness: 0.22 });
  const rebites = [-2.25, -2.8, -3.25].map((x) => {
    const r = new Mesh(new CylinderGeometry(0.045, 0.045, 0.33, 28), latao);
    r.rotation.x = Math.PI / 2; r.position.set(x, -0.39, 0);
    return r;
  });
  cabo.add(espiga, escD, escE, bolster, ...rebites);
  return { cabo, espiga, escD, escE, bolster, rebites };
}

// ---------- faíscas determinísticas (rebobinam com a rolagem) ----------
const GOLPES = [12, 15.2, 18.4, 21.6];
function montarFaiscas(N) {
  const g = new BufferGeometry();
  const sem = new Float32Array(N * 4), vel = new Float32Array(N * 3), pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    sem[i * 4] = i % 4;
    sem[i * 4 + 1] = 0.45 + Math.random() * 0.9; // vida
    sem[i * 4 + 2] = Math.random() * 2.6 - 1.2; // ponto ao longo da peça
    sem[i * 4 + 3] = Math.random();
    const a = Math.random() * Math.PI * 2, e = Math.random() * 1.2 + 0.2, sp = 1.5 + Math.random() * 4.5;
    vel[i * 3] = Math.cos(a) * Math.cos(e) * sp;
    vel[i * 3 + 1] = Math.sin(e) * sp * 1.1;
    vel[i * 3 + 2] = Math.sin(a) * Math.cos(e) * sp;
  }
  g.setAttribute("position", new BufferAttribute(pos, 3));
  g.setAttribute("aSem", new BufferAttribute(sem, 4));
  g.setAttribute("aVel", new BufferAttribute(vel, 3));
  g.boundingSphere = null;
  const mat = new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending,
    uniforms: { uT: { value: 0 }, uGolpes: { value: GOLPES }, uEscala: { value: 1 } },
    vertexShader: /* glsl */ `
      uniform float uT; uniform float uGolpes[4]; uniform float uEscala;
      attribute vec4 aSem; attribute vec3 aVel; varying float vIdade;
      void main(){
        int k = int(aSem.x); float t0 = uGolpes[0];
        if(k==1) t0 = uGolpes[1]; else if(k==2) t0 = uGolpes[2]; else if(k==3) t0 = uGolpes[3];
        float idade = (uT - t0) * 0.9; float vida = aSem.y;
        vIdade = idade / vida;
        vec3 p = vec3(aSem.z, -0.2, 0.0) + aVel*idade + vec3(0., -6.5, 0.)*idade*idade;
        vec4 mv = modelViewMatrix * vec4(p, 1.);
        gl_Position = projectionMatrix * mv;
        float viva = step(0., idade) * step(idade, vida);
        gl_PointSize = viva * uEscala * (3.0 + aSem.w*5.0) * (1.0 - vIdade*.6) * (6.0 / -mv.z);
      }`,
    fragmentShader: /* glsl */ `
      varying float vIdade;
      void main(){
        float d = length(gl_PointCoord - .5); if(d > .5) discard;
        float a = smoothstep(.5, 0., d) * (1. - vIdade);
        vec3 c = mix(vec3(1.,.9,.6), vec3(1.,.32,.05), vIdade);
        gl_FragColor = vec4(c * a * 1.6, a);
      }`,
  });
  const p = new Points(g, mat); p.frustumCulled = false;
  return p;
}

function texturaBrilho() {
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const g = c.getContext("2d");
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, "rgba(255,140,60,1)"); r.addColorStop(0.35, "rgba(255,80,20,.35)"); r.addColorStop(1, "rgba(255,40,0,0)");
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  return new CanvasTexture(c);
}

// ---------- roteiro da câmera (T em segundos de filme) ----------
const CAMERA = [
  { t: 0, p: [0.6, -0.15, 3.0], a: [0.1, -0.5, 0] },
  { t: 9, p: [-0.5, 0.45, 4.0], a: [0, -0.48, 0] },
  { t: 13, p: [0.2, 1.5, 5.0], a: [0.3, -0.5, 0] },
  { t: 24, p: [0.9, 1.1, 5.6], a: [0.55, -0.5, 0] },
  { t: 31, p: [0.2, -0.15, 6.0], a: [0.55, -0.48, 0] },
  { t: 36.5, p: [0.6, -0.1, 5.2], a: [0.6, -0.48, 0] },
  { t: 41, p: [1.3, -0.25, 2.6], a: [1.0, -0.55, 0] },
  { t: 45, p: [2.5, -1.05, 1.7], a: [1.5, -0.8, 0] },
  { t: 48.3, p: [2.0, -0.9, 1.9], a: [0.9, -0.85, 0] },
  { t: 50.5, p: [-2.2, 0.7, 3.6], a: [-2.4, -0.4, 0] },
  { t: 54.5, p: [-1.4, 0.45, 4.4], a: [-2.0, -0.42, 0] },
  { t: 58, p: [-0.7, 0.55, 9.0], a: [-0.45, -0.85, 0] },
  { t: 60, p: [-0.15, 0.25, 8.6], a: [-0.45, -0.85, 0] },
];
function quadroCamera(T) {
  let i = 0;
  while (i < CAMERA.length - 2 && T > CAMERA[i + 1].t) i++;
  const A = CAMERA[i], B = CAMERA[i + 1];
  const k = suave(A.t, B.t, T);
  return { p: A.p.map((v, j) => mix(v, B.p[j], k)), a: A.a.map((v, j) => mix(v, B.a[j], k)) };
}

// ---------- estado da peça em função de T ----------
export function estado(T) {
  let forja = 0;
  GOLPES.forEach((g) => { forja += 0.25 * saida((T - g) / 0.5); });
  return {
    calor: T < 26 ? mix(0.38, 1, suave(0, 7, T)) : mix(1, 0, suave(27, 33.5, T)),
    forja,
    camadas: suave(12, 23, T),
    polimento: suave(36.5, 41, T),
    hamon: suave(33, 41, T),
    fioLuz: T > 43.5 && T < 48.5 ? suave(43.8, 48.2, T) : 0,
    cabo: suave(48.6, 54, T),
  };
}

// ---------- palco ----------
export function criarPalco(el, { calmo }) {
  const pequeno = matchMedia("(max-width: 760px)").matches;
  let renderer;
  try {
    renderer = new WebGLRenderer({ antialias: !pequeno || devicePixelRatio < 2, alpha: true, powerPreference: "high-performance" });
  } catch (e) { return null; }
  if (!renderer.getContext()) return null;
  renderer.setPixelRatio(Math.min(devicePixelRatio, pequeno ? 1.5 : 2));
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.outputColorSpace = SRGBColorSpace;
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  el.appendChild(canvas);

  const cena = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  cena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  cena.environmentRotation = new Euler();
  const camera = new PerspectiveCamera(30, 1, 0.05, 80);

  const mundo = new Group(); cena.add(mundo);
  const U = {
    uForja: { value: 0 }, uCalor: { value: 0 }, uCamadas: { value: 0 }, uHamon: { value: 0 },
    uPolimento: { value: 0 }, uFioLuz: { value: 0 }, uRelogio: { value: 0 },
  };
  const lamina = new Mesh(geometriaLamina(pequeno ? 110 : 160, pequeno ? 22 : 30), materialAco(U));
  mundo.add(lamina);
  const C = montarCabo(); mundo.add(C.cabo);
  const faiscas = montarFaiscas(pequeno ? 320 : 640); mundo.add(faiscas);
  const brilho = new Sprite(new SpriteMaterial({ map: texturaBrilho(), blending: AdditiveBlending, depthWrite: false, transparent: true }));
  brilho.position.set(0, -0.5, -0.4); mundo.add(brilho);

  const chave = new DirectionalLight(0xfff1e0, 1.6); chave.position.set(-4, 5, 4); cena.add(chave);
  const recorte = new DirectionalLight(0x9fb6ff, 1.2); recorte.position.set(5, 1, -5); cena.add(recorte);
  const brasa = new PointLight(0xff6a2a, 0, 8, 1.6); brasa.position.set(0.3, 0.6, 1.4); mundo.add(brasa);

  const rolo = new Vector3(), alvo = new Vector3();
  let rotRetrato = 0, distRetrato = 1;
  function medir() {
    const w = el.clientWidth || innerWidth, h = el.clientHeight || innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const asp = w / h;
    rotRetrato = asp < 1 ? -mix(0.45, 1.0, suave(1, 0.5, asp)) : 0;
    distRetrato = asp < 1 ? Math.max(1, 0.95 / asp) : 1;
    if (asp < 1) camera.setViewOffset(w, h, 0, h * 0.06, w, h); else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    faiscas.material.uniforms.uEscala.value = renderer.getPixelRatio() * (h / 900);
  }
  medir();

  function quadro(T, relogio) {
    const e = estado(T);
    const respira = calmo ? 0 : 0.04 * Math.sin(relogio * 2.3) * e.calor;
    U.uForja.value = e.forja; U.uCalor.value = clamp(e.calor + respira); U.uCamadas.value = e.camadas;
    U.uHamon.value = e.hamon; U.uPolimento.value = e.polimento; U.uFioLuz.value = e.fioLuz; U.uRelogio.value = relogio;

    // cabo montado peça por peça
    C.cabo.visible = e.cabo > 0.001 || T > 45;
    C.espiga.scale.x = 1; C.espiga.visible = e.forja > 0.98;
    const pb = saida(e.cabo / 0.3);
    C.bolster.visible = e.cabo > 0;
    C.bolster.position.y = (1 - pb) * 1.6; C.bolster.rotation.z = (1 - pb) * 0.5;
    const pd = saida((e.cabo - 0.15) / 0.4), pe = saida((e.cabo - 0.28) / 0.4);
    C.escD.visible = e.cabo > 0.15; C.escE.visible = e.cabo > 0.28;
    C.escD.position.z = 0.067 + (1 - pd) * 1.8; C.escD.rotation.y = (1 - pd) * -0.7;
    C.escE.position.z = -0.167 - (1 - pe) * 1.8; C.escE.rotation.y = (1 - pe) * 0.7;
    C.rebites.forEach((r, i) => {
      const pr = saida((e.cabo - 0.62 - i * 0.1) / 0.25);
      r.visible = pr > 0; r.position.z = (1 - pr) * 1.4;
    });

    faiscas.material.uniforms.uT.value = T;
    faiscas.visible = T > 11 && T < 24.5;
    brilho.material.opacity = e.calor * 0.9;
    brilho.scale.set(mix(3.2, 6.5, e.forja), mix(1.6, 2.6, e.forja), 1);
    brasa.intensity = e.calor * 2;
    cena.environmentIntensity = mix(0.18, 1.0, e.polimento);
    cena.environmentRotation.y = T * 0.045;
    chave.intensity = mix(0.5, 1.6, e.polimento);

    // câmera com tremor curto a cada golpe
    const q = quadroCamera(T);
    let tremor = 0;
    if (!calmo) GOLPES.forEach((g) => { const d = T - g; if (d > 0 && d < 0.8) tremor += Math.exp(-d * 7) * Math.sin(d * 70) * 0.045; });
    mundo.rotation.z = rotRetrato;
    const c = Math.cos(rotRetrato), s = Math.sin(rotRetrato);
    const gira = (v, out) => out.set(v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]);
    gira(q.p, rolo); gira(q.a, alvo);
    rolo.sub(alvo).multiplyScalar(distRetrato).add(alvo);
    rolo.y += tremor; alvo.y += tremor * 0.6;
    camera.position.copy(rolo);
    camera.lookAt(alvo);
    renderer.render(cena, camera);
  }

  if (location.search.includes("debug")) window.__cam = { camera, mundo, get d() { return distRetrato; }, get r() { return rotRetrato; } };
  return { quadro, medir, renderer };
}
