"use strict";
/* ---- what changes: set a game to true once it can be downloaded; add the pages of the studio when they exist ---- */
const ON_GOOGLE_PLAY = { mossy: false, namewake: false, miner: false };
const SOCIAL = {
  YouTube: "https://www.youtube.com/@xNetheron",
  X: "https://x.com/minhson3756",
  Reddit: "https://www.reddit.com/user/Complex-Ad-9726/",
  Instagram: "",
};

const $ = (s, from = document) => from.querySelector(s), $$ = (s, from = document) => [...from.querySelectorAll(s)];
const root = document.documentElement, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, smooth = (t) => t * t * (3 - 2 * t);

for (const link of $$(".store")) if (!ON_GOOGLE_PLAY[link.dataset.game]) {
  const soon = document.createElement("span"); soon.className = "store"; soon.textContent = "Coming soon to Google Play"; link.replaceWith(soon);
}
for (const [name, url] of Object.entries(SOCIAL)) if (url) {
  const a = document.createElement("a"); a.href = url; a.textContent = name; $("#social").append(a); $("#social").hidden = false;
}
$$(".name h1 span").forEach((s, i) => s.style.setProperty("--i", i));

/* ---- the lantern: a weight on a rope. It starts over the name and goes down on the right as the page scrolls ---- */
const lamp = $("#lamp"), night = $("#night");
let lit = true, angle = 0, spin = 0, lastY = scrollY, wind = 0, seen = scrollY, px = innerWidth / 2;

function hang(dt) {
  const w = innerWidth, h = innerHeight, small = w <= 860;
  seen += (scrollY - seen) * (still ? 1 : 1 - Math.exp(-dt * 9));
  const leave = smooth(clamp(seen / (h * .75), 0, 1)), way = clamp(seen / Math.max(1, root.scrollHeight - h), 0, 1);
  const big = clamp(Math.min(w * .11, h * .155), 74, 165), slim = clamp(w * .062, 58, 92);
  const wide = small ? big : mix(big, slim, leave), tall = wide * 718 / 460;
  const lane = clamp(w * .13 - 20, 0, 170), edge = Math.max(0, (w - 1280) / 2);
  const x = small ? w / 2 : mix(w / 2, w - Math.max(lane * .5 + 14, edge * .5 + 40), leave);
  const drop = small ? h * .35 - tall : mix(h * .375 - tall, mix(h * .10, h * .70 - tall * .5, way), leave);
  // swing: pushed by scrolling, pulled back by its weight
  if (!still) {
    wind += ((scrollY - lastY) / Math.max(dt, .008) - wind) * .2; lastY = scrollY;
    spin += (-angle * 22 - spin * 1.5 + clamp(wind * .035, -60, 60)) * dt; angle = clamp(angle + spin * dt, -24, 24);
  }
  const sway = still ? 0 : Math.sin(performance.now() / 1500) * 1.6;
  lamp.style.setProperty("--w", wide + "px"); lamp.style.setProperty("--drop", Math.max(34, drop + 30) + "px");
  const up = small ? -scrollY : 0;   // on a phone it stays in the opening
  lamp.style.transform = `translate(${x - wide / 2}px, ${up}px) rotate(${angle + sway}deg)`;
  lamp.style.visibility = up < -h ? "hidden" : "";
  const a = (angle + sway) * Math.PI / 180, len = drop + tall * .59;
  night.style.setProperty("--lx", x - Math.sin(a) * len + "px"); night.style.setProperty("--ly", up + Math.cos(a) * len + "px");
}
function light(on) { lit = on; lamp.classList.toggle("off", !on); lamp.setAttribute("aria-pressed", on); if (on) root.classList.add("lit"); }
lamp.addEventListener("click", () => { spin += px < innerWidth / 2 ? 90 : -90; light(!lit); });
addEventListener("pointermove", (e) => { px = e.clientX; }, { passive: true });

