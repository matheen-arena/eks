/* EKS kubectl cheat sheet — rendering, search, hover explanations, copy. */
(function () {
  "use strict";
  const DATA = window.CHEATSHEET || [];
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const touch = matchMedia("(hover: none)").matches;
  $("#year").textContent = new Date().getFullYear();

  // Escape, then colour <placeholders> and highlight search words.
  const words = q => q.toLowerCase().split(/\s+/).filter(Boolean);
  function fmt(text, q, isCode) {
    let h = esc(text);
    if (isCode) h = h.replace(/&lt;[^&\s]+?&gt;/g, m => `<span class="ph">${m}</span>`);
    else h = h.replace(/`([^`]+)`/g, "<code>$1</code>");
    for (const w of words(q)) {
      const re = new RegExp("(" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")(?![^<]*>)", "gi");
      h = h.replace(re, "<mark>$1</mark>");
    }
    return h;
  }

  /* ---------- render ---------- */
  const total = DATA.reduce((n, c) => n + c.cmds.length, 0);
  $("#cats").innerHTML = DATA.map(c => `<li data-cat="${c.id}"><button type="button" data-go="${c.id}">${esc(c.name)}<span class="n">${c.cmds.length}</span></button></li>`).join("");
  function render(q = "") {
    const ws = words(q);
    let shown = 0;
    const html = DATA.map(cat => {
      const hits = cat.cmds.filter(x => { const hay = (x.c + " " + x.t + " " + x.d + " " + cat.name).toLowerCase(); return ws.every(w => hay.includes(w)); });
      shown += hits.length;
      const li = $(`#cats li[data-cat="${cat.id}"]`);
      li.classList.toggle("is-empty", !hits.length);
      $(".n", li).textContent = hits.length;
      if (!hits.length) return "";
      return `<section class="cat" id="${cat.id}" aria-labelledby="h-${cat.id}">
        <div class="cat-head"><h2 id="h-${cat.id}">${esc(cat.name)}</h2><span class="n">(${hits.length})</span></div>
        ${cat.intro && !q ? `<p class="cat-intro">${esc(cat.intro)}</p>` : ""}
        <ul class="cmds">${hits.map(x => `
          <li class="cmd" tabindex="0" data-t="${esc(x.t)}" data-d="${esc(x.d)}" aria-label="${esc(x.t)}: ${esc(x.d)}">
            <code>${fmt(x.c, q, true)}</code>
            <span class="t">${fmt(x.t, q)}</span>
            <button type="button" class="copy" data-copy="${esc(x.c)}" aria-label="Copy command">Copy</button>
            <span class="d">${fmt(x.d, q)}</span>
          </li>`).join("")}</ul>
      </section>`;
    }).join("");
    $("#sections").innerHTML = html;
    $("#empty").hidden = shown > 0;
    $("#empty-q").textContent = q;
    $("#stats").textContent = q ? `${shown} of ${total} commands match “${q}”` : `${total} commands in ${DATA.length} categories`;
    spyAll();
  }

  /* ---------- hover / focus explanation ---------- */
  const tip = $("#tip");
  function showTip(li) {
    if (touch) return;
    tip.innerHTML = `<b>${esc(li.dataset.t)}</b>${esc(li.dataset.d).replace(/`([^`]+)`/g, "<code>$1</code>")}`;
    tip.hidden = false;
    const r = $("code", li).getBoundingClientRect(), tw = tip.offsetWidth, th = tip.offsetHeight;
    let x = Math.min(Math.max(12, r.left), innerWidth - tw - 12), y = r.bottom + 8;
    if (y + th > innerHeight - 8) y = r.top - th - 8;
    tip.style.left = x + "px"; tip.style.top = y + "px";
  }
  const hideTip = () => { tip.hidden = true; };
  const sections = $("#sections");
  sections.addEventListener("mouseover", e => { const li = e.target.closest(".cmd"); if (li && !li.contains(e.relatedTarget)) showTip(li); });
  sections.addEventListener("mouseout", e => { const li = e.target.closest(".cmd"); if (li && !li.contains(e.relatedTarget)) hideTip(); });
  sections.addEventListener("focusin", e => { const li = e.target.closest(".cmd"); if (li) showTip(li); });
  sections.addEventListener("focusout", hideTip);
  addEventListener("scroll", hideTip, { passive: true });

  /* ---------- tap (touch) to open, click Copy to copy ---------- */
  const toast = $("#toast");
  let toastT;
  async function copy(text, btn) {
    try { await navigator.clipboard.writeText(text); }
    catch (e) { const ta = document.createElement("textarea"); ta.value = text; document.body.append(ta); ta.select(); document.execCommand("copy"); ta.remove(); }
    btn.textContent = "Copied"; btn.classList.add("done");
    setTimeout(() => { btn.textContent = "Copy"; btn.classList.remove("done"); }, 1400);
    toast.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { toast.hidden = true; }, 1200);
  }
  sections.addEventListener("click", e => {
    const b = e.target.closest(".copy");
    if (b) { copy(b.dataset.copy, b); return; }
    const li = e.target.closest(".cmd");
    if (li && !getSelection().toString()) li.classList.toggle("is-open");
  });
  sections.addEventListener("keydown", e => {
    const li = e.target.closest(".cmd");
    if (li && e.target === li && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); copy($(".copy", li).dataset.copy, $(".copy", li)); }
  });

  /* ---------- side menu: scroll to a category (no # in the URL) + highlight the one in view ---------- */
  $("#cats").addEventListener("click", e => {
    const b = e.target.closest("[data-go]"); if (!b) return;
    const sec = document.getElementById(b.dataset.go);
    if (!sec) return;
    $$("#cats button").forEach(x => x.classList.toggle("is-active", x === b));
    sec.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  });
  let spy;
  function spyAll() {
    if (spy) spy.disconnect();
    spy = new IntersectionObserver(es => es.forEach(en => {
      if (!en.isIntersecting) return;
      $$("#cats button").forEach(b => b.classList.toggle("is-active", b.dataset.go === en.target.id));
      const act = $("#cats button.is-active");
      if (act && matchMedia("(max-width: 860px)").matches) act.scrollIntoView({ block: "nearest", inline: "center" });
    }), { rootMargin: "-20% 0px -70% 0px" });
    $$(".cat").forEach(s => spy.observe(s));
  }

  /* ---------- search ---------- */
  const q = $("#q");
  let t;
  q.addEventListener("input", () => { clearTimeout(t); t = setTimeout(() => { render(q.value.trim()); scrollTo({ top: 0, behavior: "auto" }); }, 80); });
  document.addEventListener("keydown", e => {
    const typing = /input|textarea/i.test(e.target.tagName);
    if (e.key === "/" && !typing) { e.preventDefault(); q.focus(); q.select(); }
    else if (e.key === "Escape" && document.activeElement === q) { q.value = ""; render(""); q.blur(); }
  });

  /* ---------- light / dark ---------- */
  $("#mode").addEventListener("click", () => {
    const dark = document.documentElement.dataset.theme ? document.documentElement.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    const next = dark ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("visual-mode", next); } catch (e) {}
  });

  // Optional ?q=logs in the URL pre-fills the search (handy for sharing a filtered view).
  q.value = new URLSearchParams(location.search).get("q") || "";
  render(q.value.trim());
})();
