// Dr. Phellipe Willian · segmento lombar em 3D (L4–L5): duas vértebras, o disco com o núcleo e as raízes nervosas.
// O botão "Com hérnia" empurra parte do núcleo para trás e o nervo do lado acende em vermelho.
import {
  Group, Mesh, Vector2, Vector3, LatheGeometry, SphereGeometry, CylinderGeometry, CapsuleGeometry, TubeGeometry,
  CatmullRomCurve3, MeshPhysicalMaterial, Color, MathUtils,
} from "three";
import { palco3d } from "../../tools/previa-kit/tres.js";

const el = document.querySelector("[data-coluna3d]");
if (el) palco3d(el, {
  camZ: 14, camY: 1.4, alvoY: 0, fov: 30, autoGiro: 0.28, exposicao: 1,
  montar(cena) {
    const grupo = new Group();
    grupo.rotation.set(0.12, 2.2, 0); // começa mostrando a lateral de trás, onde a hérnia aparece
    cena.add(grupo);

    const osso = new MeshPhysicalMaterial({ color: 0xefe3cc, roughness: 0.62, clearcoat: 0.2, sheen: 0.3, sheenColor: 0xfff4e0 });
    const anelMat = new MeshPhysicalMaterial({ color: 0x8fa0d6, roughness: 0.35, transparent: true, opacity: 0.55, clearcoat: 0.6, depthWrite: false });
    const nucleoMat = new MeshPhysicalMaterial({ color: 0xdfe6ff, roughness: 0.2, clearcoat: 1, emissive: 0x2a3a80, emissiveIntensity: 0.25 });
    const herniaMat = new MeshPhysicalMaterial({ color: 0xff5a4e, roughness: 0.25, clearcoat: 1, emissive: 0x8a1810, emissiveIntensity: 0.5 });
    const nervoMat = new MeshPhysicalMaterial({ color: 0xf2d27a, roughness: 0.4, emissive: 0x000000 });
    const nervoMat2 = new MeshPhysicalMaterial({ color: 0xf2d27a, roughness: 0.4 });

    // corpo vertebral: cilindro com "cintura" (côncavo no meio, bordas levantadas)
    const perfil = [[0, -0.55], [1.05, -0.55], [1.12, -0.48], [1.0, -0.2], [0.96, 0], [1.0, 0.2], [1.12, 0.48], [1.05, 0.55], [0, 0.55]].map(([x, y]) => new Vector2(x, y));
    function vertebra(y) {
      const v = new Group();
      const corpo = new Mesh(new LatheGeometry(perfil, 64), osso);
      corpo.scale.set(1.15, 1, 0.9);
      v.add(corpo);
      // pedículos (para trás), lâmina e processos
      [-0.55, 0.55].forEach((x) => {
        const ped = new Mesh(new CylinderGeometry(0.2, 0.24, 1.0, 20), osso);
        ped.rotation.x = Math.PI / 2; ped.position.set(x, 0.05, -1.15); v.add(ped);
        const transv = new Mesh(new CylinderGeometry(0.13, 0.18, 1.3, 16), osso);
        transv.rotation.z = Math.PI / 2 + (x > 0 ? -0.25 : 0.25); transv.position.set(x * 2.25, 0.1, -1.55); v.add(transv);
        const faceta = new Mesh(new SphereGeometry(0.15, 20, 16), osso);
        faceta.position.set(x * 0.95, 0.42, -1.75); v.add(faceta);
      });
      const lamina = new Mesh(new CapsuleGeometry(0.2, 1.05, 8, 20), osso);
      lamina.rotation.z = Math.PI / 2; lamina.position.set(0, 0.05, -1.8); v.add(lamina);
      const espinhoso = new Mesh(new CapsuleGeometry(0.17, 1.15, 8, 20), osso);
      espinhoso.scale.set(1, 1, 1.7); espinhoso.rotation.x = Math.PI / 2 + 0.35; espinhoso.position.set(0, -0.2, -2.55); v.add(espinhoso);
      v.position.y = y;
      return v;
    }
    grupo.add(vertebra(1.0), vertebra(-1.0));

    // disco: anel fibroso translúcido + núcleo gelatinoso
    const disco = new Mesh(new CylinderGeometry(1.08, 1.08, 0.38, 64, 1), anelMat);
    disco.scale.set(1.15, 1, 0.9);
    grupo.add(disco);
    const nucleo = new Mesh(new SphereGeometry(0.5, 40, 24), nucleoMat);
    nucleo.scale.set(1.1, 0.32, 0.9); nucleo.position.z = -0.1;
    grupo.add(nucleo);
    // hérnia: parte do núcleo que escapa para trás e para o lado direito
    const hernia = new Mesh(new SphereGeometry(0.36, 32, 20), herniaMat);
    hernia.position.set(0.42, 0, -0.92);
    hernia.scale.setScalar(0.001);
    grupo.add(hernia);

    // raízes nervosas saindo pelos forames, descendo para a perna
    function raiz(lado, mat) {
      const c = new CatmullRomCurve3([
        new Vector3(lado * 0.25, 0.4, -1.35), new Vector3(lado * 0.75, 0.05, -1.25), new Vector3(lado * 1.35, -0.6, -1.0),
        new Vector3(lado * 1.7, -1.6, -0.7), new Vector3(lado * 1.85, -2.8, -0.5),
      ]);
      return new Mesh(new TubeGeometry(c, 64, 0.11, 12), mat);
    }
    const nervo = raiz(1, nervoMat);
    grupo.add(nervo, raiz(-1, nervoMat2));
    // medula/cauda equina no canal
    const canal = new Mesh(new CylinderGeometry(0.28, 0.28, 3.6, 24), nervoMat2);
    canal.position.set(0, 0, -1.35);
    grupo.add(canal);

    grupo.position.y = 0.1;
    grupo.scale.setScalar(0.95);

    const alvo = { h: 0 }, atual = { h: 0 };
    const vermelho = new Color(0xff3b30), amarelo = new Color(0xf2d27a), brilho = new Color(0x7a0a05), nada = new Color(0x000000);
    el.addEventListener("hernia", (e) => { alvo.h = e.detail ? 1 : 0; el.__3d && el.__3d.pedir(); });

    return {
      grupo,
      tick(t, dt, api) {
        const k = api.calmo ? 1 : 1 - Math.pow(0.002, dt);
        atual.h += (alvo.h - atual.h) * k;
        const h = atual.h;
        hernia.scale.setScalar(Math.max(0.001, h));
        hernia.position.z = MathUtils.lerp(-0.6, -0.95, h);
        nucleo.position.z = MathUtils.lerp(-0.1, -0.25, h);
        nervoMat.color.copy(amarelo).lerp(vermelho, h);
        nervoMat.emissive.copy(nada).lerp(brilho, h * (0.7 + (api.parado ? 0 : 0.3 * Math.sin(t * 4))));
        return Math.abs(alvo.h - atual.h) > 0.001 || !api.parado;
      },
    };
  },
});
