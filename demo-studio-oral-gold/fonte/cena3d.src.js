// Studio Oral Gold · molar em 3D: esmalte perolado com cúspides reais, duas raízes e um anel de ouro (a marca)
import { Group, Mesh, SphereGeometry, LatheGeometry, TorusGeometry, Vector2, MeshPhysicalMaterial, Vector3 } from "three";
import { palco3d } from "../../tools/previa-kit/tres.js";

const el = document.querySelector("[data-dente3d]");
if (el) palco3d(el, {
  camZ: 9, camY: 0.6, alvoY: 0.2, fov: 28, autoGiro: 0.3, exposicao: 1.05,
  montar(cena) {
    const grupo = new Group();
    grupo.rotation.set(0.28, -0.5, 0);
    cena.add(grupo);

    const esmalte = new MeshPhysicalMaterial({ color: 0xf8f4ec, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.08, sheen: 0.6, sheenColor: 0xfff3dd, iridescence: 0.12 });
    const cemento = new MeshPhysicalMaterial({ color: 0xeadcc0, roughness: 0.55, clearcoat: 0.3 });
    const ouro = new MeshPhysicalMaterial({ color: 0xd9ae4f, metalness: 1, roughness: 0.22, clearcoat: 0.6 });

    // coroa: esfera achatada com quatro cúspides e o sulco central em cruz
    const g = new SphereGeometry(1, 96, 72);
    const p = g.attributes.position, v = new Vector3();
    const cuspides = [[0.48, 0.42], [-0.48, 0.42], [0.5, -0.4], [-0.46, -0.44]];
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      let { x, y, z } = v;
      x *= 1.22; z *= 1.08; y *= 0.82;
      if (y > 0) {
        let alto = 0;
        for (const [cx, cz] of cuspides) alto += 0.32 * Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / 0.09);
        const sulco = 0.16 * (Math.exp(-(x * x) / 0.012) + Math.exp(-(z * z) / 0.016)) * Math.min(1, y * 2.2);
        y += alto * Math.min(1, y * 1.8) - sulco;
        y = y * 0.78 + 0.1;
      } else {
        // estreita em direção ao colo do dente
        const k = 1 + y * 0.28;
        x *= k; z *= k; y *= 0.9;
      }
      p.setXYZ(i, x, y + 0.75, z);
    }
    g.computeVertexNormals();
    grupo.add(new Mesh(g, esmalte));

    // raízes: mesial e distal, levemente curvadas para trás
    const raizPerfil = [[0, -2.25], [0.08, -2.2], [0.2, -1.9], [0.3, -1.4], [0.38, -0.8], [0.46, -0.3], [0.5, 0.05], [0, 0.05]].map(([a, b]) => new Vector2(a, b));
    [[-0.5, 0.14], [0.5, -0.14]].forEach(([dx, curva]) => {
      const r = new Mesh(new LatheGeometry(raizPerfil, 48), cemento);
      r.position.set(dx, 0.35, 0);
      r.rotation.z = curva;
      grupo.add(r);
    });
    // colo
    const colo = new Mesh(new SphereGeometry(1, 48, 24), cemento);
    colo.scale.set(1.05, 0.32, 0.92); colo.position.y = 0.32;
    grupo.add(colo);

    // anel de ouro em órbita lenta
    const anel = new Mesh(new TorusGeometry(2.05, 0.035, 24, 160), ouro);
    anel.rotation.set(1.25, 0.2, 0);
    cena.add(anel);
    grupo.position.y = -0.1;

    return {
      grupo,
      tick(t, dt, api) {
        if (api.parado) return false;
        anel.rotation.z = t * 0.25;
        grupo.position.y = -0.1 + Math.sin(t * 1.1) * 0.06;
        return true;
      },
    };
  },
});
