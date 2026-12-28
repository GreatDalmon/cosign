const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

document.getElementById("theme")?.addEventListener("click", e => {
  const root = document.documentElement, next = root.dataset.theme === "dark" ? "light" : "dark";
  const apply = () => { root.dataset.theme = next; try { localStorage.setItem("theme", next); } catch {} };
  if (calm || !document.startViewTransition) return apply();
  const r = e.currentTarget.getBoundingClientRect(), at = `at ${r.left + r.width / 2}px ${r.top + r.height / 2}px`;
  document.startViewTransition(apply).ready.then(() => root.animate(
    {clipPath: [`circle(0 ${at})`, `circle(150% ${at})`]},
    {duration: 600, easing: "ease-in-out", pseudoElement: "::view-transition-new(root)"}));
});

// Collapsed menu on phones
const menu = document.getElementById("menu");
if (menu) menu.onclick = () => menu.setAttribute("aria-expanded", document.getElementById("nav").classList.toggle("open"));

// Spotlight that follows the cursor across product cards
document.querySelectorAll(".card").forEach(c => c.addEventListener("pointermove", e => {
  const r = c.getBoundingClientRect();
  c.style.setProperty("--mx", e.clientX - r.left + "px"); c.style.setProperty("--my", e.clientY - r.top + "px");
}));

// Liquid cursor reveal: a chain of blobs that trail the pointer
const hero = document.querySelector(".hero");
if (hero && !calm && matchMedia("(hover: hover)").matches) {
  const under = hero.querySelector(".under");
  const dots = Array.from({length: 7}, () => ({x: -200, y: -200}));
  let x = -200, y = -200, raf = 0;
  const draw = () => {
    let px = x, py = y, moving = false;
    const mask = dots.map((d, i) => {
      d.x += (px - d.x) * .28; d.y += (py - d.y) * .28;
      moving ||= Math.abs(px - d.x) + Math.abs(py - d.y) > .5;
      px = d.x; py = d.y;
      return `radial-gradient(circle ${100 - i * 11}px at ${d.x}px ${d.y}px,#000 98%,#0000)`;
    }).join(",");
    under.style.setProperty("--mask", mask);
    raf = moving ? requestAnimationFrame(draw) : 0;
  };
  const move = e => {
    const r = hero.getBoundingClientRect(); x = e.clientX - r.left; y = e.clientY - r.top;
    raf ||= requestAnimationFrame(draw);
  };
  hero.addEventListener("pointermove", move);
  hero.addEventListener("pointerdown", move);
  hero.addEventListener("pointerleave", () => { x = y = -200; raf ||= requestAnimationFrame(draw); });
}

// Cylinder carousel with drag momentum
const wrap = document.querySelector(".ring-wrap");
if (wrap) {
  const ring = wrap.querySelector(".ring"), items = [...ring.children];
  const step = 360 / items.length;
  const radius = Math.max(190, Math.round(105 / Math.tan(Math.PI / items.length)));
  let angle = 0, speed = 0, last = null, travelled = 0;
  const paint = () => ring.style.transform = `translateZ(${-radius}px) rotateY(${angle}deg)`;
  items.forEach((el, i) => {
    el.style.transform = `rotateY(${i * step}deg) translateZ(${radius}px)`;
    el.draggable = false;
    el.onfocus = () => { speed = 0; angle = -i * step; paint(); };
  });
  const glide = () => {
    if (last !== null || Math.abs(speed) < .05) return;
    angle += speed; speed *= .95; paint(); requestAnimationFrame(glide);
  };
  wrap.onpointerdown = e => { last = e.clientX; travelled = speed = 0; };
  addEventListener("pointermove", e => {
    if (last === null) return;
    const dx = e.clientX - last; last = e.clientX;
    travelled += Math.abs(dx); speed = dx * .35; angle += speed; paint();
  });
  const stop = () => { if (last === null) return; last = null; if (!calm) glide(); };
  addEventListener("pointerup", stop); addEventListener("pointercancel", stop);
  wrap.addEventListener("click", e => { if (travelled > 8) e.preventDefault(); }, true);
  document.querySelectorAll("[data-turn]").forEach(b => b.onclick = () => { speed = 0; angle += step * b.dataset.turn; paint(); });
  paint();
}

// Clip path reveal as cards scroll into view
if (!calm && "IntersectionObserver" in window) {
  // observe the parent: a fully clipped element never counts as visible
  document.querySelectorAll(".grid").forEach(g => {
    const cards = [...g.querySelectorAll(".card")];
    cards.forEach(c => c.classList.add("veil"));
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      cards.forEach((c, i) => setTimeout(() => c.classList.add("shown"), i * 60)); io.disconnect();
    }));
    io.observe(g);
  });
}

