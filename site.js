(() => {
  "use strict";

  const source = new URLSearchParams(location.search).get("from");
  if (document.body.dataset.page === "album" && /^round-(0[1-9]|1[0-9]|2[0-3])$/.test(source)) {
    const imprint = document.querySelector(".imprint");
    const icon = document.createElement("span");
    icon.className = "icon icon--back";
    icon.setAttribute("aria-hidden", "true");
    imprint.href = "index.html#" + source;
    imprint.replaceChildren(icon, "Back to race");
    imprint.setAttribute("aria-label", "Back to the race story");
    const referrer = document.referrer && new URL(document.referrer);
    const reader = new URL(imprint.href);
    const readerFolder = new URL("./", reader).pathname;
    if (history.state?.raceAlbumDepth == null && referrer?.origin === reader.origin &&
        [reader.pathname, readerFolder].includes(referrer.pathname)) {
      history.replaceState({ ...history.state, raceAlbumDepth: 1 }, "");
    }
    imprint.addEventListener("click", event => {
      const depth = history.state?.raceAlbumDepth;
      if (!depth || history.length <= depth || event.button !== 0 || event.ctrlKey ||
          event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      history.go(-depth);
    });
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

  if (!document.querySelector(".reader-stage")) {
    window.addEventListener("scroll", scheduleProgress, { passive: true });
    window.addEventListener("resize", scheduleProgress);
    document.addEventListener("toggle", scheduleProgress, true);
    document.querySelector("main").addEventListener("load", scheduleProgress, true);
    scheduleProgress();
  }

  const contents = document.querySelector(".contents");
  const contentsButton = contents.querySelector("summary");
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && contents.open) {
      contents.open = false;
      contentsButton.focus();
    }
  });
  document.addEventListener("click", event => {
    if (contents.open && (!contents.contains(event.target) || event.target.closest(".contents-sheet a"))) {
      contents.open = false;
    }
  });
  contents.addEventListener("focusout", event => {
    if (event.relatedTarget && !contents.contains(event.relatedTarget)) contents.open = false;
  });

  function revealRace() {
    const race = document.getElementById(location.hash.slice(1));
    if (race?.matches("details.race")) race.open = true;
  }
  window.addEventListener("hashchange", revealRace);
  revealRace();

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
      selected = index;
      events.forEach((entry, i) => { entry.hidden = i !== selected; });
      picker.value = events[selected].id;
      syncMenu();
      previous.disabled = selected === 0;
      next.disabled = selected === events.length - 1;
      const hash = "#" + picker.value;
      if (writeHash && hash !== location.hash) {
        const depth = history.state?.raceAlbumDepth;
        history.pushState(depth ? { raceAlbumDepth: depth + 1 } : null, "", hash);
      }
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

  const album = document.querySelector("#album");
  const chart = document.querySelector(".chart");

  if (album) setUpAlbum(album);
  if (chart) setUpChart(chart);
})();
