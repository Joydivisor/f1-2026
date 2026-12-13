(() => {
  "use strict";
  const pages = window.SeasonBook;
  const first = 3,
    last = 49;
  const legacy = {
    winter: 3,
    "bahrain-tests": 4,
    promise: 8,
    "round-01": 9,
    "melbourne-radio": 10,
    "round-02": 11,
    "round-03": 12,
    april: 13,
    "round-04": 14,
    "round-05": 15,
    "round-06": 16,
    cracks: 17,
    "round-07": 18,
    "round-08": 19,
    "round-09": 20,
    "scarlet-moments": 21,
    "round-10": 22,
    "round-11": 23,
    comeback: 24,
    "round-12": 25,
    "round-13": 26,
    "round-14": 27,
    "round-15": 28,
    "round-16": 29,
    "round-17": 30,
    "round-18": 31,
    "last-word": 33,
    "round-19": 34,
    "round-20": 35,
    "silver-double": 36,
    "round-21": 37,
    "vegas-reaction": 38,
    "after-the-flag": 39,
    "red-on-red": 40,
    "round-22": 41,
    "qatar-radio": 42,
    "the-comeback": 43,
    "round-23": 44,
    finish: 45,
    "final-radio": 46,
    "finish-line": 47,
    margins: 48,
    "next-lights": 49,
  };
  const $ = (selector) => document.querySelector(selector);
  const stage = $("#stage"),
    garage = $("#garage"),
    collection = $("#collection");
  const rest = $("#rest"),
    options = $("#options"),
    inspect = $("#inspect");
  const specimen = $("#specimen"),
    status = $("#status"),
    pause = $("#pause");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const small = matchMedia(
    "(max-width:760px) and (orientation:portrait),(max-width:520px)",
  );
  const key = "f1-2026.sequence.v9";
  const finishes = { cinnabar: "#ba4939", alloy: "#a6afb4", petrol: "#48796b" };
  const number = (n) => String(n).padStart(2, "0");
  const fragment = (n) => "#p" + number(n);
  const esc = (s) =>
    String(s ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  const paragraphs = (lines) =>
    lines.map((s) => "<p>" + esc(s) + "</p>").join("");
  const initial = {
    started: false,
    finished: false,
    frontier: first,
    cursor: first,
    scroll: 0,
    offsets: {},
    paused: false,
    livery: "cinnabar",
  };
  let saved = { ...initial };
  try {
    Object.assign(saved, JSON.parse(localStorage.getItem(key)) || {});
  } catch {}
  const valid = (n) => Number.isInteger(n) && n >= 1 && n <= pages.length;
  if (!valid(saved.cursor)) saved.cursor = first;
  if (!valid(saved.frontier) || saved.frontier > last) saved.frontier = first;
  if (!Object.hasOwn(finishes, saved.livery)) saved.livery = "cinnabar";
  if (!saved.offsets || typeof saved.offsets !== "object") saved.offsets = {};
  function persist() {
    try {
      const other = JSON.parse(localStorage.getItem(key));
      if (other?.finished) saved.finished = true;
      if (valid(other?.frontier) && other.frontier <= last)
        saved.frontier = Math.max(saved.frontier, other.frontier);
      localStorage.setItem(key, JSON.stringify(saved));
    } catch {}
  }
  const plates = new Map(),
    requests = new Map(),
    warmImages = new Map();
  window.SeasonArt = {
    receive(n, svg) {
      plates.set(n, svg);
    },
  };
  function plate(n) {
    if (plates.has(n)) return Promise.resolve(plates.get(n));
    if (requests.has(n)) return requests.get(n);
    const script = document.createElement("script");
    script.src = "assets/sequence/" + number(n) + ".js";
    const pending = new Promise((resolve, reject) => {
      script.onload = () =>
        plates.has(n)
          ? resolve(plates.get(n))
          : reject(Error("Missing spread"));
      script.onerror = () => reject(Error("Spread unavailable"));
    }).finally(() => {
      requests.delete(n);
      script.remove();
    });
    requests.set(n, pending);
    document.head.append(script);
    return pending;
  }
  function pictures(n) {
    const page = pages[n - 1];
    if (!page) return Promise.resolve();
    if (!warmImages.has(n)) {
      const ready = Promise.all(
        page.images.map(({ src }) => {
          const image = new Image();
          image.src = src;
          return image.decode().catch(() => {});
        }),
      );
      warmImages.set(n, ready);
    }
    return warmImages.get(n);
  }
  function warm(n) {
    if (valid(n)) {
      plate(n).catch(() => {});
      pictures(n);
    }
  }
  let view = "",
    current = first,
    wanted = first,
    serial = 0,
    active = null,
    pending = false;
  let returnTo = first,
    cueTimer = 0,
    carMotion = null,
    lastTouch = 0,
    wheelTimer = 0,
    wheelSum = 0,
    wheelUsed = false;
  const reading = () => view === "read";
  function remember() {
    if (reading() && active)
      saved.offsets[current] = active.querySelector(".flow").scrollTop;
    if (reading() && active && (saved.finished || current <= saved.frontier)) {
      saved.cursor = current;
      saved.scroll = active.querySelector(".flow").scrollTop;
      persist();
    }
  }
  function route(hash, replace = false) {
    if (location.hash !== hash)
      history[replace ? "replaceState" : "pushState"](null, "", hash);
  }
  function navigationFocus() {
    const focus = document.activeElement;
    if (
      !focus ||
      focus === document.body ||
      !focus.isConnected ||
      focus.closest("[hidden], [inert]")
    )
      $("#book").focus({ preventScroll: true });
  }
  function switchView(name) {
    if (view !== name) window.scrollTo(0, 0);
    view = name;
    document.body.dataset.view = name;
    stage.hidden = name !== "read";
    garage.hidden = name !== "garage";
    collection.hidden = name !== "collection";
    rest.hidden = name !== "rest";
    pause.hidden = name !== "read";
    $("#book-exit").hidden = name === "rest";
    specimen.hidden = !["read", "garage"].includes(name);
    $("#cue").hidden = true;
    if (name !== "read") {
      serial++;
      pending = false;
      stage.replaceChildren();
      active = null;
    }
    navigationFocus();
  }
  function paint(name) {
    saved.livery = name;
    persist();
    specimen.querySelector("img").src = "assets/sequence/car-" + name + ".webp";
    document
      .querySelectorAll("[data-paint]")
      .forEach((b) =>
        b.setAttribute("aria-pressed", String(b.dataset.paint === name)),
      );
  }
  for (const [name, color] of Object.entries(finishes)) {
    const b = document.createElement("button");
    b.className = "paint";
    b.dataset.paint = name;
    b.style.setProperty("--swatch", color);
    b.textContent = name[0].toUpperCase() + name.slice(1);
    $(".paints").append(b);
    const img = new Image();
    img.src = "assets/sequence/car-" + name + ".webp";
  }
  paint(saved.livery);
  function placeCar(from, axis = "x", dir = 1) {
    const berth =
      view === "garage"
        ? $(".garage-berth")
        : active?.querySelector(".car-berth");
    if (!berth || specimen.hidden) return;
    const box = berth.getBoundingClientRect(),
      img = specimen.firstElementChild;
    const ratio = img.naturalWidth
      ? img.naturalWidth / img.naturalHeight
      : 2.05;
    const width = Math.min(box.width, box.height * ratio),
      height = width / ratio;
    const x = box.x + (box.width - width) / 2,
      y = box.y + (box.height - height) / 2;
    carMotion?.cancel();
    specimen.style.setProperty("--car-width", width + "px");
    specimen.style.setProperty("--car-x", x + "px");
    specimen.style.setProperty("--car-y", y + "px");
    specimen.style.transformOrigin = "0 0";
    if (!from || !from.width || from.right <= 0 || motion.matches) return;
    const end = "translate(" + x + "px," + y + "px) scale(1)";
    const start =
      "translate(" +
      from.x +
      "px," +
      from.y +
      "px) scale(" +
      from.width / width +
      ")";
    const frames = [{ transform: start }];
    if (Math.abs(from.width - width) < 8) {
      const dx = axis === "x" ? -Math.min(67, innerWidth * 0.11) * dir : 0,
        dy = axis === "y" ? -22 * dir : -3;
      frames.push({
        transform:
          "translate(" + (x + dx) + "px," + (y + dy) + "px) scale(1.12)",
        offset: 0.48,
      });
    }
    frames.push({ transform: end });
    carMotion = specimen.animate(frames, {
      duration: Math.abs(from.width - width) > 60 ? 610 : 455,
      easing: "cubic-bezier(.24,.75,.24,1)",
    });
  }
  specimen.firstElementChild.addEventListener("load", () => {
    if (!carMotion || carMotion.playState !== "running") placeCar();
  });
  window.addEventListener("resize", () => placeCar());
  garage.addEventListener("scroll", () => placeCar(), { passive: true });
  function showGarage(hash = true, fromPage = null) {
    const previous = specimen.hidden ? null : specimen.getBoundingClientRect();
    remember();
    returnTo = fromPage;
    switchView("garage");
    $("[data-action=start]").firstChild.textContent =
      fromPage !== null ? "Return to reading " : "Enter winter ";
    if (hash)
      route(fromPage === null ? "#garage" : "#livery-p" + number(fromPage));
    placeCar(previous);
    warm(first);
    status.textContent =
      "Barcelona shakedown. Choose a livery or enter winter.";
  }
  function photo(image, extra = "") {
    if (!image) return "";
    return (
      '<img class="photo ' +
      extra +
      '" alt="' +
      esc(image.alt) +
      '" src="' +
      esc(image.src) +
      '" draggable="false">'
    );
  }
  function mobile(page) {
    const [lead, ...more] = page.images;
    const title =
      '<span class="kicker">' +
      esc(page.kicker || page.chapter) +
      "</span><h1>" +
      esc(page.title) +
      "</h1>";
    const inspectLink =
      '<button class="detail-link" data-action="inspect">Inspect original spread ↗</button>';
    if (page.study || page.kind === "archive") {
      const original =
        '<button class="facsimile" data-action="inspect" aria-label="Enlarge original spread">' +
        plates
          .get(page.n)
          .replaceAll(
            "p" + number(page.n) + "_",
            "mini" + number(page.n) + "_",
          ) +
        "</button>";
      let detail = "";
      if (page.study)
        detail =
          paragraphs(page.typeLines.slice(2).filter((s) => s.length > 32)) +
          '<a class="detail-link" href="index.html#collection/engineering/' +
          esc(page.study) +
          '">Explore the engineering study →</a>';
      else if ([51, 52, 53].includes(page.n)) {
        const isRace = page.n !== 53,
          stride = isRace ? 6 : 4,
          lines = page.typeLines.slice(isRace ? 8 : 3);
        for (let i = 0; i < lines.length; i += stride) {
          const row = lines.slice(i, i + stride);
          detail +=
            '<div class="result-row"><strong>' +
            esc(row[0]) +
            " · " +
            esc(row[1]) +
            "</strong><span>" +
            esc(isRace ? row.slice(2, 5).join(" / ") : row[2]) +
            "</span><small>" +
            esc(row.at(-1)) +
            (isRace ? " s" : " pts") +
            "</small></div>";
        }
      } else {
        detail =
          paragraphs(page.body) +
          page.urls
            .map(
              ([label, url]) =>
                '<button type="button" class="detail-link" data-source-url="' +
                esc(url) +
                '">Source · ' +
                esc(label) +
                "</button>",
            )
            .join("") +
          inspectLink;
      }
      return (
        '<div class="flow-inner">' +
        title +
        "</div>" +
        original +
        '<div class="flow-inner study-text">' +
        detail +
        "</div>"
      );
    }
    if (page.gallery) {
      const images = page.images
        .map((img, i) => {
          const caption =
            page.n === 48
              ? page.typeLines.slice(1 + i * 2, 3 + i * 2).join(" · ")
              : page.captions[i];
          const quote =
            page.n === 39
              ? "<blockquote>" + esc(page.quotes[i]) + "</blockquote>"
              : "";
          return (
            "<figure>" +
            photo(img) +
            quote +
            "<figcaption>" +
            esc(caption) +
            "</figcaption></figure>"
          );
        })
        .join("");
      const passage =
        page.n === 39 || page.n === 48 ? "" : paragraphs(page.body);
      const radio =
        page.n === 40
          ? "<blockquote>" +
            esc(page.quotes[0]) +
            '</blockquote><span class="credit">' +
            esc(page.captions.at(-1)) +
            "</span>"
          : "";
      return (
        '<div class="flow-inner">' +
        title +
        passage +
        images +
        radio +
        inspectLink +
        "</div>"
      );
    }
    const body = page.body
      .map(
        (s) =>
          '<p class="' +
          (page.kind === "note" ? "notebook" : "") +
          '">' +
          esc(s) +
          "</p>",
      )
      .join("");
    const quotes = page.quotes
      .filter((s) => s !== page.title)
      .map((s) => "<blockquote>" + esc(s) + "</blockquote>")
      .join("");
    const podium = page.podium?.length
      ? '<div class="ledger" aria-label="Podium">' +
        page.podium
          .map(
            (s, i) =>
              "<div><small>P" + (i + 1) + "</small>" + esc(s) + "</div>",
          )
          .join("") +
        "</div>"
      : "";
    const extra = (page.extra || [])
      .map((s) => '<div class="credit">' + esc(s) + "</div>")
      .join("");
    const notebook = page.study
      ? '<a class="detail-link" href="index.html#collection/engineering/' +
        esc(page.study) +
        '">Explore the engineering study →</a>'
      : "";
    const gallery = more.map((i) => photo(i, "secondary")).join("");
    const leadFirst = ["race", "voice", "chapter"].includes(page.kind);
    const archive =
      page.kind === "archive"
        ? '<div class="transcript">' +
          paragraphs(page.typeLines.filter((s) => s !== page.title)) +
          "</div>"
        : "";
    return (
      (leadFirst ? photo(lead) : "") +
      '<div class="flow-inner">' +
      title +
      (page.date ? '<div class="date">' + esc(page.date) + "</div>" : "") +
      (!leadFirst ? photo(lead) : "") +
      body +
      quotes +
      (page.attribution
        ? '<div class="credit">' + esc(page.attribution) + "</div>"
        : "") +
      gallery +
      podium +
      extra +
      notebook +
      archive +
      '<button class="detail-link" data-action="inspect">Inspect original spread ↗</button></div>'
    );
  }
  function scene(page, svg) {
    const el = document.createElement("article");
    el.className = "scene";
    el.dataset.page = page.n;
    el.setAttribute("aria-label", page.chapter + " — " + page.title);
    el.style.setProperty("--sheet", page.paper);
    el.classList.toggle("night", page.paper === "#111116");
    el.style.setProperty(
      "--season-position",
      (
        Math.min(1, Math.max(0, (page.n - first) / (last - first))) * 100
      ).toFixed(2) + "%",
    );
    el.innerHTML =
      '<div class="plate" role="img" aria-label="' +
      esc(page.title) +
      '">' +
      svg +
      '</div><div class="flow ' +
      page.kind +
      '">' +
      mobile(page) +
      "</div>" +
      '<div class="folio">' +
      esc(page.chapter) +
      "<i>/</i>" +
      number(page.n) +
      '<span class="sr"> of 58</span></div><div class="car-berth"></div>';
    // SVGs outline the original typography. Keep the native reading equivalent accessible at desktop sizes.
    if (!small.matches)
      el.querySelector(".plate").setAttribute(
        "aria-description",
        page.typeLines.join(" "),
      );
    return el;
  }
  function transition(old, el, axis, dir) {
    if (!old || motion.matches) {
      old?.remove();
      return;
    }
    old.inert = true;
    old.setAttribute("aria-hidden", "true");
    const horiz = axis === "x",
      distance =
        dir *
        (horiz
          ? Math.min(145, innerWidth * 0.18)
          : Math.min(95, innerHeight * 0.12));
    const shift = (d) =>
      horiz ? "translateX(" + d + "px)" : "translateY(" + d + "px)";
    const easing = "cubic-bezier(.22,.72,.22,1)";
    const outgoing = old.animate(
      [
        { transform: "none", opacity: 1 },
        { transform: shift(-distance * 0.48), opacity: 0 },
      ],
      { duration: 350, easing },
    );
    outgoing.finished.catch(() => {}).then(() => old.remove());
    el.animate(
      [
        { transform: shift(distance), opacity: 0.02 },
        { transform: "none", opacity: 1 },
      ],
      { duration: 435, easing },
    );
    const exposure = el.querySelector(
      small.matches ? ".photo" : ".plate .exposure",
    );
    exposure?.animate([{ opacity: 0.7 }, { opacity: 1 }], {
      duration: 480,
      easing,
    });
  }
  async function openPage(
    n,
    { write = true, replace = false, advance = false, scroll = 0 } = {},
  ) {
    if (!valid(n)) return;
    const previous = current,
      fromReading = reading(),
      carBefore = specimen.hidden ? null : specimen.getBoundingClientRect();
    const id = ++serial;
    wanted = n;
    pending = true;
    remember();
    try {
      const [svg] = await Promise.all([plate(n), pictures(n)]);
      if (id !== serial) return;
      const page = pages[n - 1],
        dir = n >= previous ? 1 : -1,
        axis = pages[(dir > 0 ? n : previous) - 1].axis;
      const old = fromReading ? active : null;
      [...stage.children].forEach((node) => {
        if (node !== old) node.remove();
      });
      if (old) old.getAnimations().forEach((a) => a.cancel());
      switchView("read");
      current = n;
      const el = scene(page, svg);
      if (old && old.dataset.page === String(n)) {
        old.remove();
        active = null;
      }
      stage.append(el);
      active = el;
      pending = false;
      if (advance && n === saved.frontier + 1 && previous === saved.frontier)
        saved.frontier = n;
      if (saved.finished || n <= saved.frontier) {
        saved.started = true;
        saved.cursor = n;
        saved.scroll = scroll;
        saved.paused = false;
        persist();
      }
      if (write) route(fragment(n), replace);
      el.querySelector(".flow").scrollTop = scroll;
      placeCar(carBefore, axis, dir);
      transition(old?.isConnected ? old : null, el, axis, dir);
      status.textContent =
        page.chapter + ". " + page.title + ". Spread " + n + " of 58.";
      if (n === first && !saved.finished) {
        const cue = $("#cue");
        cue.textContent = small.matches
          ? "Swipe across to turn · Tap Ⅱ to pause"
          : "Tap either side to turn · Esc to pause";
        cue.hidden = false;
        clearTimeout(cueTimer);
        cueTimer = setTimeout(() => (cue.hidden = true), 4200);
      }
      warm(n + 1);
      warm(n - 1);
    } catch (error) {
      if (id !== serial) return;
      pending = false;
      wanted = current;
      status.textContent = "This spread could not open.";
      $("#rest-place").textContent = "Spread " + number(n) + " could not open.";
      $("#rest-title").textContent = "Try this spread again.";
      returnTo = n;
      switchView("rest");
    }
  }
  function list(title, items) {
    return (
      '<details class="shelf-list"><summary>' +
      esc(title) +
      '</summary><div class="shelf-items">' +
      items.join("") +
      "</div></details>"
    );
  }
  const pageLink = (p) =>
    '<a href="' +
    fragment(p.n) +
    '"><small>' +
    number(p.n) +
    "</small>" +
    esc(p.race || p.title) +
    "</a>";
  function showCollection(write = true) {
    if (!saved.finished) {
      location.replace("index.html#collection");
      return;
    }
    remember();
    switchView("collection");
    if (write) route("#collection");
    const shelf = (n, label) => {
      const p = pages[n - 1];
      return (
        '<a class="shelf" href="' +
        fragment(n) +
        '">' +
        photo(p.images[0]) +
        '<span class="eyeline">' +
        label +
        "</span><strong>" +
        esc(p.title) +
        "</strong></a>"
      );
    };
    collection.innerHTML =
      '<header class="collection-head"><p class="eyeline">Roger Gong / The 2026 season</p><h1 id="collection-title">Original book index.</h1><button class="word-action" data-action="replay">Replay from winter <span aria-hidden="true">→</span></button></header>' +
      '<div class="collection-grid">' +
      shelf(34, "Mexico City / Round 19") +
      shelf(46, "Yas Marina / The final radio") +
      "</div>" +
      list(
        "Chapters",
        [1, 2, 3, 8, 17, 24, 33, 45].map((n) => pageLink(pages[n - 1])),
      ) +
      list("The 23 Grands Prix", pages.filter((p) => p.round).map(pageLink)) +
      list(
        "Engineering notebook",
        [5, 6, 7, 32, 58]
          .map((n) => pageLink(pages[n - 1]))
          .concat('<a href="index.html#collection/engineering">Interactive studies ↗</a>'),
      ) +
      list(
        "Radio & commentary",
        [10, 39, 42, 46, 56, 57]
          .map((n) => pageLink(pages[n - 1]))
          .concat('<a href="index.html#collection/radio">Broadcast index ↗</a>'),
      ) +
      list("Photographs & records", [
        '<a href="index.html#collection/album">The photo album ↗</a>',
        '<a href="index.html#collection/results">Results and standings ↗</a>',
        ...pages.slice(49, 55).map(pageLink),
      ]) +
      list("All 58 spreads", pages.map(pageLink));
    status.textContent = "The collection. Choose a chapter, race or study.";
  }
  function finish() {
    if (saved.frontier === last || saved.finished) {
      saved.finished = true;
      saved.paused = false;
      persist();
      showCollection();
    } else resume();
  }
  function step(delta) {
    if (view === "garage") {
      if (delta > 0) start();
      return;
    }
    if (!reading()) return;
    // A pending step can reverse immediately; repeated events never create an animation queue.
    if (pending) {
      if (delta === Math.sign(wanted - current)) return;
      serial++;
      pending = false;
      wanted = current;
      return;
    }
    if (current === last && delta > 0) {
      replaying = false;
      finish();
      return;
    }
    if (saved.finished && current === pages.length && delta > 0) {
      showCollection();
      return;
    }
    const min = saved.finished && !replaying ? 1 : first;
    if (current + delta < min) {
      if (current === first) showGarage();
      return;
    }
    openPage(current + delta, {
      advance: delta > 0 && current >= first && current < last,
    });
  }
  let replaying = false;
  function start() {
    const n = returnTo ?? first;
    returnTo = null;
    openPage(n, { scroll: n === saved.cursor ? saved.scroll : 0 });
  }
  function resume(write = true) {
    const n = valid(returnTo) && view === "rest" ? returnTo : saved.cursor;
    returnTo = null;
    openPage(n, { write, scroll: n === saved.cursor ? saved.scroll : 0 });
  }
  function showRest(write = true) {
    remember();
    returnTo = current;
    saved.paused = true;
    persist();
    switchView("rest");
    if (write) route("#paused");
    $("#rest-title").textContent = "Recap paused.";
    $("#rest-place").textContent =
      pages[saved.cursor - 1].chapter + " / " + pages[saved.cursor - 1].title;
    status.textContent = "Recap paused.";
  }
  function openOptions() {
    if (!reading() || !active || options.open || inspect.open) return;
    const p = pages[current - 1];
    $("#options-place").textContent = p.chapter + " / " + number(current);
    $("#options-title").textContent = p.title;
    $("[data-action=hub]").hidden = !saved.finished;
    const link = $("#study-link");
    link.hidden = !p.study;
    if (p.study) link.href = "index.html#collection/engineering/" + p.study;
    $("#source-list").hidden = !p.urls.length;
    $("#source-list").open = false;
    $("#source-list nav").innerHTML = p.urls
      .map(
        ([s, url]) =>
          '<button type="button" data-source-url="' +
          esc(url) +
          '">' +
          esc(s || "Original source") +
          "</button>",
      )
      .join("");
    $("#transcript").open = false;
    $("#transcript div").innerHTML = paragraphs(p.typeLines);
    options.showModal();
  }
  function original() {
    if (!active) return;
    options.close();
    const target = $("#inspection");
    target.classList.remove("enlarged");
    target.innerHTML = plates
      .get(current)
      .replaceAll(
        "p" + number(current) + "_",
        "inspect" + number(current) + "_",
      );
    $("#inspect-label").textContent = "Original spread / " + number(current);
    $("[data-action=magnify]").textContent = "Enlarge";
    inspect.showModal();
    target.scrollTo(0, 0);
  }
  // During inertial scrolling Chrome can consume the next synthetic click.
  // The pause target sits outside the scroller and should work on the first tap.
  let pauseTouch = null;
  pause.addEventListener(
    "touchstart",
    (e) => {
      pauseTouch =
        e.touches.length === 1
          ? [e.touches[0].clientX, e.touches[0].clientY]
          : null;
    },
    { passive: true },
  );
  pause.addEventListener(
    "touchend",
    (e) => {
      const t = e.changedTouches[0];
      if (
        !pauseTouch ||
        e.touches.length ||
        Math.hypot(t.clientX - pauseTouch[0], t.clientY - pauseTouch[1]) > 12
      )
        return;
      pauseTouch = null;
      e.preventDefault();
      pause.focus({ preventScroll: true });
      openOptions();
    },
    { passive: false },
  );
  function closeModals() {
    if (options.open) options.close();
    if (inspect.open) inspect.close();
  }
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.target.closest("[data-source-url], #source-dialog")) return;
    const b = e.target.closest("[data-action],[data-paint],#pause,a");
    if (b) {
      if (b.dataset.paint) {
        paint(b.dataset.paint);
        return;
      }
      if (b === pause) {
        openOptions();
        return;
      }
      if (b.tagName === "A") {
        if (
          b.getAttribute("href")?.startsWith("#p") &&
          !(e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)
        ) {
          e.preventDefault();
          openPage(Number(b.hash.slice(2)));
        }
        return;
      }
      const action = b.dataset.action;
      if (action === "close") {
        options.close();
        return;
      }
      if (action === "close-inspect") {
        inspect.close();
        return;
      }
      if (action === "magnify") {
        const big = $("#inspection").classList.toggle("enlarged");
        b.textContent = big ? "Fit spread" : "Enlarge";
        return;
      }
      if (action === "inspect") {
        original();
        return;
      }
      if (action === "replay") {
        replaying = true;
        showGarage();
        return;
      }
      closeModals();
      if (action === "paint") showGarage(true, current);
      if (action === "start") start();
      if (action === "hub") showCollection();
      if (action === "resume") resume();
      if (action === "next" || action === "back")
        step(action === "next" ? 1 : -1);
      return;
    }
    if (
      !reading() ||
      options.open ||
      inspect.open ||
      performance.now() - lastTouch < 380 ||
      !stage.contains(e.target) ||
      getSelection()?.toString()
    )
      return;
    if (e.target.closest("details,summary")) return;
    step(e.clientX < innerWidth * 0.33 ? -1 : 1);
  });
  function canScroll(el, delta) {
    return (
      !!el &&
      el.scrollHeight > el.clientHeight + 2 &&
      (delta > 0
        ? el.scrollTop + el.clientHeight < el.scrollHeight - 3
        : el.scrollTop > 2)
    );
  }
  function freeInput(e) {
    return (
      e.defaultPrevented ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      options.open ||
      inspect.open ||
      document.querySelector("#source-dialog[open]") ||
      !["read", "garage"].includes(view)
    );
  }
  document.addEventListener("keydown", (e) => {
    if (freeInput(e)) return;
    if (e.key === "Escape" && reading()) {
      e.preventDefault();
      openOptions();
      return;
    }
    if (
      e.target.closest("button,a,summary,input") &&
      [" ", "Enter"].includes(e.key)
    )
      return;
    const dir = {
      ArrowDown: 1,
      ArrowRight: 1,
      PageDown: 1,
      " ": e.shiftKey ? -1 : 1,
      ArrowUp: -1,
      ArrowLeft: -1,
      PageUp: -1,
    }[e.key];
    if (!dir) return;
    const flow = active?.querySelector(".flow");
    if (
      !e.key.includes("Right") &&
      !e.key.includes("Left") &&
      small.matches &&
      canScroll(flow, dir)
    ) {
      e.preventDefault();
      flow.scrollBy(0, dir * flow.clientHeight * 0.75);
      return;
    }
    e.preventDefault();
    if (!e.repeat) step(dir);
  });
  document.addEventListener(
    "wheel",
    (e) => {
      if (freeInput(e) || (window.visualViewport?.scale || 1) > 1.02) return;
      const vertical = Math.abs(e.deltaY) >= Math.abs(e.deltaX);
      const delta =
        (vertical ? e.deltaY : e.deltaX) *
        (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1);
      clearTimeout(wheelTimer);
      wheelTimer = setTimeout(() => {
        wheelSum = 0;
        wheelUsed = false;
      }, 170);
      if (
        !wheelUsed &&
        vertical &&
        (canScroll(e.target.closest(".flow"), delta) ||
          (view === "garage" && canScroll(garage, delta)))
      ) {
        wheelUsed = true;
        return;
      }
      if (wheelUsed && vertical && canScroll(e.target.closest(".flow"), delta))
        return;
      e.preventDefault();
      if (wheelUsed) return;
      if (Math.sign(delta) !== Math.sign(wheelSum)) wheelSum = 0;
      wheelSum += delta;
      if (Math.abs(wheelSum) >= 32) {
        wheelUsed = true;
        step(Math.sign(wheelSum));
      }
    },
    { passive: false },
  );
  let touch = null;
  document.addEventListener(
    "touchstart",
    (e) => {
      if (
        freeInput(e) ||
        e.touches.length !== 1 ||
        e.target.closest("button,a,dialog,summary") ||
        (visualViewport?.scale || 1) > 1.02
      ) {
        touch = null;
        return;
      }
      const t = e.touches[0],
        el = e.target.closest(".flow,#garage");
      touch = {
        x: t.clientX,
        y: t.clientY,
        up: canScroll(el, 1),
        down: canScroll(el, -1),
      };
    },
    { passive: true },
  );
  document.addEventListener("touchcancel", () => (touch = null), {
    passive: true,
  });
  document.addEventListener(
    "touchend",
    (e) => {
      if (!touch || e.touches.length) return;
      const t = e.changedTouches[0],
        dx = touch.x - t.clientX,
        dy = touch.y - t.clientY,
        h = Math.abs(dx) > Math.abs(dy) * 1.15;
      const delta = h ? dx : dy,
        scroll = !h && (delta > 0 ? touch.up : touch.down);
      touch = null;
      if (Math.abs(delta) < 42) return;
      lastTouch = performance.now();
      if (!scroll) step(Math.sign(delta));
    },
    { passive: true },
  );
  function locationState() {
    closeModals();
    const h = location.hash.slice(1);
    const paintAt = /^livery-p(\d{2})$/.exec(h);
    if (paintAt && valid(Number(paintAt[1]))) {
      showGarage(false, Number(paintAt[1]));
      return;
    }
    if (h === "garage") {
      showGarage(false);
      return;
    }
    if (h === "collection") {
      showCollection(false);
      return;
    }
    if (h === "paused" && saved.started) {
      current = saved.cursor;
      showRest(false);
      return;
    }
    const n = /^p\d{1,2}$/.test(h) ? Number(h.slice(1)) : legacy[h];
    if (valid(n)) {
      openPage(n, {
        write: false,
        scroll: saved.offsets[n] ?? (saved.cursor === n ? saved.scroll : 0),
      });
      return;
    }
    if (saved.finished) {
      showCollection(false);
      return;
    }
    if (saved.paused) {
      current = saved.cursor;
      showRest(false);
      return;
    }
    if (saved.started) resume(false);
    else showGarage(false);
  }
  window.addEventListener("hashchange", locationState);
  window.addEventListener("pagehide", remember);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) remember();
  });
  locationState();
})();
