(() => {
  "use strict";

  const dialog = document.querySelector("[data-photo-dialog]");
  if (typeof dialog?.showModal !== "function") return;
  dialog.innerHTML = `
    <div class="photo-dialog-inner">
      <button aria-label="Close photo" autofocus class="photo-close" data-photo-close type="button">
        <span class="icon icon--close" aria-hidden="true"></span>
      </button>
      <div class="photo-stage">
        <img alt="" draggable="false" hidden>
        <button aria-label="Previous photo" class="photo-turn photo-turn--previous" data-photo-step="-1" hidden type="button">
          <span class="photo-turn-mark" aria-hidden="true"><i class="icon icon--back"></i></span>
        </button>
        <button aria-label="Next photo" class="photo-turn photo-turn--next" data-photo-step="1" hidden type="button">
          <span class="photo-turn-mark" aria-hidden="true"><i class="icon icon--next"></i></span>
        </button>
        <p class="photo-status" hidden role="status"></p>
      </div>
      <div class="photo-dialog-caption">
        <p id="photo-title"></p>
        <button type="button" hidden data-photo-source></button>
        <output aria-label="Photo position" aria-live="polite" class="photo-count" hidden></output>
      </div>
    </div>`;

  const stage = dialog.querySelector(".photo-stage");
  const status = dialog.querySelector(".photo-status");
  const caption = dialog.querySelector("#photo-title");
  const origin = dialog.querySelector("[data-photo-source]");
  const close = dialog.querySelector("[data-photo-close]");
  const previous = stage.querySelector('[data-photo-step="-1"]');
  const next = stage.querySelector('[data-photo-step="1"]');
  const counter = dialog.querySelector(".photo-count");
  const decodedPhotos = new Map();
  const historyKey = "seasonPhotos";
  let dialogPhoto = stage.querySelector("img");
  let previousFocus;
  let queue = [];
  let selected = -1;
  let request = 0;
  let closing = false;

  function showStatus(message = "") {
    status.textContent = message;
    status.hidden = !message;
  }

  function loadPhoto(url) {
    const existing = decodedPhotos.get(url);
    if (existing) return existing;
    const image = new Image();
    image.draggable = false;
    image.src = url;
    const decoded = image.decode().then(() => image, error => {
      if (decodedPhotos.get(url) === decoded) decodedPhotos.delete(url);
      throw error;
    });
    decodedPhotos.set(url, decoded);
    return decoded;
  }

  function preloadNeighbors(index) {
    const neighbors = [queue[index - 1]?.src, queue[index + 1]?.src].filter(Boolean);
    const nearby = new Set([queue[index].src, queue[index].thumb, ...neighbors]);
    for (const url of decodedPhotos.keys()) {
      if (!nearby.has(url)) decodedPhotos.delete(url);
    }
    for (const url of neighbors) loadPhoto(url).catch(() => {});
  }

  function resetViewer() {
    request++;
    selected = -1;
    decodedPhotos.clear();
    dialogPhoto.hidden = true;
    dialogPhoto.removeAttribute("src");
    origin.hidden = counter.hidden = previous.hidden = next.hidden = true;
    caption.textContent = "";
    stage.style.removeProperty("--photo-ratio");
    showStatus();
  }

  async function viewPhoto(index) {
    const item = queue[index];
    if (!item || index === selected) return;
    selected = index;
    const pending = ++request;
    const focused = document.activeElement;
    previous.hidden = index === 0;
    next.hidden = index === queue.length - 1;
    if (focused === previous && previous.hidden) (next.hidden ? close : next).focus({ preventScroll: true });
    if (focused === next && next.hidden) (previous.hidden ? close : previous).focus({ preventScroll: true });
    showStatus();
    const loading = setTimeout(() => {
      if (pending === request) showStatus("Loading photo…");
    }, 170);

    let ready;
    try {
      ready = await loadPhoto(item.src);
    } catch {
      if (pending === request && item.thumb && item.thumb !== item.src) {
        ready = await loadPhoto(item.thumb).catch(() => null);
      }
    } finally {
      clearTimeout(loading);
    }
    if (!dialog.open || pending !== request) return;
    if (!ready) {
      showStatus("Photo unavailable");
      return;
    }

    ready.alt = item.alt;
    if (ready !== dialogPhoto) dialogPhoto.replaceWith(ready);
    dialogPhoto = ready;
    stage.style.setProperty("--photo-ratio", ready.naturalWidth / ready.naturalHeight);
    caption.textContent = item.caption || item.alt;
    if (item.source) {
      origin.dataset.sourceUrl = item.source;
      origin.textContent = item.credit ? "Source · " + item.credit : "Source";
    }
    origin.hidden = !item.source;
    counter.hidden = queue.length <= 1;
    counter.value = `${index + 1} / ${queue.length}`;
    showStatus();
    preloadNeighbors(index);
  }

  function present(entry) {
    if (!entry?.photos?.[entry.index]) return;
    document.querySelector("#radio audio")?.pause();
    resetViewer();
    queue = entry.photos;
    if (!dialog.open) dialog.showModal();
    viewPhoto(entry.index);
  }

  function open(photos, index, trigger) {
    if (!photos[index] || dialog.open) return;
    previousFocus = trigger;
    const entry = { photos, index };
    history.pushState({ ...history.state, [historyKey]: entry }, "");
    present(entry);
  }

  function step(offset) {
    const index = selected + offset;
    const entry = history.state?.[historyKey];
    if (closing || !queue[index] || !entry) return;
    history.replaceState({ ...history.state, [historyKey]: { ...entry, index } }, "");
    viewPhoto(index);
  }

  function closeViewer() {
    if (closing) return;
    if (!history.state?.[historyKey]) {
      dialog.close();
      return;
    }
    closing = true;
    history.back();
  }

  function fromHistory() {
    closing = false;
    const entry = history.state?.[historyKey];
    // Closing a source above the viewer should not reload the same photograph.
    if (dialog.open && entry && selected === entry.index && queue[selected]?.src === entry.photos[selected]?.src) return;
    if (entry) present(entry);
    else if (dialog.open) {
      dialog.close();
      // The deferred close event can fire after the next control has received focus.
      if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
      previousFocus = null;
    }
  }

  document.addEventListener("click", event => {
    const link = event.target.closest("[data-photo]");
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey ||
        event.ctrlKey || event.shiftKey || event.altKey) return;
    const group = link.closest("[data-lightbox-group]");
    const links = group ? [...group.querySelectorAll("[data-photo]")] : [link];
    event.preventDefault();
    open(links.map(a => {
      const image = a.querySelector("img");
      const figure = a.parentElement;
      const label = figure.querySelector(".caption-text") ?? figure.querySelector("figcaption");
      return {
        src: a.href, thumb: image.src, alt: image.alt, caption: label?.textContent,
        source: a.dataset.source, credit: a.dataset.credit,
      };
    }), links.indexOf(link), link);
  });
  previous.addEventListener("click", () => step(-1));
  next.addEventListener("click", () => step(1));
  close.addEventListener("click", closeViewer);
  dialog.addEventListener("cancel", event => {
    event.preventDefault();
    closeViewer();
  });
  dialog.addEventListener("click", event => {
    if (event.target === dialog) closeViewer();
  });
  dialog.addEventListener("keydown", event => {
    if (event.altKey || event.ctrlKey || event.metaKey || queue.length < 2) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      step(event.key === "ArrowLeft" ? -1 : 1);
    }
  });
  dialog.addEventListener("close", () => {
    if (dialog.open) return;
    resetViewer();
    queue = [];
  });
  window.addEventListener("popstate", fromHistory);
  document.addEventListener("DOMContentLoaded", fromHistory, { once: true });
  window.SeasonPhotos = { open };
})();
