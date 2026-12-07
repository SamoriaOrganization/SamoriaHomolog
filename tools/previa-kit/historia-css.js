// Ajuda das prévias: história em estados de CSS (data-passo), com um fio contínuo --p (0 a 1) durante a rolagem.
import { gsap } from "gsap";
export function historiaCss(vis, n) {
  vis.classList.remove("gsap");
  const tl = gsap.timeline();
  tl.fromTo(vis, { "--p": 0 }, { "--p": 1, ease: "none", duration: n - 1 });
  for (let k = 1; k < n; k++) tl.addLabel("p" + k, k - 0.55);
  return tl;
}
