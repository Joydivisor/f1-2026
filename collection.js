(() => {
  "use strict";

  function setUpAlbumMenu(picker) {
    const field = picker.closest(".album-select");
    const trigger = field.querySelector(".event-picker");
    const current = trigger.querySelector("span");
    const menu = field.querySelector(".event-menu");
    const search = menu.querySelector("input");
    const list = menu.querySelector(".event-options");
    const empty = menu.querySelector(".event-empty");
    const navigation = document.querySelector("#shelves");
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
      const { top, bottom } = field.getBoundingClientRect();
      const viewport = window.visualViewport;
      const viewportTop = viewport?.offsetTop ?? 0;
      const ceiling = Math.max(viewportTop, navigation.getBoundingClientRect().bottom) + 8;
      const floor = viewportTop + (viewport?.height ?? innerHeight) - 8;
      const gap = 5;
      const lowerEdge = Math.max(bottom + gap, ceiling);
      const upperEdge = Math.min(top - gap, floor);
      const roomBelow = floor - lowerEdge;
      const roomAbove = upperEdge - ceiling;
      const above = roomBelow < 290 && roomAbove > roomBelow;
      menu.toggleAttribute("data-above", above);
      menu.style.setProperty("--event-menu-offset", `${above ? top - upperEdge : lowerEdge - bottom}px`);
      menu.style.setProperty("--event-menu-height", `${Math.max(0, above ? roomAbove : roomBelow)}px`);
    }

    function openMenu() {
      if (!menu.hidden) return;
      search.value = "";
      menu.hidden = false;
      menu.scrollTop = 0;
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
    window.visualViewport?.addEventListener("scroll", positionMenu, { passive: true });
    field.querySelector("label").htmlFor = trigger.id;
    picker.hidden = true;
    trigger.hidden = false;
    return sync;
  }

  function setUpAlbum(section, visit) {
    const controls = section.querySelector(".album-controls");
    const picker = controls.querySelector("select");
    const events = [...section.querySelectorAll("[data-album-event]")];
    const previous = controls.querySelector('[data-album-step="-1"]');
    const next = controls.querySelector('[data-album-step="1"]');
    const syncMenu = setUpAlbumMenu(picker);
    let selected = -1;

    function showEvent(fragment) {
      const index = Math.max(0, events.findIndex(entry => entry.id === fragment));
      if (index === selected) return;
      selected = index;
      events.forEach((entry, i) => { entry.hidden = i !== selected; });
      picker.value = events[selected].id;
      syncMenu();
      previous.disabled = selected === 0;
      next.disabled = selected === events.length - 1;
    }

    picker.addEventListener("change", () => visit(picker.value));
    previous.addEventListener("click", () => visit(events[selected - 1].id));
    next.addEventListener("click", () => visit(events[selected + 1].id));
    controls.hidden = false;
    return showEvent;
  }

  function setUpChart(section) {
    const chart = section.querySelector(".chart");
    const chartControl = section.querySelector(".chart-control");
    const chartInput = chartControl.querySelector("input");
    const chartOutput = chartControl.querySelector("output");
    const curves = [...chart.querySelectorAll("[data-points]")];
    const series = curves.map(line => line.dataset.points.split(",").map(Number));
    const dots = [...chart.querySelectorAll(".chart-highlight")];
    const cursor = chart.querySelector(".chart-cursor");
    const scores = [...section.querySelectorAll("[data-chart-score]")];
    const raceNames = [...section.querySelectorAll("[data-round-name]")].map(link => link.textContent);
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

  window.createCollectionPanels = (container, visit) => {
    const panels = new Map();
    let active;

    return (name, target) => {
      if (!panels.has(name)) {
        const template = document.getElementById("collection-" + name);
        const panel = document.createElement("div");
        panel.className = "collection-panel";
        panel.dataset.section = name;
        panel.hidden = true;
        panel.append(template.content.cloneNode(true));

        const change = fragment => visit(name, fragment);
        let show = fragment => fragment ? panel.querySelector("#" + CSS.escape(fragment)) : null;
        if (name === "album") show = setUpAlbum(panel, change);
        if (name === "engineering") show = window.setUpEngineering(panel, change);
        if (name === "results") setUpChart(panel);
        if (name === "radio") show = window.setUpRadio(panel, change);

        container.append(panel);
        panels.set(name, { panel, show });
      }
      const entry = panels.get(name);
      if (active !== entry) {
        if (active) active.panel.hidden = true;
        active = entry;
        entry.panel.hidden = false;
      }
      return { panel: entry.panel, anchor: entry.show(target) };
    };
  };
})();
