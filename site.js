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

  function setUpChapters(nav) {
    const links = [...nav.querySelectorAll("a")];
    const chapters = links.map(link => document.getElementById(link.hash.slice(1)));
    const inserts = [...document.querySelectorAll("[data-chapter-for]")];

    function showChapter(id) {
      chapters.forEach((chapter, index) => {
        const active = chapter.id === id;
        chapter.hidden = !active;
        if (active) links[index].setAttribute("aria-current", "location");
        else links[index].removeAttribute("aria-current");
      });
      inserts.forEach(insert => { insert.hidden = insert.dataset.chapterFor !== id; });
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

  function setUpAlbum(album) {
    const controls = album.querySelector(".album-controls");
    const picker = controls.querySelector("select");
    const events = [...album.querySelectorAll("[data-album-event]")];
    const previous = controls.querySelector('[data-album-step="-1"]');
    const next = controls.querySelector('[data-album-step="1"]');
    let selected = 0;

    function showEvent(index, writeHash = false) {
      selected = index;
      events.forEach((entry, i) => { entry.hidden = i !== selected; });
      picker.value = events[selected].id;
      previous.disabled = selected === 0;
      next.disabled = selected === events.length - 1;
      const hash = "#" + picker.value;
      if (writeHash && hash !== location.hash) history.pushState(null, "", hash);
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
})();
