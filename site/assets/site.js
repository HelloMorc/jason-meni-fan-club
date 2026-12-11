/* Jason Meni Fan Club — shared behaviour for every page.
   You don't need to edit this file. Content lives in the /data folder
   and is edited through PageCMS. */
window.JM = (function () {
  document.body.classList.remove("js-off");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null && text !== "") n.textContent = text;
    return n;
  }
  const initials = (name) => String(name || "?").split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join("");
  const paragraphs = (text) => String(text || "").split(/\n\s*\n/).map(s => s.trim()).filter(Boolean);
  function img(src, alt) { const i = el("img"); i.src = src; i.alt = alt || ""; i.loading = "lazy"; return i; }
  function placeholder(label) { return el("div", "ph", label || "Photo coming soon"); }

  async function load(name, fallback) {
    try {
      const r = await fetch("data/" + name + ".json", { cache: "no-cache" });
      if (!r.ok) throw new Error(r.status);
      return await r.json();
    } catch (e) {
      console.warn("Could not load data/" + name + ".json", e);
      return fallback;
    }
  }

  /* Reveal-on-scroll */
  const io = "IntersectionObserver" in window && !reduce
    ? new IntersectionObserver(es => es.forEach(en => {
        if (en.isIntersecting) { const t = en.target; t.classList.add("in"); io.unobserve(t); setTimeout(() => { t.style.transitionDelay = ""; }, 1200); }
      }), { threshold: 0.1, rootMargin: "0px 0px -40px 0px" })
    : null;
  function observe(n, delay) { if (delay) n.style.transitionDelay = delay + "ms"; if (io) io.observe(n); else n.classList.add("in"); }

  /* Nav, menu, progress bar */
  const nav = $("#nav"), bar = $(".progress"), menuBtn = $("#menuBtn"), links = $("#navLinks");
  function onScroll() {
    if (nav) nav.classList.toggle("scrolled", window.scrollY > 24);
    if (bar) { const h = document.documentElement.scrollHeight - window.innerHeight; bar.style.transform = "scaleX(" + (h > 0 ? window.scrollY / h : 0) + ")"; }
  }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  if (menuBtn && links) {
    menuBtn.addEventListener("click", () => {
      const open = links.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open);
      menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    links.addEventListener("click", e => { if (e.target.closest("a")) { links.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); } });
  }

  /* Mark the current page in the menu */
  const page = document.body.dataset.page;
  $$('.nav-links a[data-page]').forEach(a => { if (a.dataset.page === page) a.setAttribute("aria-current", "page"); });

  /* Footer year + static reveals */
  $$(".year").forEach(n => { n.textContent = new Date().getFullYear(); });
  $$(".reveal").forEach(n => observe(n));

  /* Filter chips: builds "All" + one chip per value, calls onPick(value|null) */
  function chips(container, values, onPick) {
    container.innerHTML = "";
    const uniq = [...new Set(values.map(v => String(v || "").trim()).filter(Boolean))];
    if (uniq.length < 2) { container.hidden = true; return; }
    container.hidden = false;
    const all = ["All", ...uniq];
    all.forEach((v, i) => {
      const b = el("button", "chip", v); b.type = "button";
      b.setAttribute("aria-pressed", i === 0 ? "true" : "false");
      b.addEventListener("click", () => {
        $$(".chip", container).forEach(c => c.setAttribute("aria-pressed", "false"));
        b.setAttribute("aria-pressed", "true");
        onPick(i === 0 ? null : v);
      });
      container.appendChild(b);
    });
  }

  /* Project card. href set -> a link (home page); otherwise a button (projects page). */
  function projectCard(p, i, href) {
    const c = el(href ? "a" : "button", "proj reveal");
    if (href) c.href = href; else c.type = "button";
    const media = el("div", "proj-img");
    if (p.category) media.appendChild(el("span", "tag", p.category));
    media.appendChild(p.cover ? img(p.cover, p.title) : placeholder("Project photo"));
    const body = el("div", "proj-body");
    body.appendChild(el("h3", null, p.title || "Untitled project"));
    const meta = [p.location, p.year].filter(Boolean).join(" · ");
    if (meta) body.appendChild(el("div", "proj-meta", meta));
    if (p.summary) body.appendChild(el("p", null, p.summary));
    const more = el("span", "proj-more", "View project");
    more.insertAdjacentHTML("beforeend", '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>');
    body.appendChild(more);
    c.append(media, body);
    return c;
  }

  return { $, $$, el, initials, paragraphs, img, placeholder, load, observe, chips, projectCard, reduce };
})();
