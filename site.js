(() => {
  "use strict";

  const chapterBar = document.querySelector("[data-chapter-tabs]");
  const chapterLinks = [...chapterBar.querySelectorAll("a")];
  const chapters = chapterLinks.map(link => document.getElementById(link.hash.slice(1)));

  function openLinkedRace() {
    const target = document.getElementById(location.hash.slice(1));
    const race = target?.closest("details.race");
    if (!race || race.open) return;
    race.open = true;
    requestAnimationFrame(() => target.scrollIntoView({ block: "start" }));
  }

  openLinkedRace();
  window.addEventListener("hashchange", openLinkedRace);
  document.querySelector(".archive").addEventListener("click", event => {
    const link = event.target.closest("[data-round-name]");
    if (link?.hash === location.hash) openLinkedRace();
  });

  const album = document.querySelector("#album");
  if (album) {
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
      if (writeHash) history.pushState(null, "", "#" + picker.value);
      scheduleNavigation();
    }

    function albumFromHash(scroll = false) {
      const index = events.findIndex(entry => "#" + entry.id === location.hash);
      if (index < 0) return false;
      showEvent(index);
      if (scroll) requestAnimationFrame(() => album.scrollIntoView({ block: "start" }));
      return true;
    }

    controls.hidden = false;
    // The ordinary anchors also work with JavaScript disabled.
    picker.addEventListener("change", () => showEvent(picker.selectedIndex, true));
    previous.addEventListener("click", () => showEvent(selected - 1, true));
    next.addEventListener("click", () => showEvent(selected + 1, true));
    window.addEventListener("hashchange", () => albumFromHash(true));
    document.querySelector("main").addEventListener("click", event => {
      const link = event.target.closest("a[href^='#album-']");
      if (link?.hash === location.hash) albumFromHash(true);
    });
    requestAnimationFrame(() => { if (!albumFromHash(true)) showEvent(0); });
  }

  const photoDialog = document.querySelector("[data-photo-dialog]");
  if (typeof photoDialog.showModal === "function") {
    const dialogPhoto = photoDialog.querySelector("img");
    const caption = photoDialog.querySelector("#photo-title");
    const origin = photoDialog.querySelector(".photo-dialog-caption a");
    const gallery = photoDialog.querySelector(".dialog-gallery");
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
      photoDialog.showModal();
    });
    previous.addEventListener("click", () => viewPhoto(current - 1));
    next.addEventListener("click", () => viewPhoto(current + 1));
    photoDialog.addEventListener("keydown", event => {
      if (event.altKey || event.ctrlKey || event.metaKey || gallery.hidden) return;
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        viewPhoto(current + (event.key === "ArrowLeft" ? -1 : 1));
      }
    });
    photoDialog.querySelector("[data-photo-close]").addEventListener("click", () => photoDialog.close());
    photoDialog.addEventListener("click", event => {
      if (event.target === photoDialog) photoDialog.close();
    });
    photoDialog.addEventListener("close", () => {
      dialogPhoto.removeAttribute("src");
      previousFocus?.focus({ preventScroll: true });
    });
  }

  const chart = document.querySelector(".chart");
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

  const topbar = document.querySelector(".topbar");
  const navLinks = [...document.querySelectorAll(".site-nav a")];
  const sections = navLinks.map(link => document.getElementById(link.hash.slice(1)));
  let navFrame = 0;

  function updateNavigation() {
    navFrame = 0;
    const range = document.documentElement.scrollHeight - window.innerHeight;
    topbar.style.setProperty("--read-progress", range > 0 ? Math.max(0, Math.min(1, window.scrollY / range)) : 0);
    const marker = Math.max(140, window.innerHeight * .3);
    const active = sections.findLastIndex(section => section.getBoundingClientRect().top <= marker);
    navLinks.forEach((link, index) => {
      if (index === active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
    const currentChapter = chapters.findLastIndex(chapter => chapter.getBoundingClientRect().top <= marker);
    chapterLinks.forEach((link, index) => {
      if (index === currentChapter) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  function scheduleNavigation() {
    if (!navFrame) navFrame = requestAnimationFrame(updateNavigation);
  }

  window.addEventListener("scroll", scheduleNavigation, { passive: true });
  window.addEventListener("resize", scheduleNavigation);
  window.addEventListener("hashchange", scheduleNavigation);
  chapterBar.addEventListener("click", scheduleNavigation);
  document.addEventListener("toggle", scheduleNavigation, true);
  updateNavigation();
})();
