/* global gsap */
/**
 * The build engine: a squad of agent cursors builds a part of the page, the way a team builds in a shared file.
 *   1. (hero only) the agents gather in a cluster while the page is scanned
 *   2. blueprint guides and crosshairs draw; each element gets a dashed skeleton labelled with its size
 *   3. the agents fill the skeletons one by one
 *   4. the scaffolding falls away and the agents leave
 * An element joins the build with data-b, which says how it is built:
 *   type   letters typed one by one (split into .ch spans by splitType)
 *   fade   appears, rising a little           scan    an image scanned in from the top
 *   stroke an outlined word drawn left→right  count   a number counting up (data-n, data-suffix, data-pad)
 *   line   a rule drawn from the left
 * data-label names it on its skeleton, data-o orders it (otherwise page order). Every element is measured
 * where it ends up, so the same build works at any size.
 */
const rnd = (i, k = 1) => (((Math.sin(i * 91.7 + k * 13.1) * 43758.5453) % 1) + 1) % 1;

/** the elements a scene builds: its own displayed [data-b] (not a nested scene's), in build order */
export function partsOf(root) {
  return [...root.querySelectorAll("[data-b]")]
    .filter((p) => p.closest("[data-scene]") === root && p.getClientRects().length)
    .map((p, i) => ({ p, o: p.dataset.o ? +p.dataset.o : 1000 + i }))
    .sort((a, b) => a.o - b.o)
    .map((x) => x.p);
}

/** split each type part's text into .ch spans so an agent can type it (replaces the template's <T>) */
export function splitType(root) {
  partsOf(root).filter((p) => p.dataset.b === "type" && !p.querySelector(".ch")).forEach((p) => {
    const text = p.textContent.replace(/\s+/g, " ").trim();
    p.textContent = "";
    for (const ch of text) {
      if (ch === " ") { p.append(" "); continue; }
      const s = document.createElement("span"); s.className = "ch"; s.textContent = ch; p.append(s);
    }
  });
}

/** hide everything a scene will build (no layout changes, so it can still be measured) */
export function prepare(root) {
  partsOf(root).forEach((p) => {
    const k = p.dataset.b;
    if (k === "type") gsap.set(p.querySelectorAll(".ch"), { opacity: 0 });
    else if (k === "scan") gsap.set(p, { clipPath: "inset(0 0 100% 0)" });
    else if (k === "stroke") gsap.set(p, { clipPath: "inset(0 100% 0 0)" });
    else if (k === "line") gsap.set(p, { scaleX: 0, transformOrigin: "0 50%" });
    else gsap.set(p, { opacity: 0 });
  });
}

export const AGENT = (i) =>
  `<span class="ripple"></span><svg viewBox="0 0 24 24" width="16" height="16"><path d="M4 2.5l15 8.2-6.6 1.6-3.1 6.9z"/></svg>${i % 2 === 0 ? `<span class="tag">agent·${String(i + 1).padStart(2, "0")}</span>` : ""}`;

/**
 * opts: agents (elements to use) or count; cluster (gather first, the hero); status, label, layers (the status pill);
 * every, fillEvery (pace in seconds); onDone.
 */