// 3D product flip
const flip = document.querySelector(".flip"), turn = document.getElementById("flip-btn");
if (flip && turn) turn.onclick = () => flip.classList.toggle("on");

// Swarm: cursors leave the hive and type each block as you scroll
const build = document.querySelector(".build");
if (build && !calm) {
  const stage = build.querySelector(".stage"), parts = [...stage.querySelectorAll("[data-build]")];
  const hive = document.createElement("div");
  const hex = (x, y) => `<path d="M${x} ${y - 11}l10 5.5v11l-10 5.5-10-5.5v-11z"/>`;
  hive.className = "hive"; hive.setAttribute("aria-hidden", "true");
  hive.innerHTML = `<svg viewBox="0 0 64 64">${[[32,13],[21,32],[43,32],[32,51]].map(c => hex(...c)).join("")}</svg>`;
  stage.appendChild(hive);
  const jobs = parts.map(el => {
    const chars = [];
    (el.children.length ? [...el.children] : [el]).forEach(node => {
      const text = node.textContent;
      const real = document.createElement("span"), shown = document.createElement("span");
      real.className = "sr"; real.textContent = text; shown.setAttribute("aria-hidden", "true");
      text.split(" ").forEach((word, i) => {
        if (i) shown.append(" ");
        const w = document.createElement("span"); w.style.whiteSpace = "nowrap";
        for (const ch of word) { const c = document.createElement("span"); c.textContent = ch; w.append(c); chars.push(c); }
        shown.append(w);
      });
      node.replaceChildren(real, shown);
    });
    const bots = [0, 1, 2].map(() => {
      const b = document.createElement("i"); b.className = "bot"; b.setAttribute("aria-hidden", "true");
      return stage.appendChild(b);
    });
    return {el, chars, bots};
  });
  const clamp = v => Math.min(1, Math.max(0, v));
  const run = () => {
    const r = build.getBoundingClientRect(), s = stage.getBoundingClientRect();
    const p = clamp(-r.top / (r.height - innerHeight));
    const h = hive.getBoundingClientRect(), hx = h.left - s.left + h.width / 2, hy = h.top - s.top + h.height / 2;
    jobs.forEach(({el, chars, bots}, i) => {
      const t = clamp(p * (jobs.length + .3) - i);
      const count = Math.round(clamp((t - .2) / .65) * chars.length);
      chars.forEach((c, k) => c.style.opacity = k < count ? 1 : 0);
      el.classList.toggle("ghost", count < chars.length);
      const c = chars[Math.max(0, count - 1)].getBoundingClientRect();
      const x = (count ? c.right : c.left) - s.left, y = c.top - s.top + c.height / 2;
      const out = t < .2 ? t / .2 : clamp((1 - t) / .15);
      bots.forEach((b, k) => {
        const wob = k * 26, dx = k ? Math.cos(t * 14 + k * 2) * wob : 0, dy = k ? Math.sin(t * 17 + k) * wob : 0;
        b.style.opacity = out > .02 ? 1 : 0;
        b.style.transform = `translate(${hx + (x + dx - hx) * out}px,${hy + (y + dy - hy) * out}px) scale(${k ? .65 : 1})`;
      });
    });
  };
  addEventListener("scroll", run, {passive: true}); addEventListener("resize", run); run();
}

// Flip shows the back photo when the front is named "...-front.jpg"
const front = document.querySelector(".flip .front img");
if (front && front.src.includes("-front.")) {
  const img = new Image(); img.alt = "Back view";
  img.onload = () => { const back = document.querySelector(".flip .back"); back.style.padding = 0; back.replaceChildren(img); };
  img.src = front.src.replace("-front.", "-back.");
}

// Touch screens: one large bubble drifts on its own and bounces off the edges
if (hero && !calm && !matchMedia("(hover: hover)").matches) {
  const under = hero.querySelector(".under");
  const speed = 190; // pixels per second
  let x, y, vx = speed * .72, vy = speed * .69, then;
  const float = now => {
    const w = hero.clientWidth, h = hero.clientHeight, r = Math.min(w, h) * .3;
    const dt = Math.min(.05, (now - (then ?? now)) / 1000); then = now;
    x = (x ?? r) + vx * dt; y = (y ?? r) + vy * dt;
    if (x < r || x > w - r) { vx = x < r ? Math.abs(vx) : -Math.abs(vx); x = Math.max(r, Math.min(w - r, x)); }
    if (y < r || y > h - r) { vy = y < r ? Math.abs(vy) : -Math.abs(vy); y = Math.max(r, Math.min(h - r, y)); }
    under.style.setProperty("--mask", `radial-gradient(circle ${r}px at ${x}px ${y}px,#000 98%,#0000)`);
    requestAnimationFrame(float);
  };
  requestAnimationFrame(float);
}
