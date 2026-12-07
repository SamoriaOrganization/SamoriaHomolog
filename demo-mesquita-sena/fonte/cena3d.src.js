// Mesquita & Sena · balança em latão. Começa desequilibrada e se nivela conforme a pessoa marca os documentos que já separou.
import { Group, Mesh, Vector2, Vector3, LatheGeometry, CylinderGeometry, CapsuleGeometry, SphereGeometry, TorusGeometry, MeshPhysicalMaterial, MathUtils } from "three";
import { palco3d } from "../../tools/previa-kit/tres.js";

const el = document.querySelector("[data-balanca3d]");
if (el) palco3d(el, {
  camZ: 15.5, camY: 1.2, alvoY: -0.2, fov: 30, autoGiro: 0.18, exposicao: 1.05,
  montar(cena) {
    const grupo = new Group();
    grupo.rotation.set(0.05, -0.35, 0);
    cena.add(grupo);
    const latao = new MeshPhysicalMaterial({ color: 0xc9a062, metalness: 1, roughness: 0.28, clearcoat: 0.5, clearcoatRoughness: 0.2 });
    const escuro = new MeshPhysicalMaterial({ color: 0x181818, roughness: 0.35, clearcoat: 1, metalness: 0.2 });

    // base em degraus + coluna
    const base = new Mesh(new LatheGeometry([[0, 0], [1.5, 0], [1.5, 0.18], [1.1, 0.22], [1.05, 0.42], [0.5, 0.5], [0, 0.5]].map(([x, y]) => new Vector2(x, y)), 64), escuro);
    base.position.y = -2.6;
    const coluna = new Mesh(new CylinderGeometry(0.11, 0.16, 4.2, 32), latao);
    coluna.position.y = -0.05;
    const topo = new Mesh(new SphereGeometry(0.2, 32, 16), latao);
    topo.position.y = 2.25;
    grupo.add(base, coluna, topo);

    // travessão que inclina
    const braco = new Group();
    braco.position.y = 1.9;
    const viga = new Mesh(new CapsuleGeometry(0.07, 4.6, 8, 24), latao);
    viga.rotation.z = Math.PI / 2;
    braco.add(viga);
    const pratos = [];
    [-2.35, 2.35].forEach((x) => {
      const pendulo = new Group();
      pendulo.position.x = x;
      const gancho = new Mesh(new TorusGeometry(0.1, 0.025, 12, 24), latao);
      pendulo.add(gancho);
      // três correntes finas em cone até o prato
      for (let k = 0; k < 3; k++) {
        const a = (k / 3) * Math.PI * 2;
        const ponta = new Vector3(Math.cos(a) * 0.74, -2.1, Math.sin(a) * 0.74);
        const fio = new Mesh(new CylinderGeometry(0.012, 0.012, ponta.length(), 6), latao);
        fio.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), ponta.clone().normalize());
        fio.position.copy(ponta).multiplyScalar(0.5);
        pendulo.add(fio);
      }
      const prato = new Mesh(new LatheGeometry([[0, -0.12], [0.5, -0.1], [0.75, 0.02], [0.8, 0.06], [0, 0.06]].map(([a, b]) => new Vector2(a, b)), 48), latao);
      prato.position.y = -2.1;
      pendulo.add(prato);
      braco.add(pendulo);
      pratos.push(pendulo);
    });
    grupo.add(braco);
    grupo.position.y = -0.1;

    let alvo = 0.32, atual = 0.32;
    el.addEventListener("preparo", (e) => { alvo = (1 - e.detail) * 0.32; el.__3d && el.__3d.pedir(); });
    return {
      grupo,
      tick(t, dt, api) {
        const k = api.calmo ? 1 : 1 - Math.pow(0.02, dt);
        atual += (alvo - atual) * k;
        const balanco = api.parado ? 0 : Math.sin(t * 1.6) * 0.012 * (alvo > 0.01 ? 1 : 0.4);
        braco.rotation.z = atual + balanco;
        pratos.forEach((p) => (p.rotation.z = -braco.rotation.z)); // pratos sempre na vertical
        return Math.abs(alvo - atual) > 0.0005 || !api.parado;
      },
    };
  },
});
