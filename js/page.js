/* global gsap, ScrollTrigger, Lenis */
import { buildScene, prepare, splitType } from "./build.js";

const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const motion = !!window.gsap && !reduced;
if (window.gsap) gsap.config({ nullTargetWarn: false }); // short sections legitimately have no guides/crosses

/** Smooth scrolling (Lenis) kept in step with ScrollTrigger; off for reduced motion. In-page links glide. */
function smooth() {
  if (window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
  if (!motion || !window.Lenis) return;
  const lenis = new Lenis({ lerp: 0.09 });
  window.__lenis = lenis;
  if (window.ScrollTrigger) lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]'), id = a?.getAttribute("href");
    if (!a || !id || id === "#") return;
    const t = document.querySelector(id); if (!t) return;
    e.preventDefault(); lenis.scrollTo(t, { offset: id === "#top" ? 0 : -20, duration: 1.4 });
  });
}

/** A slim pill nav that appears once the hero has scrolled away. */
function pillNav() {
  const nav = document.querySelector(".pill-nav"), links = nav.querySelectorAll("a");
  const f = () => {
    const on = scrollY > innerHeight * 0.85;
    nav.classList.toggle("on", on); nav.setAttribute("aria-hidden", String(!on));
    links.forEach((a) => { a.tabIndex = on ? 0 : -1; });
  };
  f(); addEventListener("scroll", f, { passive: true });
}

/** Your own selection, Figma-style: hover anything built ([data-label]) and a white box hugs it. Mouse only. */
function selection() {
  if (!matchMedia("(pointer: fine)").matches || !window.gsap) return;
  const b = document.querySelector(".you");
  let target = null;
  const place = (instant = false) => {
    if (!target) return;
    const r = target.getBoundingClientRect();
    const to = { x: r.left - 5, y: r.top - 5, width: r.width + 10, height: r.height + 10 };
    if (instant) gsap.set(b, to); else gsap.to(b, { ...to, duration: 0.3, ease: "power3.out", overwrite: true });
    b.dataset.label = `${target.dataset.label} · ${Math.round(r.width)}×${Math.round(r.height)}`;
  };
  document.addEventListener("pointerover", (e) => {
    const t = e.target.closest("[data-label]");
    const ready = !document.querySelector(".hero:not(.is-done)") || !t?.closest(".hero");
    if (!t || !ready || t.closest(".bp")) { target = null; b.classList.remove("on"); return; }
    const first = !b.classList.contains("on");
    target = t; place(first); b.classList.add("on");
  });
  document.documentElement.addEventListener("pointerleave", () => { target = null; b.classList.remove("on"); });
  addEventListener("scroll", () => place(true), { passive: true });
}

/** Every section below the hero builds itself, once, the first time it scrolls into view. */
function sectionBuilds() {
  const secs = [...document.querySelectorAll("main > section[data-scene]:not(.hero)")];
  secs.forEach((s) => splitType(s));
  if (!motion) { secs.forEach((s) => s.classList.add("built")); return; }
  const status = document.querySelector(".sec-status");
  secs.forEach((s) => prepare(s));
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    const sec = e.target;
    buildScene(sec, { count: 10, status, label: sec.dataset.scene, every: 0.04, fillEvery: 0.08, onDone: () => sec.classList.add("built") });
  }), { rootMargin: "0px 0px -15% 0px" });
  secs.forEach((s) => io.observe(s));
}

/** Work filters: show the cards of one kind. */
function workFilters() {
  const tabs = document.querySelectorAll(".filters [data-filter]"), cards = document.querySelectorAll(".wk-card");
  tabs.forEach((t) => t.addEventListener("click", () => {
    const f = t.dataset.filter;
    tabs.forEach((x) => x.setAttribute("aria-selected", String(x === t)));
    cards.forEach((c) => { c.hidden = f !== "All" && c.dataset.kind !== f; });
    window.ScrollTrigger?.refresh();
  }));
}

/** The "Visit ↗" chip follows the pointer over a work cover. */
function workChip() {
  document.querySelectorAll(".wk-media").forEach((m) => {
    const chip = m.querySelector(".wk-chip");
    m.addEventListener("pointermove", (e) => {
      const r = m.getBoundingClientRect();
      chip.style.transform = `translate(${e.clientX - r.left}px, ${e.clientY - r.top}px)`;
    });
  });
}

/** Process: the section pins and its cards slide sideways as you scroll (desktop only). */
function processPin() {
  if (!motion || !window.ScrollTrigger) return;
  const sec = document.querySelector(".process"), track = sec.querySelector(".pr-track"), bar = sec.querySelector(".pr-bar b");
  const distance = () => Math.max(0, track.scrollWidth - innerWidth + 2 * parseFloat(getComputedStyle(sec).paddingLeft));
  gsap.matchMedia().add("(min-width: 761px)", () => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: sec, start: "top top", end: () => "+=" + distance(), pin: true, scrub: 1, invalidateOnRefresh: true } });
    tl.to(track, { x: () => -distance(), ease: "none" }, 0).fromTo(bar, { scaleX: 0 }, { scaleX: 1, ease: "none" }, 0);
  });
  const loaded = new Promise((r) => (document.readyState === "complete" ? r() : addEventListener("load", r, { once: true })));
  Promise.all([document.fonts.ready, loaded]).then(() => {
    ScrollTrigger.refresh();
    const target = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target) target.scrollIntoView();   // ScrollTrigger's own refresh can cancel the browser's #hash jump
  });
}

