(() => {
  "use strict";

  // Preserve the chapter and section links from the original single-page edition.
  function legacyDestination(hash) {
    const landing = {
      season: "season.html", engineering: "anatomy.html", album: "album.html",
      archive: "archive.html", radio: "radio.html", credits: "archive.html",
      winter: "season.html", promise: "season.html", cracks: "season.html",
      comeback: "season.html", "last-word": "season.html", finish: "season.html",
    }[hash];
    if (landing) return landing;
    if (/^round-\d{2}$/.test(hash)) return "season.html";
    if (/^album-(r\d{2}|t0[1-3])$/.test(hash)) return "album.html";
    if (/^note-(power|aero|rear|macarena)$/.test(hash)) return "anatomy.html";
  }

  if (document.body.dataset.page === "home" && location.hash) {
    const destination = legacyDestination(location.hash.slice(1));
    if (typeof destination === "string") {
      location.replace(destination + location.hash);
      return;
    }
  }

  const progressBar = document.querySelector(".topbar");
  let progressFrame = 0;

  function updateProgress() {
    progressFrame = 0;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? Math.max(0, Math.min(1, window.scrollY / scrollable)) : 0;
    progressBar.style.setProperty("--read-progress", progress);
  }

  function scheduleProgress() {
    if (!progressFrame) progressFrame = requestAnimationFrame(updateProgress);
  }

  window.addEventListener("scroll", scheduleProgress, { passive: true });
  window.addEventListener("resize", scheduleProgress);
  document.addEventListener("toggle", scheduleProgress, true);
  document.querySelector("main").addEventListener("load", scheduleProgress, true);
  scheduleProgress();

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const contentMotions = new WeakMap();

  function slideIn(element, direction) {
    if (!direction || reducedMotion.matches) return;
    contentMotions.get(element)?.cancel();
    const motion = element.animate([
      { opacity: .35, transform: `translateX(${12 * direction}px)` },
      { opacity: 1, transform: "translateX(0)" },
    ], { duration: 340, easing: "cubic-bezier(.22, 1, .36, 1)" });
    contentMotions.set(element, motion);
  }

  function setUpIndicators(groups) {
    let frame = 0;

    function update() {
      frame = 0;
      for (const group of groups) {
        const item = group.querySelector(':scope > :is([aria-current], [aria-selected="true"], [aria-pressed="true"])');
        const visible = Boolean(item?.offsetWidth);
        group.toggleAttribute("data-indicator", visible);
        if (!visible) continue;
        group.style.setProperty("--indicator-x", `${item.offsetLeft}px`);
        group.style.setProperty("--indicator-y", `${item.offsetTop}px`);
        group.style.setProperty("--indicator-width", `${item.offsetWidth}px`);
        group.style.setProperty("--indicator-height", `${item.offsetHeight}px`);
      }
    }

    function invalidate() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    const resize = new ResizeObserver(invalidate);
    const selection = new MutationObserver(invalidate);
    for (const group of groups) {
      resize.observe(group);
      selection.observe(group, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["aria-current", "aria-selected", "aria-pressed", "hidden"],
      });
    }
    document.fonts.ready.then(invalidate);
    update();
  }

  function setUpChapters(nav) {
    const links = [...nav.querySelectorAll("a")];
    const chapters = links.map(link => document.getElementById(link.hash.slice(1)));
    const inserts = [...document.querySelectorAll("[data-chapter-for]")];
    let selected = -1;

    function showChapter(id) {
      const next = chapters.findIndex(chapter => chapter.id === id);
      const direction = selected < 0 ? 0 : Math.sign(next - selected);
      selected = next;
      chapters.forEach((chapter, index) => {
        const active = index === selected;
        chapter.hidden = !active;
        if (active) links[index].setAttribute("aria-current", "location");
        else links[index].removeAttribute("aria-current");
      });
      for (const insert of inserts) {
        insert.hidden = insert.dataset.chapterFor !== id;
        if (!insert.hidden) slideIn(insert, direction);
      }
      slideIn(chapters[selected], direction);
      scheduleProgress();
    }

    function fromFragment() {
      const target = document.getElementById(location.hash.slice(1));
      const chapter = target?.closest(".chapter");
      showChapter(chapter?.id ?? chapters[0].id);
      if (target?.matches("details.race")) target.open = true;
      if (chapter) requestAnimationFrame(() => {
        const destination = target === chapter ? nav : target;
        destination.scrollIntoView({ block: "start" });
      });
    }

    nav.addEventListener("click", event => {
      const link = event.target.closest("a");
      if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (location.hash !== link.hash) history.pushState(null, "", link.hash);
      showChapter(link.hash.slice(1));
    });
    window.addEventListener("hashchange", fromFragment);
    fromFragment();
  }

  function setUpAlbumMenu(picker) {
    const field = picker.closest(".album-select");
    const trigger = field.querySelector(".event-picker");
    const current = trigger.querySelector("span");
    const menu = field.querySelector(".event-menu");
    const search = menu.querySelector("input");
    const list = menu.querySelector(".event-options");
    const empty = menu.querySelector(".event-empty");
    const groups = ["Pre-season testing", "Grands Prix"].map(label => {
      const group = document.createElement("div");
      const heading = document.createElement("p");
      group.className = "event-option-group";
      group.setAttribute("role", "group");
      group.setAttribute("aria-label", label);
      heading.setAttribute("aria-hidden", "true");
      heading.textContent = label;
      group.append(heading);
      list.append(group);
      return group;
    });
    const searchable = value => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    const options = Array.from(picker.options, (source, index) => {
      const label = source.textContent.trim();
      const numbered = label.match(/^(\d+) \/ (.+)$/);
      const group = groups[Number(Boolean(numbered))];
      const row = document.createElement("div");
      const name = document.createElement("span");
      row.id = `event-option-${source.value}`;
      row.className = "event-option";
      row.dataset.optionIndex = index;
      row.setAttribute("role", "option");
      row.setAttribute("aria-label", label);
      if (numbered) {
        const number = document.createElement("small");
        number.textContent = numbered[1];
        row.append(number);
      }
      name.textContent = numbered ? numbered[2] : label;
      row.append(name);
      group.append(row);
      return { label, row, group, index, searchText: searchable(label) };
    });
    let matches = options;
    let active;

    function sync() {
      current.textContent = options[picker.selectedIndex].label;
      for (const option of options) option.row.setAttribute("aria-selected", String(option.index === picker.selectedIndex));
    }

    function highlight(option, scroll = false) {
      active?.row.classList.remove("is-active");
      active = option;
      if (!active) {
        search.removeAttribute("aria-activedescendant");
        return;
      }
      active.row.classList.add("is-active");
      search.setAttribute("aria-activedescendant", active.row.id);
      if (scroll) {
        const row = active.row.getBoundingClientRect();
        const viewport = list.getBoundingClientRect();
        if (row.top < viewport.top) list.scrollTop += row.top - viewport.top;
        else if (row.bottom > viewport.bottom) list.scrollTop += row.bottom - viewport.bottom;
      }
    }

    function filter(preferSelected = false) {
      const query = searchable(search.value.trim());
      matches = options.filter(option => {
        option.row.hidden = !option.searchText.includes(query);
        return !option.row.hidden;
      });
      for (const group of groups) group.hidden = !matches.some(option => option.group === group);
      empty.hidden = matches.length > 0;
      list.scrollTop = 0;
      highlight(preferSelected ? options[picker.selectedIndex] : matches[0]);
    }

    function positionMenu() {
      if (menu.hidden) return;
      const { top, bottom } = trigger.getBoundingClientRect();
      const viewportBottom = window.visualViewport ? visualViewport.offsetTop + visualViewport.height : innerHeight;
      const roomBelow = viewportBottom - bottom - 18;
      const roomAbove = top - progressBar.getBoundingClientRect().bottom - 18;
      const above = roomBelow < 290 && roomAbove > roomBelow;
      const height = Math.min(342, Math.max(92, (above ? roomAbove : roomBelow) - 60));
      menu.toggleAttribute("data-above", above);
      menu.style.setProperty("--event-list-height", `${height}px`);
    }

    function openMenu() {
      if (!menu.hidden) return;
      search.value = "";
      menu.hidden = false;
      trigger.setAttribute("aria-expanded", "true");
      search.setAttribute("aria-expanded", "true");
      filter(true);
      positionMenu();
      search.focus({ preventScroll: true });
      highlight(active, true);
    }

    function closeMenu(returnFocus = false) {
      if (menu.hidden) return;
      menu.hidden = true;
      trigger.setAttribute("aria-expanded", "false");
      search.setAttribute("aria-expanded", "false");
      if (returnFocus) trigger.focus({ preventScroll: true });
    }

    function select(option) {
      if (!option) return;
      picker.selectedIndex = option.index;
      picker.dispatchEvent(new Event("change", { bubbles: true }));
      closeMenu(true);
    }

    trigger.addEventListener("click", () => {
      if (menu.hidden) openMenu();
      else closeMenu(true);
    });
    trigger.addEventListener("keydown", event => {
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
      event.preventDefault();
      openMenu();
    });
    search.addEventListener("input", () => filter());
    search.addEventListener("keydown", event => {
      if (event.isComposing) return;
      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu(true);
      } else if (event.key === "Enter") {
        event.preventDefault();
        select(active);
      } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        const index = matches.indexOf(active) + (event.key === "ArrowDown" ? 1 : -1);
        highlight(matches[Math.min(matches.length - 1, Math.max(0, index))], true);
      }
    });
    list.addEventListener("mousedown", event => {
      if (event.target.closest("[data-option-index]")) event.preventDefault();
    });
    list.addEventListener("click", event => {
      const row = event.target.closest("[data-option-index]");
      if (row) select(options[Number(row.dataset.optionIndex)]);
    });
    field.addEventListener("focusout", event => {
      if (!field.contains(event.relatedTarget)) closeMenu();
    });
    document.addEventListener("pointerdown", event => {
      if (!field.contains(event.target)) closeMenu();
    });
    window.addEventListener("resize", positionMenu);
    window.addEventListener("scroll", positionMenu, { passive: true });
    window.visualViewport?.addEventListener("resize", positionMenu);
    field.querySelector("label").htmlFor = trigger.id;
    picker.hidden = true;
    trigger.hidden = false;
    return sync;
  }

  function setUpAlbum(album) {
    const controls = album.querySelector(".album-controls");
    const picker = controls.querySelector("select");
    const events = [...album.querySelectorAll("[data-album-event]")];
    const previous = controls.querySelector('[data-album-step="-1"]');
    const next = controls.querySelector('[data-album-step="1"]');
    const syncMenu = setUpAlbumMenu(picker);
    let selected = -1;

    function showEvent(index, writeHash = false) {
      const direction = selected < 0 ? 0 : Math.sign(index - selected);
      selected = index;
      events.forEach((entry, i) => { entry.hidden = i !== selected; });
      picker.value = events[selected].id;
      syncMenu();
      previous.disabled = selected === 0;
      next.disabled = selected === events.length - 1;
      const hash = "#" + picker.value;
      if (writeHash && hash !== location.hash) history.pushState(null, "", hash);
      slideIn(events[selected], direction);
      scheduleProgress();
    }

    function fromFragment() {
      const index = events.findIndex(entry => "#" + entry.id === location.hash);
      showEvent(Math.max(index, 0));
      if (index >= 0) requestAnimationFrame(() => album.scrollIntoView({ block: "start" }));
    }

    controls.hidden = false;
    picker.addEventListener("change", () => showEvent(picker.selectedIndex, true));
    previous.addEventListener("click", () => showEvent(selected - 1, true));
    next.addEventListener("click", () => showEvent(selected + 1, true));
    window.addEventListener("hashchange", fromFragment);
    fromFragment();
  }

  async function showStarCount(star) {
    if (location.protocol !== "https:") return;
    const badge = star.querySelector("[data-star-count]");
    const cacheKey = "f1-season-github-stars";
    let count;
    try {
      const cached = JSON.parse(sessionStorage.getItem(cacheKey));
      if (cached && Date.now() - cached.time < 300000) count = cached.count;
    } catch { /* Browsing with storage blocked still allows the public count. */ }

    if (!Number.isSafeInteger(count)) {
      try {
        const response = await fetch("https://api.github.com/repos/Joydivisor/f1-2026", { credentials: "omit" });
        if (!response.ok) return;
        count = (await response.json()).stargazers_count;
        if (!Number.isSafeInteger(count) || count < 0) return;
      } catch { return; }
      try {
        sessionStorage.setItem(cacheKey, JSON.stringify({ time: Date.now(), count }));
      } catch { /* The link and count also work without storage. */ }
    }
    badge.textContent = new Intl.NumberFormat("en", { notation: "compact" }).format(count);
    badge.title = `${count.toLocaleString("en")} GitHub ${count === 1 ? "star" : "stars"}`;
    badge.hidden = false;
    star.setAttribute("aria-label", `Star f1-2026 on GitHub, ${badge.title}`);
  }

  function setUpPhotos(dialog) {
    const dialogPhoto = dialog.querySelector("img");
    const caption = dialog.querySelector("#photo-title");
    const origin = dialog.querySelector(".photo-dialog-caption a");
    const gallery = dialog.querySelector(".dialog-gallery");
    const previous = gallery.querySelector('[data-photo-step="-1"]');
    const next = gallery.querySelector('[data-photo-step="1"]');
    const counter = gallery.querySelector("output");
    let previousFocus;
    let queue = [];
    let current = 0;

    function viewPhoto(index) {
      if (index < 0 || index >= queue.length) return;
      if (dialog.open) slideIn(dialogPhoto, Math.sign(index - current));
      current = index;
      const imageLink = queue[index];
      const label = imageLink.querySelector("img").alt;
      const photoCaption = imageLink.parentElement.querySelector(".caption-text, figcaption");
      dialogPhoto.src = imageLink.href;
      dialogPhoto.alt = label;
      caption.textContent = photoCaption?.textContent || label;
      origin.href = imageLink.dataset.source;
      origin.textContent = imageLink.dataset.credit || "Original source";
      gallery.hidden = queue.length <= 1;
      previous.disabled = current === 0;
      next.disabled = current === queue.length - 1;
      counter.value = String(current + 1) + " / " + queue.length;
    }

    document.addEventListener("click", event => {
      const imageLink = event.target.closest("[data-photo]");
      if (!imageLink || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const group = imageLink.closest("[data-lightbox-group]");
      queue = group ? [...group.querySelectorAll("[data-photo]")] : [imageLink];
      previousFocus = imageLink;
      viewPhoto(queue.indexOf(imageLink));
      dialog.showModal();
    });
    previous.addEventListener("click", () => viewPhoto(current - 1));
    next.addEventListener("click", () => viewPhoto(current + 1));
    dialog.addEventListener("keydown", event => {
      if (event.altKey || event.ctrlKey || event.metaKey || gallery.hidden) return;
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        viewPhoto(current + (event.key === "ArrowLeft" ? -1 : 1));
      }
    });
    dialog.querySelector("[data-photo-close]").addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", event => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener("close", () => {
      dialogPhoto.removeAttribute("src");
      previousFocus?.focus({ preventScroll: true });
    });
  }

  function setUpChart(chart) {
    const chartControl = document.querySelector(".chart-control");
    const chartInput = chartControl.querySelector("input");
    const chartOutput = chartControl.querySelector("output");
    const curves = [...chart.querySelectorAll("[data-points]")];
    const series = curves.map(line => line.dataset.points.split(",").map(Number));
    const dots = [...chart.querySelectorAll(".chart-highlight")];
    const cursor = chart.querySelector(".chart-cursor");
    const scores = [...document.querySelectorAll("[data-chart-score]")];
    const raceNames = [...document.querySelectorAll("[data-round-name]")].map(link => link.textContent);
    const minX = 52, maxX = 956;

    function showRound() {
      const round = Number(chartInput.value);
      const x = minX + (maxX - minX) * round / raceNames.length;
      cursor.setAttribute("x1", x);
      cursor.setAttribute("x2", x);
      for (const [index, line] of series.entries()) {
        const total = line[round];
        dots[index].setAttribute("cx", x);
        dots[index].setAttribute("cy", 278 - total * .538);
        scores[index].textContent = total;
      }
      chartOutput.value = round ? String(round).padStart(2, "0") + " / " + raceNames[round - 1] : "Pre-season";
      chartInput.setAttribute("aria-valuetext", chartOutput.value);
      chartInput.style.setProperty("--range-fill", `${100 * round / raceNames.length}%`);
    }

    chartInput.addEventListener("input", showRound);
    chart.addEventListener("click", event => {
      const transform = chart.getScreenCTM();
      if (!transform) return;
      const at = new DOMPoint(event.clientX, event.clientY).matrixTransform(transform.inverse());
      chartInput.value = Math.round((at.x - minX) / (maxX - minX) * raceNames.length);
      showRound();
    });
    chartControl.hidden = false;
    showRound();
  }

  const chapterNav = document.querySelector("[data-chapter-tabs]");
  const album = document.querySelector("#album");
  const photoDialog = document.querySelector("[data-photo-dialog]");
  const chart = document.querySelector(".chart");

  if (chapterNav) setUpChapters(chapterNav);
  if (album) setUpAlbum(album);
  if (typeof photoDialog?.showModal === "function") setUpPhotos(photoDialog);
  if (chart) setUpChart(chart);
  setUpIndicators(document.querySelectorAll("[data-segmented]"));
  showStarCount(document.querySelector(".github-star"));
})();
