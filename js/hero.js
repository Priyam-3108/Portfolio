/* global gsap */
import { AGENT, buildScene, prepare, splitType } from "./build.js";

/**
 * The hero, laid out like a design tool with the file open: Layers, the artboard with rulers, and an Inspector.
 * When the page opens a crowd of agent cursors builds the artboard live (see build.js). Replay runs it again.
 */
const hero = document.querySelector(".hero");
const board = hero.querySelector(".board");
const replay = hero.querySelector(".replay");
const finish = () => { hero.classList.remove("pre"); hero.classList.add("is-done"); replay.classList.add("on"); };

/** a long name shrinks to fit its column instead of running into the portrait */
function fitName() {
  const name = hero.querySelector(".name"), copy = hero.querySelector(".copy");
  name.style.fontSize = "";
  const widest = Math.max(...[...name.children].map((s) => s.scrollWidth));
  if (widest > copy.clientWidth) name.style.fontSize = `${(parseFloat(getComputedStyle(name).fontSize) * copy.clientWidth) / widest}px`;
}

// agents and ruler marks
hero.querySelector(".agents").innerHTML = Array.from({ length: 24 }, (_, i) => `<div class="agent${i % 3 === 2 ? " inv" : ""}">${AGENT(i)}</div>`).join("");
hero.querySelector(".rx").innerHTML = Array.from({ length: 16 }, (_, i) => `<span style="left:${i * 100}px">${i * 100}</span>`).join("");
hero.querySelector(".ry").innerHTML = Array.from({ length: 10 }, (_, i) => `<span style="top:${i * 100}px">${i * 100}</span>`).join("");

// the Inspector and the Layers frame show the artboard's real size, live
new ResizeObserver(([e]) => {
  const w = Math.round(e.contentRect.width), h = Math.round(e.contentRect.height);
  hero.querySelectorAll("[data-size=w]").forEach((el) => { el.textContent = w; });
  hero.querySelectorAll("[data-size=h]").forEach((el) => { el.textContent = h; });
  fitName();
}).observe(board);

document.fonts.ready.then(fitName);

let ctx = null, layer = null;
function run() {
  ctx = gsap.context(() => {
    prepare(hero);
    hero.classList.remove("pre");
    gsap.fromTo(".bg-grid", { opacity: 0 }, { opacity: 1, duration: 1.2, delay: 0.2 });
    const b = buildScene(hero, {
      agents: [...hero.querySelectorAll(".agent")], cluster: true, status: hero.querySelector(".status"),
      layers: 284, every: 0.05, fillEvery: 0.11, onDone: finish,
    });
    layer = b.layer;
  }, hero);
}

if (!window.gsap) {
  splitType(hero); finish();            // CDN down: show everything, build nothing
} else if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
  splitType(hero); finish();
} else {
  document.fonts.ready.then(() => { splitType(hero); fitName(); run(); });
  replay.addEventListener("click", () => {
    hero.classList.remove("is-done"); replay.classList.remove("on");
    ctx?.revert(); layer?.remove();
    run();
  });
}
