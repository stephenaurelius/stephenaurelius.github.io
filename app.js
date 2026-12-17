(() => {
  const $ = (s) => document.querySelector(s);
  const P = window.PROFILE;
  const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const safeUrl = (u) => (/^https?:\/\//i.test(u) ? u : "");

  // ---------- Static content ----------
  document.title = `${P.name} — ${P.roles[0]}`;
  $("#summary").textContent = P.summary;
  $("#year").textContent = new Date().getFullYear();
  $("#initials").textContent = P.name.split(" ").map((w) => w[0]).join("").slice(0, 2);
  const img = $("#photo");
  img.onload = () => $(".avatar").classList.add("has-photo");
  img.src = P.photo;

  $("#socials").innerHTML = [["LinkedIn", P.links.linkedin], ["GitHub", P.links.github], ["Upwork", P.links.upwork], ["Email", "mailto:" + P.email]]
    .filter(([, u]) => u)
    .map(([n, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${n} ↗</a>`).join("");
  $("#mail").href = "mailto:" + P.email;
  $("#contactInfo").textContent = `${P.email}  ·  ${P.phone}  ·  ${P.location}`;

  $("#stats").innerHTML = P.stats.map((s) => `<div class="stat reveal"><b data-to="${s.value}" data-suf="${esc(s.suffix)}">0</b><span>${esc(s.label)}</span></div>`).join("");
  $("#skillsGrid").innerHTML = window.SKILLS.map((g) => `<div class="skill-card reveal"><h4>${esc(g.group)}</h4><div class="chips">${g.items.map((i) => `<span class="chip">${esc(i)}</span>`).join("")}</div></div>`).join("");
  $("#timeline").innerHTML = window.EXPERIENCE.map((j) => `<div class="job reveal"><h4>${esc(j.role)} · <span>${esc(j.company)}</span></h4><div class="meta mono">${esc(j.place)} · ${esc(j.period)}</div><ul>${j.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul></div>`).join("");
  const E = window.EDUCATION;
  $("#edu").textContent = `🎓 ${E.degree}, ${E.school} (${E.period}) — ${E.note}`;

  // ---------- Typing effect ----------
  let ri = 0, ci = 0, del = false;
  (function type() {
    const w = P.roles[ri];
    ci += del ? -1 : 1;
    $("#typed").textContent = w.slice(0, ci);
    let t = del ? 40 : 85;
    if (!del && ci === w.length) { del = true; t = 1500; }
    else if (del && ci === 0) { del = false; ri = (ri + 1) % P.roles.length; t = 350; }
    setTimeout(type, t);
  })();

  // ---------- Projects ----------
  const KEY = "portfolio.customProjects";
  const loadCustom = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
  const saveCustom = (a) => localStorage.setItem(KEY, JSON.stringify(a));
  let filter = "All";

  function renderProjects() {
    const custom = loadCustom().map((p, i) => ({ ...p, _custom: i }));
    const all = [...window.PROJECTS, ...custom];
    const cats = ["All", ...new Set(all.map((p) => p.category).filter(Boolean))];
    if (!cats.includes(filter)) filter = "All";
    $("#filters").innerHTML = cats.map((c) => `<button class="${c === filter ? "on" : ""}" data-c="${esc(c)}">${esc(c)}</button>`).join("");
    const shown = all.filter((p) => filter === "All" || p.category === filter);
    $("#projectGrid").innerHTML = shown.map((p) => {
      const thumb = p.image ? `style="background-image:url('${esc(safeUrl(p.image))}')"` : "";
      const link = safeUrl(p.link);
      return `<article class="card reveal in">
        <div class="thumb" ${thumb}>${p.image ? "" : esc(p.title.slice(0, 2).toUpperCase())}</div>
        <div class="body">
          <h4>${esc(p.title)}</h4>${p.role ? `<div class="role mono">${esc(p.role)}</div>` : ""}
          <p>${esc(p.description)}</p>
          <div class="chips">${(p.tags || []).map((t) => `<span class="chip">${esc(t)}</span>`).join("")}</div>
          <div class="actions">${link ? `<a class="link" href="${esc(link)}" target="_blank" rel="noopener">View project ↗</a>` : "<span></span>"}
          ${p._custom !== undefined ? `<button class="del" data-del="${p._custom}">remove</button>` : ""}</div>
        </div></article>`;
    }).join("");
    bindTilt();
  }

  $("#filters").addEventListener("click", (e) => { if (e.target.dataset.c) { filter = e.target.dataset.c; renderProjects(); } });
  $("#projectGrid").addEventListener("click", (e) => {
    if (e.target.dataset.del !== undefined) {
      const a = loadCustom(); a.splice(+e.target.dataset.del, 1); saveCustom(a); renderProjects();
    }
  });
  const dlg = $("#dlg");
  $("#addBtn").onclick = () => dlg.showModal();
  $("#cancel").onclick = () => dlg.close();
  $("#form").addEventListener("submit", (e) => {
    const f = Object.fromEntries(new FormData(e.target));
    const a = loadCustom();
    a.push({ title: f.title, role: f.role, description: f.description, category: f.category, image: f.image, link: f.link,
      tags: f.tags.split(",").map((t) => t.trim()).filter(Boolean) });
    saveCustom(a); e.target.reset(); renderProjects();
  });

  // ---------- 3D tilt + spotlight ----------
  function bindTilt() {
    document.querySelectorAll(".card").forEach((c) => {
      c.onmousemove = (e) => {
        const r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        c.style.setProperty("--mx", x + "px"); c.style.setProperty("--my", y + "px");
        c.style.transform = `perspective(800px) rotateX(${(0.5 - y / r.height) * 10}deg) rotateY(${(x / r.width - 0.5) * 10}deg) translateY(-4px)`;
      };
      c.onmouseleave = () => (c.style.transform = "");
    });
  }

  // ---------- Reveal + counters ----------
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    const n = e.target.querySelector("b[data-to]");
    if (n) count(n);
    io.unobserve(e.target);
  }), { threshold: 0.15 });
  document.querySelectorAll(".reveal").forEach((el, i) => { el.style.transitionDelay = (i % 4) * 90 + "ms"; io.observe(el); });
  function count(n) {
    const to = +n.dataset.to, t0 = performance.now();
    (function step(t) {
      const p = Math.min((t - t0) / 1400, 1);
      n.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))) + n.dataset.suf;
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }

  // ---------- Scroll progress + cursor glow ----------
  addEventListener("scroll", () => {
    $("#progress").style.width = (scrollY / (document.body.scrollHeight - innerHeight)) * 100 + "%";
  }, { passive: true });
  addEventListener("pointermove", (e) => { const g = $("#glow"); g.style.left = e.clientX + "px"; g.style.top = e.clientY + "px"; });

  // ---------- Particle network background ----------
  const cv = $("#bg"), ctx = cv.getContext("2d");
  let W, H, pts = [], mouse = { x: -999, y: -999 };
  function resize() {
    W = cv.width = innerWidth; H = cv.height = innerHeight;
    pts = Array.from({ length: Math.min(110, Math.floor((W * H) / 14000)) }, () => ({
      x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - 0.5) * 0.5, vy: (Math.random() - 0.5) * 0.5 }));
  }
  addEventListener("resize", resize); resize();
  addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
  (function draw() {
    ctx.clearRect(0, 0, W, H);
    for (const p of pts) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
      const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
      if (d < 140) { p.x += (dx / d) * 1.2; p.y += (dy / d) * 1.2; }
      ctx.fillStyle = "rgba(0,229,255,.7)"; ctx.beginPath(); ctx.arc(p.x, p.y, 1.5, 0, 7); ctx.fill();
    }
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
      const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
      if (d < 130) { ctx.strokeStyle = `rgba(139,92,246,${0.35 * (1 - d / 130)})`; ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y); ctx.stroke(); }
    }
    requestAnimationFrame(draw);
  })();

  renderProjects();
})();
