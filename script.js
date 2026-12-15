// Microbytz hub — constellation canvas + scroll reveal

(function () {
  "use strict";

  /* ---------- constellation background ---------- */
  const canvas = document.getElementById("constellation");
  const ctx = canvas.getContext("2d");
  let W = 0, H = 0, dpr = 1;
  const mouse = { x: -9999, y: -9999 };
  let nodes = [];
  const DENSITY = 11000; // px^2 per node
  const LINK_DIST = 130;
  const COLORS = ["157,140,255", "56,224,200", "79,140,255", "255,92,122"];

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seed();
  }

  function seed() {
    const count = Math.min(90, Math.floor((W * H) / DENSITY));
    nodes = [];
    for (let i = 0; i < count; i++) {
      nodes.push({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22,
        r: 1 + Math.random() * 1.6,
        c: COLORS[i % COLORS.length],
      });
    }
  }

  function tick() {
    ctx.clearRect(0, 0, W, H);

    for (const n of nodes) {
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < -20) n.x = W + 20;
      if (n.x > W + 20) n.x = -20;
      if (n.y < -20) n.y = H + 20;
      if (n.y > H + 20) n.y = -20;

      // gentle attraction to the pointer
      const dxm = mouse.x - n.x;
      const dym = mouse.y - n.y;
      const dm = Math.hypot(dxm, dym);
      if (dm < 160 && dm > 0.001) {
        n.x += (dxm / dm) * 0.12;
        n.y += (dym / dm) * 0.12;
      }
    }

    // links
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const d = Math.hypot(dx, dy);
        if (d < LINK_DIST) {
          const alpha = (1 - d / LINK_DIST) * 0.28;
          ctx.strokeStyle = "rgba(" + a.c + "," + alpha.toFixed(3) + ")";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    // nodes
    for (const n of nodes) {
      ctx.fillStyle = "rgba(" + n.c + ",0.85)";
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();
    }

    requestAnimationFrame(tick);
  }

  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", function (e) {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });
  window.addEventListener("pointerleave", function () {
    mouse.x = -9999;
    mouse.y = -9999;
  });
  resize();
  tick();

  /* ---------- scroll reveal ---------- */
  const io = new IntersectionObserver(
    function (entries) {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          io.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.12 }
  );
  document.querySelectorAll(".reveal").forEach(function (el) {
    io.observe(el);
  });

  /* ---------- nav state ---------- */
  const nav = document.querySelector(".nav");
  window.addEventListener("scroll", function () {
    nav.classList.toggle("scrolled", window.scrollY > 24);
  });

  /* ---------- year ---------- */
  document.getElementById("year").textContent = String(new Date().getFullYear());
})();