/* ---- layers that drift apart while scrolling and a little with the mouse ---- */
const layers = $$("[data-drift]").map((el) => ({ el, k: +el.dataset.drift, home: el.closest("header, section") }));
let mx = 0;
function drift() {
  mx += ((px / innerWidth - .5) - mx) * .05;
  for (const { el, k, home } of layers) {
    const box = home.getBoundingClientRect(); if (box.bottom < -100 || box.top > innerHeight + 100) continue;
    const y = home.id === "top" ? -box.top * k : (box.top + box.height / 2 - innerHeight / 2) * k;
    el.style.transform = `translate(${(mx * k * -260).toFixed(1)}px, ${y.toFixed(1)}px)`;
  }
}

/* ---- the moth flies about the hero and looks at the mouse now and then ---- */
const moth = $("#moth");
function fly(t) { moth.style.transform = `translate(${Math.sin(t * .9) * 26 + Math.sin(t * 2.3) * 7}px, ${Math.sin(t * 1.7) * 15}px) rotate(${Math.sin(t * .9 + 1) * 7}deg)`; }

/* ---- small canvases: fireflies, rings on the water, chips of crystal ---- */
function board(id, step) {
  const c = $(id), g = c.getContext("2d"), b = { c, g, w: 0, h: 0, on: false, step };
  const fit = () => { const d = Math.min(devicePixelRatio || 1, 2); b.w = c.clientWidth; b.h = c.clientHeight; c.width = b.w * d; c.height = b.h * d; g.setTransform(d, 0, 0, d, 0, 0); };
  new ResizeObserver(fit).observe(c); new IntersectionObserver((e) => { b.on = e.at(-1).isIntersecting; }).observe(c); return b;
}
const rnd = (a, b) => a + Math.random() * (b - a);
const flies = Array.from({ length: 34 }, () => ({ x: Math.random(), y: rnd(.12, .95), r: rnd(1, 2.6), p: rnd(0, 7), s: rnd(.3, 1) }));
const sparks = board("#sparks", (b, t) => {
  for (const f of flies) {
    const glow = Math.max(0, Math.sin(t * f.s + f.p)); if (!lit || glow < .05) continue;
    const x = f.x * b.w + Math.sin(t * .3 * f.s + f.p) * 40, y = f.y * b.h + Math.cos(t * .4 * f.s + f.p * 2) * 24;
const R = f.r * 7, soft = b.g.createRadialGradient(x, y, 0, x, y, R); soft.addColorStop(0, "#ffca6190"); soft.addColorStop(1, "#ffca6100"); b.g.globalAlpha = glow; b.g.fillStyle = soft; b.g.beginPath(); b.g.arc(x, y, R, 0, 7); b.g.fill();
    b.g.globalAlpha = glow; b.g.fillStyle = "#fff0c0"; b.g.beginPath(); b.g.arc(x, y, f.r, 0, 7); b.g.fill();
  }
});
let drops = [], nextDrop = 0;
const rings = board("#rings", (b, t, dt) => {
  if (t > nextDrop) { drops.push({ x: rnd(.5, .98) * b.w, y: rnd(.2, .62) * b.h, a: 0 }); nextDrop = t + rnd(.5, 1.6); }
  drops = drops.filter((d) => (d.a += dt * .55) < 1); b.g.strokeStyle = "#e9fffb"; b.g.lineWidth = 2;
  for (const d of drops) for (const k of [0, .28]) if (d.a > k) { const a = (d.a - k) / (1 - k); b.g.globalAlpha = (1 - a) * .55; b.g.beginPath(); b.g.ellipse(d.x, d.y, 6 + a * 62, 3 + a * 28, 0, 0, 7); b.g.stroke(); }
});
$("#mossy-falls").addEventListener("pointerdown", (e) => { const r = $("#rings").getBoundingClientRect(); drops.push({ x: e.clientX - r.left, y: e.clientY - r.top, a: 0 }); });
let bits = [], hit = 0;
const chips = board("#chips", (b, t, dt) => {
  if (t > hit) { hit = t + 1.25; for (let i = 0; i < 9; i++) bits.push({ x: .305 * b.w, y: .765 * b.h, vx: rnd(-.10, .07) * b.w, vy: rnd(-.20, -.06) * b.w, r: rnd(3, 8) * b.w / 1500, q: rnd(0, 6), a: 1 }); }
  bits = bits.filter((c) => (c.a -= dt * 1.1) > 0);
  for (const c of bits) { c.vy += b.w * .42 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.q += dt * 5; b.g.save(); b.g.globalAlpha = c.a; b.g.translate(c.x, c.y); b.g.rotate(c.q); b.g.fillStyle = c.r > 5 ? "#e879f9" : "#f5c2ff"; b.g.beginPath(); b.g.moveTo(0, -c.r * 1.5); b.g.lineTo(c.r, 0); b.g.lineTo(0, c.r * 1.5); b.g.lineTo(-c.r, 0); b.g.fill(); b.g.restore(); }
});

