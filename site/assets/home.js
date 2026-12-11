/* Home page: fills sections from the /data files. */
(async function () {
  const { $, el, initials, paragraphs, img, placeholder, load, observe, projectCard, reduce } = JM;

  const [settings, projects, accomplishments, testimonials, stories] = await Promise.all([
    load("settings", {}), load("projects", []), load("accomplishments", []),
    load("testimonials", []), load("stories", [])
  ]);

  /* Settings */
  if (settings.hero_photo) $("#heroPhoto").src = settings.hero_photo;
  const email = settings.story_email || "";
  $("#formNote").textContent = email
    ? "This opens your email app with your story filled in. Or email it to " + email + "."
    : "This opens your email app with your story filled in.";

  /* Featured projects: ones marked featured, else the first three */
  const fp = $("#featuredProjects");
  const withIndex = projects.map((p, i) => ({ p, i }));
  let pick = withIndex.filter(x => x.p.featured);
  if (!pick.length) pick = withIndex;
  pick.slice(0, 3).forEach(({ p, i }, n) => { const c = projectCard(p, i, "projects.html#project-" + (i + 1)); fp.appendChild(c); observe(c, n * 90); });
  if (!pick.length) fp.appendChild(el("div", "empty", "Projects will show up here once they're added."));

  /* Accomplishment highlights: first three in the list */
  const strip = $("#accStrip");
  accomplishments.slice(0, 3).forEach((a, n) => {
    const d = el("article", "acc reveal");
    d.appendChild(el("span", "t-year", a.year));
    if (a.category) d.appendChild(el("span", "tag", a.category));
    d.appendChild(el("h3", null, a.title));
    if (a.description) d.appendChild(el("p", null, paragraphs(a.description)[0] || ""));
    strip.appendChild(d); observe(d, n * 90);
  });
  if (!accomplishments.length) { strip.style.border = "0"; strip.appendChild(el("div", "empty", "Accomplishments will show up here once they're added.")); }

  /* Testimonials */
  function avatar(t) { const a = el("span", "avatar"); if (t.photo) a.appendChild(img(t.photo, "")); else a.textContent = initials(t.name); return a; }
  function who(t) {
    const w = el("div", "who"); w.appendChild(avatar(t));
    const d = el("div"); d.appendChild(el("b", null, t.name)); if (t.project) d.appendChild(el("span", null, t.project)); w.appendChild(d);
    return w;
  }
  const featured = testimonials.filter(t => t.featured);
  const slidesEl = $("#slides"), dotsEl = $("#dots"), feat = $(".featured");
  let current = 0, timer = null;
  featured.forEach((t, i) => {
    const s = el("div", "slide" + (i === 0 ? " active" : ""));
    s.appendChild(el("blockquote", null, t.quote)); s.appendChild(who(t)); slidesEl.appendChild(s);
    const d = el("button"); d.type = "button";
    d.setAttribute("aria-label", "Show testimonial " + (i + 1));
    d.setAttribute("aria-current", i === 0 ? "true" : "false");
    d.addEventListener("click", () => { go(i); restart(); });
    dotsEl.appendChild(d);
  });
  function go(i) {
    const s = slidesEl.children, d = dotsEl.children; if (!s.length) return;
    s[current].classList.remove("active"); d[current].setAttribute("aria-current", "false");
    current = (i + s.length) % s.length;
    s[current].classList.add("active"); d[current].setAttribute("aria-current", "true");
  }
  function restart() { clearInterval(timer); if (!reduce && featured.length > 1) timer = setInterval(() => go(current + 1), 7000); }
  $("#prev").addEventListener("click", () => { go(current - 1); restart(); });
  $("#next").addEventListener("click", () => { go(current + 1); restart(); });
  feat.addEventListener("mouseenter", () => clearInterval(timer));
  feat.addEventListener("mouseleave", restart);
  let sx = null;
  feat.addEventListener("touchstart", e => { sx = e.touches[0].clientX; }, { passive: true });
  feat.addEventListener("touchend", e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) { go(current + (dx < 0 ? 1 : -1)); restart(); } sx = null; });
  if (!featured.length) feat.hidden = true;
  if (featured.length < 2) $(".slider-ctrl").hidden = true;
  restart();

  const wall = $("#wall"), PAGE = 6, rest = testimonials.filter(t => !t.featured);
  let shown = 0;
  function addCards(n) {
    rest.slice(shown, shown + n).forEach(t => {
      const c = el("figure", "card reveal");
      const st = el("div", "stars", "★★★★★"); st.setAttribute("aria-hidden", "true"); c.appendChild(st);
      c.appendChild(el("p", null, t.quote));
      const cap = el("figcaption"); cap.appendChild(who(t)); c.appendChild(cap);
      wall.appendChild(c); observe(c);
    });
    shown = Math.min(rest.length, shown + n);
    $("#moreWrap").hidden = shown >= rest.length;
  }
  $("#moreBtn").addEventListener("click", () => addCards(PAGE));
  addCards(PAGE);

  /* Stories accordion */
  const list = $("#storyList");
  const plus = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  stories.forEach((s, i) => {
    const item = el("div", "story" + (i === 0 ? " open" : "")), id = "story-" + i;
    const btn = el("button", "story-btn"); btn.type = "button";
    btn.setAttribute("aria-expanded", i === 0 ? "true" : "false"); btn.setAttribute("aria-controls", id);
    btn.appendChild(el("span", "story-num", String(i + 1).padStart(2, "0")));
    btn.appendChild(el("span", "story-title", s.title));
    const ic = el("span", "story-icon"); ic.innerHTML = plus; btn.appendChild(ic);
    const body = el("div", "story-body"); body.id = id;
    const clip = el("div"), inner = el("div", "story-inner");
    const ph = el("div", "story-photo"); ph.appendChild(s.photo ? img(s.photo, s.title) : placeholder("Project photo"));
    const txt = el("div", "story-text"); if (s.meta) txt.appendChild(el("div", "story-meta", s.meta));
    paragraphs(s.story).forEach(p => txt.appendChild(el("p", null, p)));
    inner.append(ph, txt); clip.appendChild(inner); body.appendChild(clip);
    item.append(btn, body); list.appendChild(item);
    btn.addEventListener("click", () => {
      const open = !item.classList.contains("open");
      list.querySelectorAll(".story").forEach(o => { o.classList.remove("open"); o.querySelector(".story-btn").setAttribute("aria-expanded", "false"); });
      if (open) { item.classList.add("open"); btn.setAttribute("aria-expanded", "true"); }
    });
  });
  if (!stories.length) list.appendChild(el("div", "empty", "Customer stories will show up here once they're added."));

  /* Share form -> email */
  $("#shareForm").addEventListener("submit", e => {
    e.preventDefault();
    const f = e.target.elements, name = f["name"].value.trim(), story = f["story"].value.trim(), project = f["project"].value.trim();
    if (!name || !story) { $("#formNote").textContent = "Please add your name and your story."; (name ? f["story"] : f["name"]).focus(); return; }
    if (!email) { $("#formNote").textContent = "Story sharing isn't set up yet. Please check back soon."; return; }
    const subject = "My Jason Meni story" + (project ? " — " + project : "");
    const bodyText = "Name: " + name + (project ? "\nProject: " + project : "") + "\n\n" + story;
    window.location.href = "mailto:" + email + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(bodyText);
    $("#formNote").textContent = "Thanks, " + name.split(" ")[0] + "! Your email app should open with your story ready to send to " + email + ".";
  });
})();
