(() => {
  "use strict";

  const bookmarkKey = "season-memory:2026:bookmark";
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  function bookmark() {
    try { return JSON.parse(localStorage.getItem(bookmarkKey)); } catch { return null; }
  }
  function animate(element, frames, duration) {
    if (motion.matches || !element.animate) return null;
    return element.animate(frames, {duration, easing: "cubic-bezier(.22,.68,.12,1)"});
  }

  if (document.body.dataset.page === "home") {
    const entry = document.querySelector("[data-enter-book]");
    function updateEntry() {
      const saved = bookmark();
      if (!saved?.id || !saved.title) return;
      entry.firstChild.textContent = "Continue reading ";
      entry.href = "season.html#" + encodeURIComponent(saved.id);
      entry.title = saved.title;
    }
    updateEntry();
    window.addEventListener("pageshow", updateEntry);
    const noteLink = document.querySelector(".note-trigger");
    const note = document.createElement("dialog");
    if (!note.showModal) return;
    note.className = "editor-note";
    note.setAttribute("aria-labelledby", "opening-title");
    const close = document.createElement("button");
    close.type = "button";
    close.className = "dismiss";
    close.textContent = "×";
    close.setAttribute("aria-label", "Close editor’s note");
    note.append(close, document.querySelector(".opening"), document.querySelector(".moments"), document.querySelector(".footer"));
    document.body.append(note);
    const open = () => {
      note.showModal();
      note.scrollTop = 0;
      animate(note, [{opacity: .4, transform: "translateY(8px)"}, {opacity: 1, transform: "none"}], 220);
    };
    noteLink.addEventListener("click", e => { e.preventDefault(); open(); });
    close.addEventListener("click", () => note.close());
    note.addEventListener("click", e => {
      if (e.target === note || e.target.closest('a[href="#top"]')) note.close();
    });
    if (location.hash === "#opening-title" || location.hash === "#moments-title") open();
    return;
  }

  const stage = document.querySelector(".reader-stage");
  if (!stage) return;
  const leaves = [...stage.querySelectorAll(".leaf")];
  const byId = new Map(leaves.map((leaf, index) => [leaf.id, index]));
  const chapters = leaves.filter(leaf => leaf.classList.contains("leaf--chapter"));
  const folio = document.querySelector(".folio");
  const turns = [...folio.querySelectorAll("[data-turn]")];
  const position = folio.querySelector(".folio-position");
  const number = n => String(n).padStart(2, "0");
  const heading = leaf => leaf.querySelector("h2");
  const bookbar = document.querySelector(".bookbar");
  const runningHead = document.createElement("span");
  runningHead.className = "running-head";
  bookbar.querySelector(".imprint").after(runningHead);
  const index = document.querySelector(".book-index");
  const contents = bookbar.querySelector(".contents");
  let indexTrigger;
  let current = -1;
  let saveTimer;
  let animations = [];
  let revision = 0;
  const decoding = new WeakMap();

  function preparePlates(leaf) {
    if (!leaf) return [];
    return [...leaf.querySelectorAll(".leaf-plates > figure img")].map(img => {
      if (!decoding.has(img)) {
        img.loading = "eager";
        decoding.set(img, img.decode().catch(() => {}));
      }
      return decoding.get(img);
    });
  }

  function tabState() {
    const leaf = leaves[current];
    return {id: leaf.id, title: heading(leaf).textContent, top: leaf.scrollTop,
      expanded: Boolean(leaf.querySelector(".weekend[open]"))};
  }

  function remember() {
    clearTimeout(saveTimer);
    if (current < 0 || location.hash !== "#" + leaves[current].id) return;
    const saved = tabState();
    try { history.replaceState({...history.state, leaf: saved}, ""); } catch {}
    try { localStorage.setItem(bookmarkKey, JSON.stringify(saved)); } catch {}
  }

  function hrefFor(offset) {
    const target = leaves[current + offset];
    return target ? "#" + target.id : "index.html";
  }

  function setFolio() {
    const leaf = leaves[current];
    runningHead.textContent = leaf.dataset.sectionName;
    position.textContent = number(current + 1) + " / " + number(leaves.length);
    position.setAttribute("aria-label", "Page " + (current + 1) + " of " + leaves.length);
    for (const turn of turns) {
      const step = Number(turn.dataset.turn);
      const target = leaves[current + step];
      const label = target?.dataset.menuName || "Cover";
      turn.href = hrefFor(step);
      turn.querySelector(".turn-label").textContent = label;
      turn.setAttribute("aria-label", (step > 0 ? "Next" : "Previous") + " page, " + label);
    }
    bookbar.parentElement.style.setProperty("--folio-progress", (current + 1) / leaves.length);
    document.title = heading(leaf).textContent + " · The Season I Won’t Forget";
  }

  function show(target, state, focus) {
    const next = leaves[target];
    if (!next || target === current) return;
    clearTimeout(saveTimer);
    for (const animation of animations) animation?.cancel();
    animations = [];
    const previous = leaves[current];
    const turn = ++revision;
    const direction = target < current ? -1 : 1;
    for (const leaf of leaves) {
      leaf.hidden = leaf !== next && leaf !== previous;
      leaf.inert = leaf !== next;
      leaf.classList.toggle("is-current", leaf === next);
      leaf.style.opacity = "";
    }
    current = target;
    const details = next.querySelector(".weekend");
    if (details) details.open = Boolean(state?.expanded);
    next.scrollTop = state?.top || 0;
    setFolio();
    if (focus) heading(next).focus({preventScroll: true});
    const plates = preparePlates(next);
    preparePlates(leaves[current + 1]);
    preparePlates(leaves[current - 1]);
    // Keep the printed page visible while a cold photograph starts decoding.
    if (previous && !motion.matches && next.animate) {
      next.style.opacity = "0";
      const beginTurn = () => {
        if (revision !== turn) return;
        next.style.opacity = "";
        const leave = animate(previous, [{opacity: 1}, {opacity: 0, transform: "translateX(" + (-12 * direction) + "px)"}], 180);
        if (leave) {
          animations.push(leave);
          leave.onfinish = () => { if (previous !== leaves[current]) previous.hidden = true; };
        } else previous.hidden = true;
        const arrive = animate(next, [{opacity: 0, transform: "translateX(" + (24 * direction) + "px)"}, {opacity: 1, transform: "none"}], 310);
        animations.push(arrive);
      };
      Promise.race([Promise.all(plates), new Promise(resolve => setTimeout(resolve, 140))]).then(beginTurn);
    } else if (previous) {
      previous.hidden = true;
    } else {
      animations.push(animate(next, [{opacity: .72}, {opacity: 1}], 180));
    }
    remember();
  }

  function go(target, focusHeading = true) {
    if (!leaves[target] || target === current) return;
    remember();
    history.pushState(null, "", "#" + leaves[target].id);
    show(target, null, focusHeading);
  }

  function readLocation(first = false) {
    const key = location.hash.slice(1);
    if (!first && ["main", "top"].includes(key)) return;
    const saved = bookmark();
    const linked = document.getElementById(key)?.closest(".leaf")?.id;
    const id = linked || (!key && saved?.id);
    const target = byId.get(id) ?? 0;
    const canonical = leaves[target].id;
    const state = history.state?.leaf?.id === canonical ? history.state.leaf :
      (saved?.id === canonical ? saved : null);
    if (key !== canonical) history.replaceState(history.state, "", "#" + canonical);
    show(target, state, !first);
  }

  function selectChapter(key) {
    const pages = index.querySelector(".index-pages");
    const links = leaves.filter(leaf => leaf.dataset.section === key).map(leaf => {
      const link = document.createElement("a");
      link.href = "#" + leaf.id;
      const label = document.createElement("span");
      label.textContent = leaf.dataset.menuName;
      const folioNumber = document.createElement("small");
      folioNumber.textContent = number(byId.get(leaf.id) + 1);
      link.append(label, folioNumber);
      if (leaf === leaves[current]) link.setAttribute("aria-current", "page");
      return link;
    });
    pages.replaceChildren(...links);
    pages.scrollTop = 0;
    for (const button of index.querySelectorAll("[data-section-key]")) {
      button.setAttribute("aria-pressed", String(button.dataset.sectionKey === key));
    }
    index.querySelector("select").value = key;
  }

  if (typeof index.showModal === "function") {
    indexTrigger = document.createElement("button");
    indexTrigger.className = "index-trigger";
    indexTrigger.type = "button";
    indexTrigger.innerHTML = 'Contents <span class="contents-glyph" aria-hidden="true"></span>';
    indexTrigger.setAttribute("aria-haspopup", "dialog");
    contents.after(indexTrigger);
    contents.hidden = true;
    for (const [i, chapter] of chapters.entries()) {
      const button = document.createElement("button");
      const numeral = document.createElement("small");
      numeral.textContent = number(i + 1);
      button.type = "button";
      button.dataset.sectionKey = chapter.id;
      button.append(numeral, chapter.dataset.sectionName);
      button.addEventListener("click", () => selectChapter(chapter.id));
      index.querySelector(".index-sections").append(button);
      index.querySelector("select").add(new Option(chapter.dataset.sectionName, chapter.id));
    }
    index.querySelector("select").addEventListener("change", e => selectChapter(e.target.value));
    indexTrigger.addEventListener("click", () => {
      selectChapter(leaves[current].dataset.section);
      index.showModal();
      index.querySelector("[aria-current]")?.scrollIntoView({block: "nearest"});
      animate(index, [{opacity: .35, transform: "translateY(-8px)"}, {opacity: 1, transform: "none"}], 220);
    });
    index.querySelector(".dismiss").addEventListener("click", () => index.close());
    index.addEventListener("click", e => { if (e.target === index) index.close(); });
  }

  for (const leaf of leaves) {
    leaf.hidden = true;
    leaf.addEventListener("scroll", () => {
      if (leaf !== leaves[current]) return;
      clearTimeout(saveTimer);
      saveTimer = setTimeout(remember, 90);
    }, {passive: true});
    leaf.querySelector(".weekend")?.addEventListener("toggle", () => {
      if (leaf === leaves[current]) remember();
    });
  }
  document.addEventListener("click", e => {
    const link = e.target.closest('a[href^="#"]');
    if (!link || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
    if (link.classList.contains("skip-link")) {
      e.preventDefault();
      heading(leaves[current]).focus({preventScroll: true});
      return;
    }
    const target = byId.get(link.hash.slice(1));
    if (target === undefined) return;
    e.preventDefault();
    if (index.open) index.close();
    if (target === current) heading(leaves[current]).focus({preventScroll: true});
    else go(target, !link.closest(".folio"));
  });
  document.addEventListener("keydown", e => {
    if (e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey ||
        document.querySelector("dialog[open], .contents[open]") || e.target.closest("input, select, textarea, [contenteditable=true]")) return;
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (step && leaves[current + step]) { e.preventDefault(); go(current + step); }
  });

  let start;
  stage.addEventListener("touchstart", e => {
    const t = e.touches[0];
    start = e.touches.length === 1 && t.clientX > 24 && t.clientX < innerWidth - 24 &&
      !e.target.closest("summary, button, input, a:not([data-photo])") ?
      {x: t.clientX, y: t.clientY, time: performance.now()} : null;
  }, {passive: true});
  stage.addEventListener("touchcancel", () => { start = null; });
  stage.addEventListener("touchend", e => {
    if (!start) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    const elapsed = performance.now() - start.time;
    start = null;
    if (elapsed > 900 || Math.abs(dx) < 55 || Math.abs(dx) < Math.abs(dy) * 1.6) return;
    const target = current + (dx < 0 ? 1 : -1);
    if (leaves[target]) {
      if (e.cancelable) e.preventDefault();
      go(target);
    }
  }, {passive: false});

  document.documentElement.classList.add("reading");
  folio.hidden = false;
  readLocation(true);
  window.addEventListener("popstate", () => readLocation());
  window.addEventListener("hashchange", () => readLocation());
  window.addEventListener("pagehide", remember);
  document.addEventListener("visibilitychange", () => { if (document.hidden) remember(); });
})();
