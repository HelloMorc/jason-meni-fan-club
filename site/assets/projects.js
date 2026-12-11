/* Projects page: grid, filters and the project viewer. */
(async function () {
  const { $, el, img, placeholder, paragraphs, load, observe, chips, projectCard } = JM;
  const projects = await load("projects", []);
  const grid = $("#grid");

  function render(filter) {
    grid.innerHTML = "";
    let n = 0;
    projects.forEach((p, i) => {
      if (filter && (p.category || "").trim() !== filter) return;
      const c = projectCard(p, i);
      c.addEventListener("click", () => open(i));
      grid.appendChild(c); observe(c, (n++ % 3) * 90);
    });
    if (!grid.children.length) grid.appendChild(el("div", "empty", "Projects will show up here once they're added."));
  }
  chips($("#filters"), projects.map(p => p.category), render);
  render(null);

  /* Viewer */
  const modal = $("#modal"), main = $("#mMain"), thumbs = $("#mThumbs");
  let photos = [], at = 0;
  function show(k) {
    if (!photos.length) return;
    at = (k + photos.length) % photos.length;
    main.innerHTML = ""; main.appendChild(img(photos[at], $("#mTitle").textContent + " photo " + (at + 1)));
    Array.from(thumbs.children).forEach((b, j) => b.setAttribute("aria-current", j === at ? "true" : "false"));
  }
  function open(i, fromHash) {
    const p = projects[i]; if (!p) return;
    photos = [p.cover, ...(Array.isArray(p.gallery) ? p.gallery : [])].filter(Boolean);
    $("#mTitle").textContent = p.title || "Untitled project";
    const tag = $("#mTag"); tag.innerHTML = ""; if (p.category) tag.appendChild(el("span", "tag", p.category));
    $("#mMeta").textContent = [p.location, p.year].filter(Boolean).join(" · ");
    const text = $("#mText"); text.innerHTML = "";
    paragraphs(p.description || p.summary).forEach(t => text.appendChild(el("p", null, t)));
    thumbs.innerHTML = "";
    if (photos.length > 1) {
      photos.forEach((src, j) => {
        const b = el("button"); b.type = "button"; b.setAttribute("aria-label", "Show photo " + (j + 1));
        b.appendChild(img(src, "")); b.addEventListener("click", () => show(j)); thumbs.appendChild(b);
      });
    }
    thumbs.hidden = photos.length < 2; $("#gPrev").hidden = $("#gNext").hidden = photos.length < 2;
    if (photos.length) show(0); else { main.innerHTML = ""; main.appendChild(placeholder("Project photos coming soon")); }
    if (!modal.open) modal.showModal();
    if (!fromHash) history.replaceState(null, "", "#project-" + (i + 1));
  }
  function close() { if (modal.open) modal.close(); }
  modal.addEventListener("close", () => { history.replaceState(null, "", location.pathname + location.search); });
  $("#mClose").addEventListener("click", close);
  modal.addEventListener("click", e => { if (e.target === modal) close(); });
  $("#gPrev").addEventListener("click", () => show(at - 1));
  $("#gNext").addEventListener("click", () => show(at + 1));
  modal.addEventListener("keydown", e => {
    if (e.key === "ArrowLeft") show(at - 1);
    if (e.key === "ArrowRight") show(at + 1);
  });

  function fromHash() {
    const m = /^#project-(\d+)$/.exec(location.hash);
    if (m) open(Number(m[1]) - 1, true);
  }
  window.addEventListener("hashchange", fromHash);
  fromHash();
})();
