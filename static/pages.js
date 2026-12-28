(() => {
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

// Hyperspace tunnel on entering the artists page
const tunnel = $(".tunnel");
if (tunnel && !still) {
  const cv = tunnel.querySelector("canvas"), g = cv.getContext("2d");
  tunnel.hidden = false;
  const w = cv.width = innerWidth, h = cv.height = innerHeight, start = performance.now();
  const stars = Array.from({length: 260}, () => ({a: Math.random() * 7, r: Math.random() * w / 2 + 10}));
  const end = () => tunnel.hidden = true;
  tunnel.onclick = end;
  const frame = now => {
    if (tunnel.hidden) return;
    g.fillStyle = "rgba(3,6,3,.35)"; g.fillRect(0, 0, w, h); g.strokeStyle = "#39ff14";
    stars.forEach(s => {
      const old = s.r; s.r *= 1.07; g.beginPath();
      g.moveTo(w / 2 + Math.cos(s.a) * old, h / 2 + Math.sin(s.a) * old);
      g.lineTo(w / 2 + Math.cos(s.a) * s.r, h / 2 + Math.sin(s.a) * s.r); g.stroke();
      if (s.r > w) s.r = 10 + Math.random() * 40;
    });
    now - start < 1600 ? requestAnimationFrame(frame) : end();
  };
  requestAnimationFrame(frame);
}

// Click momentum: records fly, bounce and slow down
const box = $(".orbs");
if (box && !still) {
  const balls = [...box.children].map((el, i) => ({el, x: 10 + i * 62, y: 30 + (i % 2) * 120, vx: 0, vy: 0}));
  let raf = 0;
  const tick = () => {
    let moving = false;
    balls.forEach(b => {
      const mx = box.clientWidth - b.el.offsetWidth, my = box.clientHeight - b.el.offsetHeight;
      b.x += b.vx; b.y += b.vy; b.vx *= .98; b.vy *= .98;
      if (b.x < 0 || b.x > mx) { b.vx *= -1; b.x = Math.max(0, Math.min(mx, b.x)); }
      if (b.y < 0 || b.y > my) { b.vy *= -1; b.y = Math.max(0, Math.min(my, b.y)); }
      b.el.style.transform = `translate(${b.x}px,${b.y}px) rotate(${b.x * 2}deg)`;
      moving ||= Math.abs(b.vx) + Math.abs(b.vy) > .2;
    });
    raf = moving ? requestAnimationFrame(tick) : 0;
  };
  balls.forEach(b => b.el.onclick = () => {
    const a = Math.random() * 7; b.vx = Math.cos(a) * 18; b.vy = Math.sin(a) * 18; raf ||= requestAnimationFrame(tick);
  });
  tick();
}

// Genie scroll: panels unfurl from a narrow neck
const genies = $$(".genie");
if (genies.length && !still) {
  const run = () => genies.forEach(el => {
    const top = el.parentElement.getBoundingClientRect().top + el.offsetTop - el.parentElement.offsetTop;
    const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    const t = atEnd ? 1 : Math.min(1, Math.max(0, (innerHeight - top) / (innerHeight * .4)));
    el.style.clipPath = `polygon(0 0,100% 0,${60 + 40 * t}% 100%,${40 - 40 * t}% 100%)`;
    el.style.transform = `scaleY(${.6 + .4 * t})`;
  });
  addEventListener("scroll", run, {passive: true}); addEventListener("resize", run); run();
}

// Particle disintegration
const restore = $("#restore");
$$(".leave").forEach(btn => btn.onclick = () => {
  const card = btn.closest(".dust"), r = card.getBoundingClientRect();
  card.style.visibility = "hidden"; restore.hidden = false;
  if (still) return;
  for (let i = 0; i < 140; i++) {
    const p = document.createElement("i"); p.className = "speck";
    p.style.left = r.left + Math.random() * r.width + "px"; p.style.top = r.top + Math.random() * r.height + "px";
    document.body.append(p);
    p.animate([{opacity: 1}, {opacity: 0, transform: `translate(${40 + Math.random() * 160}px,${-Math.random() * 140}px) scale(.2)`}],
      {duration: 600 + Math.random() * 800, easing: "ease-out"}).onfinish = () => p.remove();
  }
});
if (restore) restore.onclick = () => { $$(".dust").forEach(c => c.style.visibility = ""); restore.hidden = true; };

// 3D page flythrough
const flight = $(".flight");
if (flight && !still) {
  flight.classList.add("fly");
  const layers = [...flight.querySelectorAll("section")];
  const run = () => {
    const r = flight.getBoundingClientRect();
    const at = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight))) * (layers.length - 1);
    layers.forEach((el, i) => {
      const d = i - at;
      el.style.transform = `translateZ(${-d * 900}px)`;
      el.style.opacity = d < 0 ? Math.max(0, 1 + d * 2) : Math.max(0, 1 - d * .75);
      el.style.pointerEvents = Math.abs(d) < .5 ? "auto" : "none";
      el.style.visibility = d < -.5 ? "hidden" : "visible";
    });
  };
  addEventListener("scroll", run, {passive: true}); addEventListener("resize", run); run();
}
})();

// Shrink photos in the browser so phone pictures upload quickly and stay under the limit
document.querySelectorAll('input[type=file][accept="image/*"]').forEach(input => input.addEventListener("change", async () => {
  try {
    const bmp = await createImageBitmap(input.files[0], {imageOrientation: "from-image"});
    const k = Math.min(1, 1200 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas"); c.width = bmp.width * k; c.height = bmp.height * k;
    c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise(done => c.toBlob(done, "image/jpeg", .82));
    const list = new DataTransfer(); list.items.add(new File([blob], "photo.jpg", {type: "image/jpeg"}));
    input.files = list.files;
  } catch {} // keep the original file; the server checks it
}));
