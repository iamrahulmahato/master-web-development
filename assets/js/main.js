/* Master Web Development: landing page behaviour.
   Plain JavaScript, no dependencies. Project data lives in projects.js. */
(() => {
  "use strict";
  window.MWD_READY = true;

  const REPO = "iamrahulmahato/master-web-development";
  const API = `https://api.github.com/repos/${REPO}`;
  const GH = `https://github.com/${REPO}`;
  const PAGE = 24;

  const html = document.documentElement;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const PROJECTS = Array.isArray(window.MWD_PROJECTS) ? window.MWD_PROJECTS : [];

  /* ------------------------------------------------------------------ intro */
  const intro = $(".intro");
  const start = () => html.classList.add("is-ready");

  if (intro && html.classList.contains("intro-on")) {
    try { sessionStorage.setItem("mwd-intro", "1"); } catch (e) { /* private mode */ }
    let left = false;
    const leave = () => {
      if (left) return;
      left = true;
      intro.classList.add("is-leaving");
      start();
      intro.addEventListener("animationend", (e) => {
        if (e.target !== intro) return;
        html.classList.remove("intro-on");
        intro.remove();
      });
    };
    setTimeout(leave, 1500);
    intro.addEventListener("pointerdown", leave);
    addEventListener("keydown", leave, { once: true });
  } else {
    html.classList.remove("intro-on");
    if (intro) intro.remove();
    start();
  }

  /* -------------------------------------------------------------------- nav */
  const nav = $(".nav");
  const toolbar = $("[data-toolbar]");
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      nav.classList.toggle("is-stuck", scrollY > 8);
      if (toolbar) {
        const top = toolbar.getBoundingClientRect().top;
        const stickAt = parseFloat(getComputedStyle(toolbar).top) || 0;
        toolbar.classList.toggle("is-stuck", top <= stickAt + 1 && scrollY > 200);
      }
      ticking = false;
    });
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const toggle = $(".nav__toggle");
  const menu = $("#menu");
  const setMenu = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.classList.toggle("is-open", open);
    html.classList.toggle("menu-open", open);
  };
  toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("is-open")) { setMenu(false); toggle.focus(); }
  });
  matchMedia("(min-width: 981px)").addEventListener("change", (e) => { if (e.matches) setMenu(false); });

  /* --------------------------------------------------- hero: jelly letters */
  for (const el of $$("[data-jelly]")) {
    const text = el.textContent;
    el.textContent = "";
    for (const ch of text) {
      if (ch === " ") { el.append(" "); continue; }
      const span = document.createElement("span");
      span.className = "char";
      span.textContent = ch;
      el.append(span);
    }
  }
  if (!calm) {
    const wobble = (c) => {
      if (!c || c.classList.contains("is-wobble")) return;
      c.classList.add("is-wobble");
      c.addEventListener("animationend", () => c.classList.remove("is-wobble"), { once: true });
    };
    document.addEventListener("pointerover", (e) => wobble(e.target.closest && e.target.closest(".char")));
  }

  /* ------------------------------------------- hero: draggable stickers */
  const panel = $(".hero__panel");
  const stickers = $$(".sticker").map((el) => ({
    el, depth: parseFloat(el.dataset.depth) || 0.6,
    dx: 0, dy: 0, vx: 0, vy: 0, tilt: 0, vt: 0, mx: 0, my: 0, tx: 0, ty: 0, drag: null,
  }));
  let pointer = null;
  let heroVisible = true;
  let looping = false;

  const write = (s) => {
    const st = s.el.style;
    st.setProperty("--dx", `${s.dx.toFixed(2)}px`);
    st.setProperty("--dy", `${s.dy.toFixed(2)}px`);
    st.setProperty("--mx", `${s.mx.toFixed(2)}px`);
    st.setProperty("--my", `${s.my.toFixed(2)}px`);
    st.setProperty("--tilt", `${s.tilt.toFixed(2)}deg`);
  };

  const frame = () => {
    let busy = false;
    const rect = panel.getBoundingClientRect();
    for (const s of stickers) {
      // mouse parallax target
      if (pointer && fine && !calm) {
        s.tx = ((pointer.x - rect.left) / rect.width - 0.5) * -34 * s.depth;
        s.ty = ((pointer.y - rect.top) / rect.height - 0.5) * -26 * s.depth;
      } else { s.tx = 0; s.ty = 0; }
      s.mx += (s.tx - s.mx) * 0.07;
      s.my += (s.ty - s.my) * 0.07;

      if (!s.drag) {
        // underdamped spring back to the resting spot: it wobbles like jelly
        s.vx = (s.vx - s.dx * 0.075) * 0.82;
        s.vy = (s.vy - s.dy * 0.075) * 0.82;
        s.vt = (s.vt - s.tilt * 0.09) * 0.8;
        s.dx += s.vx; s.dy += s.vy; s.tilt += s.vt;
      }
      const moving = s.drag || Math.abs(s.dx) + Math.abs(s.dy) + Math.abs(s.vx) + Math.abs(s.vy) > 0.05 ||
        Math.abs(s.tilt) > 0.05 || Math.abs(s.tx - s.mx) + Math.abs(s.ty - s.my) > 0.05;
      if (moving) { write(s); busy = true; }
    }
    if (busy && heroVisible) requestAnimationFrame(frame);
    else looping = false;
  };
  const kick = () => { if (!looping) { looping = true; requestAnimationFrame(frame); } };

  if (panel) {
    new IntersectionObserver(([entry]) => { heroVisible = entry.isIntersecting; if (heroVisible) kick(); }).observe(panel);
    panel.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { pointer = { x: e.clientX, y: e.clientY }; kick(); } });
    panel.addEventListener("pointerleave", () => { pointer = null; kick(); });
  }

  for (const s of stickers) {
    if (s.el.classList.contains("s-cursor")) continue;
    s.el.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      s.el.setPointerCapture(e.pointerId);
      s.el.classList.add("is-dragging");
      s.drag = { id: e.pointerId, x: e.clientX - s.dx, y: e.clientY - s.dy, lastX: e.clientX };
      kick();
    });
    s.el.addEventListener("pointermove", (e) => {
      if (!s.drag || e.pointerId !== s.drag.id) return;
      s.dx = e.clientX - s.drag.x;
      s.dy = e.clientY - s.drag.y;
      s.tilt += (clamp((e.clientX - s.drag.lastX) * 1.4, -22, 22) - s.tilt) * 0.35;
      s.drag.lastX = e.clientX;
      write(s);
    });
    const drop = (e) => {
      if (!s.drag || e.pointerId !== s.drag.id) return;
      s.drag = null;
      s.el.classList.remove("is-dragging");
      if (calm) { s.dx = s.dy = s.tilt = 0; write(s); }
      kick();
    };
    s.el.addEventListener("pointerup", drop);
    s.el.addEventListener("pointercancel", drop);
  }

  /* --------------------------------------------------------------- tapes */
  for (const track of $$("[data-tape]")) {
    const run = track.dataset.tape.split("|")
      .map((w) => `<span class="tape__item">${esc(w)}<svg><use href="#i-star"/></svg></span>`).join("");
    // Two identical halves so translateX(-50%) loops without a seam.
    track.innerHTML = run.repeat(3) + run.repeat(3);
  }

  /* ----------------------------------------------------- reveal + counters */
  const fmt = (n) => Math.round(n).toLocaleString("en-US");
  const animateNumber = (el, to) => {
    const from = parseFloat(el.dataset.shown) || 0;
    const suffix = el.dataset.suffix || "";
    el.dataset.shown = String(to);
    if (calm) { el.textContent = fmt(to) + suffix; return; }
    const t0 = performance.now();
    const dur = 1500;
    const step = (t) => {
      const p = clamp((t - t0) / dur, 0, 1);
      const eased = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
      el.textContent = fmt(from + (to - from) * eased) + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const setNumber = (el, value, suffix) => {
    if (suffix !== undefined) el.dataset.suffix = suffix;
    el.dataset.value = String(value);
    if (el.hasAttribute("data-count")) {
      if (el.dataset.counted) animateNumber(el, value);
    } else {
      el.textContent = fmt(value) + (el.dataset.suffix || "");
    }
  };

  const revealer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const el = entry.target;
      el.classList.add("is-in");
      for (const num of $$("[data-count]", el)) {
        num.dataset.counted = "1";
        animateNumber(num, parseFloat(num.dataset.value || num.textContent.replace(/[^\d.]/g, "")) || 0);
      }
      revealer.unobserve(el);
    }
  }, { rootMargin: "0px 0px -8% 0px" });
  $$("[data-reveal]").forEach((el) => revealer.observe(el));

  for (const el of $$("[data-count-projects]")) setNumber(el, PROJECTS.length, "");
  for (const el of $$("[data-year]")) el.textContent = new Date().getFullYear();

  /* ------------------------------------------------------- GitHub numbers */
  const avatarBox = $("[data-avatars]");
  const avatarNote = $("[data-avatars-note]");
  if (avatarBox) avatarBox.innerHTML = '<i class="ghost"></i>'.repeat(24);

  const applyGithub = (d) => {
    const values = { stars: d.stars, forks: d.forks, contributors: d.contributors };
    for (const el of $$("[data-gh]")) {
      const v = values[el.dataset.gh];
      if (typeof v === "number" && v > 0) setNumber(el, v, "");
    }
    if (!avatarBox) return;
    if (!d.people || !d.people.length) { avatarBox.hidden = true; return; }
    avatarBox.innerHTML = d.people.map(([login, url], i) =>
      `<a href="https://github.com/${esc(login)}" data-login="${esc(login)}" style="--i:${i % 40}">` +
      `<img src="${esc(url)}&s=96" alt="${esc(login)}" width="58" height="58" loading="lazy" decoding="async"></a>`).join("");
    const more = d.contributors - d.people.length;
    if (avatarNote && more > 0) avatarNote.textContent = `Showing ${d.people.length} of ${fmt(d.contributors)}. The rest are on GitHub.`;
  };

  const loadGithub = async () => {
    const KEY = "mwd-github-v1";
    const TTL = 6 * 60 * 60 * 1000;
    try {
      const cached = JSON.parse(localStorage.getItem(KEY) || "null");
      if (cached && Date.now() - cached.t < TTL) { applyGithub(cached); return; }
    } catch (e) { /* ignore broken cache */ }
    try {
      const opts = { headers: { Accept: "application/vnd.github+json" } };
      const [repo, count, people] = await Promise.all([
        fetch(API, opts),
        fetch(`${API}/contributors?per_page=1`, opts),
        fetch(`${API}/contributors?per_page=100`, opts),
      ]);
      if (!repo.ok) throw new Error(`GitHub API ${repo.status}`);
      const r = await repo.json();
      const list = people.ok ? await people.json() : [];
      const last = (count.headers.get("Link") || "").match(/[?&]page=(\d+)>; rel="last"/);
      const data = {
        t: Date.now(),
        stars: r.stargazers_count,
        forks: r.forks_count,
        contributors: last ? Number(last[1]) : list.length,
        people: list.filter((p) => p.type === "User").map((p) => [p.login, p.avatar_url]),
      };
      try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* storage full */ }
      applyGithub(data);
    } catch (e) {
      // Offline or rate limited: keep the numbers written in the HTML.
      if (avatarBox) avatarBox.hidden = true;
      if (avatarNote) avatarNote.textContent = "Avatars could not load right now.";
    }
  };
  // The avatars are far down the page; fetch once the user starts scrolling or after a moment.
  const lazyGithub = () => { removeEventListener("scroll", lazyGithub); loadGithub(); };
  addEventListener("scroll", lazyGithub, { passive: true, once: true });
  setTimeout(lazyGithub, 2500);

  /* ------------------------------------------------------------- projects */
  const CATS = [
    ["all", "All"], ["games", "Games"], ["tools", "Apps & tools"], ["visual", "Visual & 3D"],
    ["websites", "Websites"], ["generators", "Generators"], ["math", "Math"],
    ["security", "Security"], ["fullstack", "Full-stack"],
  ];
  const LABEL = Object.fromEntries(CATS);
  const DOT = {
    games: "var(--violet)", tools: "#1f8a4c", visual: "var(--orange)", websites: "#c2255c",
    generators: "#e0a100", math: "#2457d6", security: "var(--ink)", fullstack: "var(--ink)",
  };
  const POSTERS = ["star", "rings", "grid", "hatch", "blocks"];

  const grid = $("[data-grid]");
  const filters = $("[data-filters]");
  const results = $("[data-results]");
  const moreBtn = $("[data-more]");
  const search = $("#q");

  const hash = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const href = (p) => (p.run === "local"
    ? `${GH}/tree/main/projects/${p.slug}`
    : `projects/${p.slug}/${(p.entry || "index.html").split("/").map(encodeURIComponent).join("/")}`);

  // Daily shuffle: the order changes once a day, so returning visitors see new projects first.
  const today = new Date();
  const seed = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate();
  const daily = [...PROJECTS].sort((a, b) =>
    (Number(!!b.thumb) - Number(!!a.thumb)) || (hash(a.slug + seed) - hash(b.slug + seed)));

  const params = new URLSearchParams(location.search);
  const state = {
    cat: LABEL[params.get("cat")] ? params.get("cat") : "all",
    q: (params.get("q") || "").slice(0, 80),
    shown: PAGE,
  };

  const counts = PROJECTS.reduce((acc, p) => { acc[p.cat] = (acc[p.cat] || 0) + 1; return acc; }, { all: PROJECTS.length });
  if (filters) {
    filters.innerHTML = CATS.filter(([id]) => counts[id]).map(([id, label]) =>
      `<button class="filter" type="button" data-cat="${id}" aria-pressed="${id === state.cat}">` +
      `${id === "all" ? "" : `<i style="--c:${DOT[id]}"></i>`}${label} <small>${counts[id]}</small></button>`).join("");
    filters.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter");
      if (!btn) return;
      state.cat = btn.dataset.cat;
      for (const b of $$(".filter", filters)) b.setAttribute("aria-pressed", String(b === btn));
      update();
    });
  }

  const matchScore = (p, tokens) => {
    if (!tokens.length) return 1;
    const title = p.title.toLowerCase();
    const rest = `${p.desc} ${p.slug} ${(p.tags || []).join(" ")} ${LABEL[p.cat] || ""}`.toLowerCase();
    let score = 0;
    for (const t of tokens) {
      if (title.startsWith(t)) score += 4;
      else if (title.includes(t)) score += 3;
      else if (rest.includes(t)) score += 1;
      else return 0;
    }
    return score;
  };

  const list = () => {
    const tokens = state.q.toLowerCase().split(/\s+/).filter(Boolean);
    const pool = daily.filter((p) => state.cat === "all" || p.cat === state.cat);
    if (!tokens.length) return pool;
    return pool.map((p) => [p, matchScore(p, tokens)]).filter(([, s]) => s > 0)
      .sort((a, b) => b[1] - a[1] || a[0].title.localeCompare(b[0].title)).map(([p]) => p);
  };

  const poster = (p) => {
    const kind = POSTERS[hash(p.slug) % POSTERS.length];
    const len = p.title.length;
    const fs = len <= 8 ? 54 : len <= 13 ? 44 : len <= 20 ? 36 : 30;
    const art = kind === "star" ? '<svg><use href="#i-star"/></svg>' : kind === "blocks" ? "<i></i>".repeat(9) : "";
    return `<div class="poster poster--${kind}" style="--spin:${(hash(p.slug) % 90) - 45}deg">` +
      `<span class="poster__art">${art}</span><span class="poster__title" style="--fs:${fs}px">${esc(p.title)}</span></div>`;
  };

  const card = (p, i) => {
    const local = p.run === "local";
    const tags = (p.tags || []).slice(0, local ? 2 : 3).map((t) => `<span class="tag">${esc(t)}</span>`).join("");
    const cover = p.thumb
      ? `<img src="assets/thumbnails/${p.slug}.webp" alt="" width="640" height="400" loading="lazy" decoding="async">`
      : poster(p);
    return `<article class="card" data-cat="${esc(p.cat)}" style="--i:${i}">` +
      `<a class="card__link" href="${href(p)}" target="_blank" rel="noopener">` +
      `<div class="card__cover">${cover}<span class="card__go" aria-hidden="true"><svg><use href="#i-arrow"/></svg></span></div>` +
      `<div class="card__body"><h3 class="card__title">${esc(p.title)}</h3>` +
      `${p.desc ? `<p class="card__desc">${esc(p.desc)}</p>` : ""}</div></a>` +
      `<div class="card__foot"><span class="chip">${esc(LABEL[p.cat] || p.cat)}</span>` +
      `${local ? '<span class="tag">runs locally</span>' : ""}${tags}` +
      `<a class="card__code" href="${GH}/tree/main/projects/${p.slug}" target="_blank" rel="noopener" aria-label="Source code of ${esc(p.title)}">` +
      `<svg aria-hidden="true"><use href="#i-code"/></svg>Code</a></div></article>`;
  };

  let current = [];
  const render = (append = false) => {
    if (!grid) return;
    const from = append ? grid.querySelectorAll(".card").length : 0;
    const slice = current.slice(from, state.shown);
    const markup = slice.map((p, i) => card(p, calm ? 0 : i)).join("");
    if (!current.length) {
      grid.innerHTML = `<div class="empty"><strong>Nothing here yet</strong>` +
        `<p>No project matches “${esc(state.q)}”${state.cat !== "all" ? ` in ${esc(LABEL[state.cat])}` : ""}. That could be your first pull request.</p>` +
        `<a class="btn btn--dark" href="#contribute">Add a project</a></div>`;
    } else if (append) {
      grid.insertAdjacentHTML("beforeend", markup);
    } else {
      grid.innerHTML = markup;
    }
    const shown = Math.min(state.shown, current.length);
    const where = state.cat === "all" ? "" : ` in <b>${esc(LABEL[state.cat])}</b>`;
    results.innerHTML = state.q
      ? `<b>${current.length}</b> ${current.length === 1 ? "project matches" : "projects match"} “${esc(state.q)}”${where}`
      : `Showing <b>${shown}</b> of <b>${current.length}</b> projects${where}`;
    const left = current.length - shown;
    moreBtn.hidden = left <= 0;
    moreBtn.textContent = `Show more (${left} left)`;
  };

  const syncUrl = () => {
    const p = new URLSearchParams();
    if (state.cat !== "all") p.set("cat", state.cat);
    if (state.q) p.set("q", state.q);
    const qs = p.toString();
    try {
      history.replaceState(null, "", `${location.pathname}${qs ? `?${qs}` : ""}${location.hash}`);
    } catch (e) { /* file:// pages may refuse; filtering still works */ }
  };

  const update = () => {
    state.shown = PAGE;
    current = list();
    render();
    syncUrl();
  };

  if (search) {
    search.value = state.q;
    let timer;
    search.addEventListener("input", () => {
      clearTimeout(timer);
      timer = setTimeout(() => { state.q = search.value.trim().slice(0, 80); update(); }, 120);
    });
    search.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && search.value) { search.value = ""; state.q = ""; update(); }
    });
    addEventListener("keydown", (e) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target;
      if (t.closest && t.closest("input, textarea, select, [contenteditable='true']")) return;
      e.preventDefault();
      search.focus({ preventScroll: true });
      search.closest("section").scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
    });
  }
  if (moreBtn) moreBtn.addEventListener("click", () => { state.shown += PAGE; render(true); });

  const randomBtn = $("[data-random]");
  if (randomBtn) {
    randomBtn.addEventListener("click", () => {
      const pool = (current.length ? current : PROJECTS).filter((p) => p.run !== "local");
      if (!pool.length) return;
      const pick = pool[Math.floor(Math.random() * pool.length)];
      window.open(href(pick), "_blank", "noopener");
    });
  }
  update();

  /* --------------------------------------------------- contribute steps */
  const steps = $$("[data-step]");
  const bars = $$(".progress__bar i");
  const stepNow = $("[data-step-now]");
  const setStep = (n) => {
    bars.forEach((b, i) => { b.classList.toggle("is-done", i < n - 1); b.classList.toggle("is-now", i === n - 1); });
    steps.forEach((s) => s.classList.toggle("is-now", Number(s.dataset.step) === n));
    if (stepNow) stepNow.textContent = n;
  };
  const stepWatch = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) setStep(Number(e.target.dataset.step));
  }, { rootMargin: "-45% 0px -50% 0px" });
  steps.forEach((s) => stepWatch.observe(s));

  for (const btn of $$(".copy")) {
    btn.addEventListener("click", async () => {
      const text = btn.parentElement.querySelector("pre").innerText.replace(/\s+#.*$/gm, "");
      try {
        await navigator.clipboard.writeText(text);
        btn.textContent = "Copied";
      } catch (e) {
        btn.textContent = "Select & copy";
      }
      setTimeout(() => { btn.textContent = "Copy"; }, 1600);
    });
  }

  /* ------------------------------------------------- footer: stretchy word */
  const word = $("[data-stretch]");
  if (word) {
    word.innerHTML = [...word.textContent].map((ch) =>
      ch === " " ? '<span class="sp"></span>' : ch === "." ? '<span class="dot">.</span>' : `<span>${esc(ch)}</span>`).join("");
    const letters = $$("span:not(.sp)", word).map((el) => ({ el, s: 1, target: 1 }));
    if (fine && !calm) {
      const footer = word.closest("footer");
      let px = null;
      let running = false;
      const loop = () => {
        let busy = false;
        const box = word.getBoundingClientRect();
        for (const l of letters) {
          const r = l.el.getBoundingClientRect();
          const d = px === null ? Infinity : (px - (r.left + r.width / 2)) / (box.width * 0.11);
          l.target = 1 + 0.3 * Math.exp(-d * d);
          l.s += (l.target - l.s) * 0.14;
          if (Math.abs(l.target - l.s) > 0.001) busy = true;
          l.el.style.transform = `scaleY(${l.s.toFixed(4)})`;
        }
        if (busy) requestAnimationFrame(loop); else running = false;
      };
      const go = () => { if (!running) { running = true; requestAnimationFrame(loop); } };
      footer.addEventListener("pointermove", (e) => { px = e.clientX; go(); });
      footer.addEventListener("pointerleave", () => { px = null; go(); });
    }
  }
})();
