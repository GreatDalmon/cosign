const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

document.getElementById("theme").onclick = () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem("theme", next); } catch {}
};

// Liquid cursor reveal: a chain of blobs that trail the pointer
const hero = document.querySelector(".hero");
if (hero && !calm) {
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
if (flip) turn.onclick = () => flip.classList.toggle("on");

// Agent swarm: named cursors assemble the section as you scroll
const build = document.querySelector(".build");
if (build && !calm) {
  const stage = build.querySelector(".stage"), parts = [...stage.querySelectorAll("[data-build]")];
  const bots = ["Layout", "Copy", "Style", "Ship"].map(name => {
    const c = document.createElement("span");
    c.className = "bot"; c.setAttribute("aria-hidden", "true"); c.innerHTML = `<b>${name}</b>`;
    return stage.appendChild(c);
  });
  const run = () => {
    const r = build.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
    parts.forEach((el, i) => {
      const t = Math.min(1, Math.max(0, p * (parts.length + .5) - i));
      el.classList.toggle("ghost", t < .6);
      const tx = el.offsetLeft + el.offsetWidth * (.55 + (i % 2) * .2), ty = el.offsetTop + el.offsetHeight * .5;
      const sx = i % 2 ? stage.offsetWidth - 70 : 0, sy = i < 2 ? 20 : stage.offsetHeight - 70;
      const e = 1 - (1 - t) ** 3;
      bots[i].style.transform = `translate(${sx + (tx - sx) * e}px,${sy + (ty - sy) * e}px)`;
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