export function buildScene(root, o = {}) {
  const R = root.getBoundingClientRect(), W = R.width, H = R.height;
  const box = (e) => { const r = e.getBoundingClientRect(); return { x: r.left - R.left, y: r.top - R.top, w: r.width, h: r.height }; };
  const parts = partsOf(root), boxes = parts.map(box);
  const chars = new Map(parts.map((p) => [p, [...p.querySelectorAll(".ch")].map((c) => ({ c, b: box(c) }))]));

  // the scaffolding layer, with its own agents unless given some (removed again when the build ends)
  const layer = document.createElement("div"); layer.className = "bp bp-made"; root.appendChild(layer);
  const make = (cls, html = "") => { const d = document.createElement("div"); d.className = cls; d.innerHTML = html; layer.appendChild(d); return d; };
  const agents = o.agents ?? Array.from({ length: o.count ?? 10 }, (_, i) => make(`agent${i % 3 === 2 ? " inv" : ""}`, AGENT(i)));
  const N = agents.length;

  const uniq = (a) => a.map(Math.round).sort((x, y) => x - y).filter((v, i, s) => !i || v - s[i - 1] > 24);
  const ys = uniq(boxes.flatMap((b) => [b.y, b.y + b.h])).filter((y) => y > 8 && y < H - 8).slice(0, 10);
  const xs = uniq(boxes.flatMap((b) => [b.x, b.x + b.w])).filter((x) => x > 8 && x < W - 8).slice(0, 9);
  const hLines = ys.map((y) => { const l = make("guide h"); gsap.set(l, { y, width: W, scaleX: 0, transformOrigin: "0 50%" }); return l; });
  const vLines = xs.map((x) => { const l = make("guide v"); gsap.set(l, { x, height: H, scaleY: 0, transformOrigin: "50% 0" }); return l; });
  const crosses = xs.flatMap((x, i) => ys.filter((_, j) => (i + j) % 3 === 0).map((y) => ({ x, y }))).slice(0, 14)
    .map(({ x, y }) => { const c = make("cross", "+"); gsap.set(c, { x, y, opacity: 0, scale: 0.4 }); return c; });
  const skel = parts.map((p, i) => {
    const b = boxes[i], s = make("sk", `<span>${p.dataset.label || p.dataset.b} · ${Math.round(b.w)}×${Math.round(b.h)}</span>`);
    gsap.set(s, { x: b.x, y: b.y, width: b.w, height: b.h, opacity: 0 });
    return s;
  });
  const scan = make("scanline"); gsap.set(scan, { opacity: 0 });

  // the agents wait just off the edges of their part of the page
  const edge = (i) => { const a = rnd(i) * Math.PI * 2; return { x: W / 2 + Math.cos(a) * W * 0.75, y: Math.min(H, innerHeight) / 2 + Math.sin(a) * Math.min(H, innerHeight) * 0.85 }; };
  agents.forEach((a, i) => gsap.set(a, { ...edge(i), opacity: 1 }));

  const tl = gsap.timeline({ onComplete: () => { layer.remove(); o.onDone?.(); } });
  const move = (i, p, t, d = 0.55, ease = "power3.inOut") => {
    tl.to(agents[i], { x: p.x, duration: d, ease: "power2.inOut" }, t);
    tl.to(agents[i], { y: p.y, duration: d, ease }, t);
  };
  const click = (i, t) => { const r = agents[i].querySelector(".ripple"); if (r) tl.fromTo(r, { scale: 0.2, opacity: 0.6 }, { scale: 1, opacity: 0, duration: 0.5, ease: "power2.out" }, t); };

  const st = o.status, stText = st?.querySelector(".st-text"), stBar = st?.querySelector(".st-bar b");
  const layers = o.layers ?? parts.length * 7;
  const say = (s) => { if (stText) stText.textContent = s; };

  // 1 · gather (hero only)
  let T2 = 0.15;
  if (st) { tl.call(() => { st.classList.remove("ok"); say(o.cluster ? "Scanning page…" : `Building ${o.label ?? ""} · 0/${layers} layers`); }, undefined, 0); tl.fromTo(st, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 0); }
  if (o.cluster) {
    agents.forEach((_, i) => move(i, { x: W / 2 + (rnd(i, 2) - 0.5) * 150, y: H * 0.46 + (rnd(i, 3) - 0.5) * 110 }, rnd(i, 4) * 0.25, 0.75, "power3.out"));
    T2 = 0.95;
  }
  const every = o.every ?? 0.05, fillEvery = o.fillEvery ?? 0.1;
  const T3 = T2 + 0.6 + Math.min(parts.length, 14) * every;

  // 2 · blueprint
  const counter = { v: 0 };
  if (st) tl.to(counter, { v: layers, duration: T3 - T2 + parts.length * fillEvery + 0.5, ease: "power1.inOut", onUpdate: () => { say(`${o.cluster ? `${N} agents` : `Building ${o.label ?? ""}`} · ${Math.round(counter.v)}/${layers} layers`); if (stBar) stBar.style.transform = `scaleX(${counter.v / layers})`; } }, T2);
  tl.to(hLines, { scaleX: 1, duration: 0.7, stagger: 0.04, ease: "power3.inOut" }, T2);
  tl.to(vLines, { scaleY: 1, duration: 0.7, stagger: 0.04, ease: "power3.inOut" }, T2 + 0.08);
  tl.to(crosses, { opacity: 1, scale: 1, duration: 0.3, stagger: 0.025, ease: "back.out(3)" }, T2 + 0.4);
  parts.forEach((_, i) => {
    const a = i % N, b = boxes[i], t = T2 + i * every;
    move(a, { x: b.x, y: b.y }, t, 0.45);
    tl.fromTo(skel[i], { opacity: 0, clipPath: "inset(0 100% 100% 0)" }, { opacity: 1, clipPath: "inset(0 0% 0% 0)", duration: 0.38, ease: "power2.inOut" }, t + 0.45);
    move(a, { x: b.x + b.w, y: b.y + b.h }, t + 0.45, 0.38, "power2.inOut");
  });
  for (let i = parts.length; i < N && crosses.length; i++) { const c = crosses[i % crosses.length]; move(i, { x: +gsap.getProperty(c, "x") + 6, y: +gsap.getProperty(c, "y") + 6 }, T2 + 0.2 + (i - parts.length) * 0.04, 0.6); }

  // 3 · fill, one by one
  parts.forEach((p, i) => {
    const a = (i + Math.ceil(N / 2)) % N, b = boxes[i], t = T3 + i * fillEvery, k = p.dataset.b;
    if (k === "type") {
      const cs = chars.get(p); if (!cs.length) return;
      const step = Math.min(0.045, 0.55 / cs.length);
      move(a, { x: cs[0].b.x, y: cs[0].b.y + cs[0].b.h * 0.8 }, Math.max(0, t - 0.4), 0.4);
      cs.forEach(({ c, b: cb }, j) => { tl.set(c, { opacity: 1 }, t + j * step); tl.set(agents[a], { x: cb.x + cb.w + 2, y: cb.y + cb.h * 0.8 }, t + j * step); });
      tl.to(skel[i], { opacity: 0, duration: 0.3 }, t + cs.length * step);
    } else if (k === "scan") {
      move(a, { x: b.x + b.w / 2, y: b.y }, Math.max(0, t - 0.4), 0.4);
      tl.set(scan, { x: b.x - b.w * 0.04, y: b.y, width: b.w * 1.08, opacity: 1 }, t);
      tl.to(p, { clipPath: "inset(0 0 0% 0)", duration: 1, ease: "power2.inOut" }, t);
      tl.to(scan, { y: b.y + b.h, duration: 1, ease: "power2.inOut" }, t);
      move(a, { x: b.x + b.w / 2, y: b.y + b.h * 0.92 }, t, 1, "power2.inOut");
      tl.to(scan, { opacity: 0, duration: 0.25 }, t + 1);
      tl.to(skel[i], { opacity: 0, duration: 0.4 }, t + 0.7);
    } else if (k === "stroke") {
      move(a, { x: b.x, y: b.y + b.h / 2 }, Math.max(0, t - 0.4), 0.4);
      tl.to(p, { clipPath: "inset(0 0% 0 0)", duration: 1.1, ease: "power2.inOut" }, t);
      move(a, { x: b.x + b.w, y: b.y + b.h / 2 }, t, 1.1, "power2.inOut");
      tl.to(skel[i], { opacity: 0, duration: 0.4 }, t + 0.8);
    } else if (k === "count") {
      const n = p.matches("[data-n]") ? p : p.querySelector("[data-n]"), to = +(n.dataset.n || 0), c = { v: 0 };
      move(a, { x: b.x + b.w, y: b.y + b.h * 0.4 }, Math.max(0, t - 0.4), 0.4);
      click(a, t);
      tl.to(p, { opacity: 1, duration: 0.3 }, t);
      tl.to(c, { v: to, duration: 0.9, ease: "power2.out", onUpdate: () => { const v = Math.round(c.v); n.textContent = (n.dataset.pad ? String(v).padStart(+n.dataset.pad || 2, "0") : String(v)) + (n.dataset.suffix || ""); } }, t);
      tl.to(skel[i], { opacity: 0, duration: 0.3 }, t + 0.3);
    } else if (k === "line") {
      move(a, { x: b.x, y: b.y }, Math.max(0, t - 0.4), 0.4);
      tl.to(p, { scaleX: 1, duration: 0.6, ease: "power3.inOut" }, t);
      move(a, { x: b.x + b.w, y: b.y }, t, 0.6, "power2.inOut");
      tl.to(skel[i], { opacity: 0, duration: 0.3 }, t + 0.3);
    } else {
      move(a, { x: b.x + b.w / 2, y: b.y + b.h / 2 }, Math.max(0, t - 0.4), 0.4);
      click(a, t);
      tl.fromTo(p, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5, ease: "power3.out", clearProps: "transform" }, t);
      tl.to(skel[i], { opacity: 0, duration: 0.3 }, t + 0.2);
    }
  });

  // 4 · the scaffolding falls away, the agents leave, the status reports
  const T4 = T3 + parts.length * fillEvery + 0.35;
  tl.to([...hLines, ...vLines], { opacity: 0, duration: 0.5, stagger: 0.015 }, T4);
  tl.to(crosses, { opacity: 0, scale: 0.4, duration: 0.3, stagger: 0.012 }, T4);
  agents.forEach((_, i) => move(i, edge(i + 7), T4 + 0.05 + rnd(i, 5) * 0.25, 0.7, "power2.in"));
  if (st) {
    tl.call(() => { say(o.cluster ? `Built in ${(T4 + 0.3).toFixed(1)}s · ${layers} layers` : `Built ${o.label ?? ""} · ${layers} layers`); if (stBar) stBar.style.transform = "scaleX(1)"; st.classList.add("ok"); }, undefined, T4 + 0.15);
    tl.to(st, { opacity: 0, y: 12, duration: 0.45 }, T4 + 1.3);
  }
  tl.to({}, { duration: 0.1 }, T4 + 1.4);
  return { tl, layer, T4 };
}