/* ---- Namewake: colour comes back where the mouse is, or by itself while the page passes ---- */
const valley = $("#valley"), wake = $("#namewake"); let at = null, ring = 0, cx = 0, cy = 0;
wake.addEventListener("pointermove", (e) => { if (e.pointerType !== "touch") { const r = valley.getBoundingClientRect(); at = [e.clientX - r.left, e.clientY - r.top]; } });
wake.addEventListener("pointerleave", () => { at = null; });
function colour(t, dt) {
  const r = valley.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) { ring = 0; return; }
  const rest = [r.width * .72, r.height * .64], to = at || rest, k = 1 - Math.exp(-dt * 5);
  if (!cx) [cx, cy] = rest; cx += (to[0] - cx) * k; cy += (to[1] - cy) * k;
  const through = clamp((innerHeight * .42 - r.top) / (innerHeight * .75), 0, 1);
  ring += (smooth(through) * Math.max(r.width * .47, r.height * .5) * (1 + Math.sin(t * 1.3) * .02) + (at ? 60 : 0) - ring) * k;
  valley.style.setProperty("--cx", cx + "px"); valley.style.setProperty("--cy", cy + "px"); valley.style.setProperty("--r", ring + "px");
}

/* ---- the opening loads first and alone; the pictures further down come once it is done, shortly before they are needed ---- */
const soonSeen = new IntersectionObserver((list) => { for (const e of list) if (e.isIntersecting) {
  soonSeen.unobserve(e.target); e.target.classList.add("near"); if (e.target.dataset.poster) e.target.poster = e.target.dataset.poster;
} }, { rootMargin: "900px" });
const later = () => $$("[data-poster], .valley").forEach((el) => soonSeen.observe(el));
if (document.readyState === "complete") later(); else addEventListener("load", later);

/* ---- films play only while they are on screen; blocks rise once ---- */
const films = new IntersectionObserver((list) => { for (const e of list) { if (e.isIntersecting && !still) e.target.play().catch(() => {}); else e.target.pause(); } }, { rootMargin: "-40px 0px" });   // below 0: the first film touches the bottom of the opening
$$("video[data-play]").forEach((v) => films.observe(v));
const rises = new IntersectionObserver((list) => { for (const e of list) if (e.isIntersecting) { e.target.classList.remove("wait"); rises.unobserve(e.target); } }, { rootMargin: "0px 0px -12% 0px" });
$$(".rise").forEach((el) => { el.style.setProperty("--n", [...el.parentNode.children].indexOf(el)); if (el.getBoundingClientRect().top > innerHeight) el.classList.add("wait"); rises.observe(el); });

/* ---- the trailers ---- */
const cinema = $("#cinema"), film = $("video", cinema);
for (const b of $$("[data-trailer]")) b.addEventListener("click", () => { film.src = b.dataset.trailer; cinema.setAttribute("aria-label", b.dataset.name + " trailer"); cinema.showModal(); film.play().catch(() => {}); });
$(".shut").addEventListener("click", () => cinema.close());
cinema.addEventListener("click", (e) => { if (e.target === cinema) cinema.close(); });
cinema.addEventListener("close", () => { film.pause(); film.removeAttribute("src"); film.load(); });

/* ---- one clock for all of it ---- */
let before = 0;
function frame(ms) {
  const t = ms / 1000, dt = Math.min(.05, t - before || .016); before = t;
  hang(dt); colour(t, dt);
  if (!still) { drift(); fly(t); for (const b of [sparks, rings, chips]) if (b.on) { b.g.globalAlpha = 1; b.g.clearRect(0, 0, b.w, b.h); b.step(b, t, dt); } }
  requestAnimationFrame(frame);
}
if (still || scrollY > 80) light(true); else { light(false); setTimeout(() => light(true), 300); }
requestAnimationFrame(frame);