/** Principles: one at a time, the words rising in. */
const PRINCIPLES = [
  ["Clean architecture under the hood, calm precision on the surface, built to hold up in production.", "Architecture"],
  ["Every payment is retried, every webhook is idempotent, every AI answer points at a real row.", "Reliability"],
  ["Pick the database for the question you'll ask it, not the one you already know.", "Data"],
];
function principles() {
  const sec = document.querySelector(".quotes"), text = sec.querySelector(".q-text"), who = sec.querySelector(".q-who span"), count = sec.querySelector(".q-count");
  const [prev, next] = sec.querySelectorAll(".q-nav button");
  let i = 0;
  const show = (k) => {
    i = (k + PRINCIPLES.length) % PRINCIPLES.length;
    const [q, topic] = PRINCIPLES[i], n = String(i + 1).padStart(2, "0");
    count.textContent = `${n} / ${String(PRINCIPLES.length).padStart(2, "0")}`;
    who.textContent = `Principle ${n} · ${topic}`;
    text.textContent = "";
    `“${q}”`.split(" ").forEach((w, j) => {
      if (j) text.append(" ");
      const s = document.createElement("span"); s.className = "qw"; s.textContent = w; text.append(s);
    });
    if (motion) gsap.from(text.querySelectorAll(".qw"), { opacity: 0, y: 14, stagger: 0.025, duration: 0.5, ease: "power3.out" });
  };
  prev.addEventListener("click", () => show(i - 1));
  next.addEventListener("click", () => show(i + 1));
}

/** Contact details and profile links come from config.js. */
function contact() {
  if (typeof CONFIG === "undefined") return;
  const mail = document.getElementById("contact-email");
  if (CONFIG.CONTACT?.EMAIL) { mail.href = `mailto:${CONFIG.CONTACT.EMAIL}`; mail.textContent = CONFIG.CONTACT.EMAIL; }
  if (CONFIG.SOCIAL?.LINKEDIN) document.getElementById("social-linkedin").href = CONFIG.SOCIAL.LINKEDIN;
  if (CONFIG.SOCIAL?.GITHUB) document.getElementById("social-github").href = CONFIG.SOCIAL.GITHUB;
}

/** Local time in Surat. */
function clock() {
  const el = document.getElementById("ct-clock");
  const tick = () => { el.textContent = new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" }); };
  tick(); setInterval(tick, 30000);
}

function copyEmail() {
  const btn = document.getElementById("copy-email"), mail = document.getElementById("contact-email");
  btn.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(mail.textContent.trim()); btn.textContent = "Copied"; }
    catch { btn.textContent = "Select it"; }
    setTimeout(() => { btn.textContent = "Copy"; }, 2000);
  });
}

/** The contact form: validate on blur and submit, send through EmailJS. */
function contactForm() {
  const form = document.getElementById("form"), msg = document.getElementById("msg"), btn = form.querySelector("button[type=submit]"), label = btn.querySelector("span");
  const fields = form.querySelectorAll("input, textarea");
  const validate = (f) => {
    const v = f.value.trim();
    const err = f.required && !v ? "This field is required." : f.type === "email" && v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "Enter a valid email address." : "";
    f.classList.toggle("error", !!err);
    let m = f.nextElementSibling;
    if (err) {
      if (!m?.classList.contains("error-message")) { m = document.createElement("span"); m.className = "error-message"; f.after(m); }
      m.textContent = err;
    } else if (m?.classList.contains("error-message")) m.remove();
    return !err;
  };
  fields.forEach((f) => {
    f.addEventListener("blur", () => validate(f));
    f.addEventListener("input", () => { if (f.classList.contains("error")) validate(f); });
  });
  if (window.emailjs && typeof CONFIG !== "undefined") emailjs.init(CONFIG.EMAILJS.PUBLIC_KEY);
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (![...fields].map(validate).every(Boolean)) { msg.textContent = "Please complete the highlighted fields."; return; }
    if (!window.emailjs) { msg.textContent = "Delivery failed. Please copy my email directly."; return; }
    label.textContent = "Sending..."; btn.disabled = true;
    emailjs.sendForm(CONFIG.EMAILJS.SERVICE_ID, CONFIG.EMAILJS.TEMPLATE_ID, form).then(
      () => { msg.textContent = "Message sent. Thank you for reaching out."; form.reset(); setTimeout(() => { msg.textContent = ""; }, 5000); },
      (err) => { msg.textContent = "Delivery failed. Please copy my email directly."; console.warn("EmailJS:", err); },
    ).finally(() => { label.textContent = "Send message"; btn.disabled = false; });
  });
}

smooth();
pillNav();
selection();
sectionBuilds();
workFilters();
workChip();
processPin();
principles();
contact();
clock();
copyEmail();
contactForm();
