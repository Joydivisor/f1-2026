/* The dots in the five lamps and the image are the same samples of the cover photograph. */
(() => {
  "use strict";
  const pit = document.querySelector("#pit");
  const canvas = document.querySelector("#portrait-grain");
  const context = canvas.getContext("2d");
  const title = document.querySelector("#title");
  const footer = pit.querySelector(".cover-foot");
  const rows = Array.from(title.querySelectorAll(".title-row"));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const plate = window.CoverPlate;
  const samples = atob(plate.samples);
  const lightsOut = 1750,
    lastFrame = 4820;
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const ease = (v) => {
    v = clamp(v);
    return v * v * (3 - 2 * v);
  };
  const blend = (a, b, t) => a + (b - a) * t;
  const colors = plate.palette.map((hex) =>
    [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)),
  );
  let seed = 314159;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  // Retain the order within a colour for efficient canvas painting. All geometry is local to the cover.
  const groups = colors.map(() => []);
  for (let i = 0; i < samples.length; i++) {
    const colour = samples.charCodeAt(i),
      light = i % 5;
    const angle = random() * Math.PI * 2,
      radius = Math.sqrt(random());
    groups[colour].push({
      u: ((i % plate.width) + 0.22 + 0.56 * random()) / plate.width,
      v: (Math.floor(i / plate.width) + 0.22 + 0.56 * random()) / plate.height,
      light,
      dx: Math.cos(angle) * radius,
      dy: Math.sin(angle) * radius,
      lag: random(),
      weight: random(),
      spin: random() - 0.5,
    });
  }
  let width = 0,
    height = 0,
    rect,
    letters,
    small,
    frame = 0,
    startTime = null,
    time = lastFrame,
    visible = true;
  let aim = null,
    pose = null,
    skip = null;
  const signal = {};
  let visibleGroups = [];
  function layout() {
    width = pit.clientWidth;
    height = pit.clientHeight;
    if (!width || !height) return;
    small = width <= 650;
    // Fill every edge with one continuous photographic field. Keep the face and raised arm
    // in view as the same original composition is reframed for landscape and portrait.
    const landscape = width > height;
    const coverScale =
      Math.max(width / 1866, height / 2261) * (landscape ? 1.1 : 1);
    const w = 1866 * coverScale,
      h = 2261 * coverScale;
    rect = {
      x: (width - w) * (landscape ? 0.035 : 0.48),
      y: (height - h) * 0.47,
      w,
      h,
    };
    const cell = w / plate.width;
    visibleGroups = groups.map((group) =>
      group.filter((dot) => {
        const x = rect.x + dot.u * w,
          y = rect.y + dot.v * h;
        return (
          x >= -cell && x <= width + cell && y >= -cell && y <= height + cell
        );
      }),
    );
    const coverBox = pit.getBoundingClientRect();
    const titleBox = title.getBoundingClientRect();
    letters = {
      x: titleBox.left - coverBox.left,
      y: titleBox.top - coverBox.top,
      w: Math.max(1, titleBox.width),
      h: titleBox.height,
    };
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context?.setTransform(ratio, 0, 0, ratio, 0, 0);
    signal.pitch = Math.min(width * 0.125, height * 0.137, 111);
    signal.radius = signal.pitch * 0.343;
    signal.y = height * (small ? 0.458 : 0.462);
    schedule();
  }
  function schedule() {
    if (visible && !frame) frame = requestAnimationFrame(draw);
  }
  function lampX(i) {
    return width * 0.5 + (i - 2) * signal.pitch;
  }
  function gantry(t) {
    const fade = 1 - ease((t - lightsOut) / 490);
    if (!fade) return;
    const c = context,
      p = signal.pitch,
      y = signal.y;
    c.globalAlpha = fade;
    const casing = c.createLinearGradient(0, y - p * 0.54, 0, y + p * 0.54);
    casing.addColorStop(0, "#323337");
    casing.addColorStop(0.13, "#202124");
    casing.addColorStop(1, "#101014");
    c.fillStyle = casing;
    c.fillRect(lampX(0) - p * 0.54, y - p * 0.52, p * 5.08, p * 1.04);
    c.fillStyle = "#7d7e8042";
    c.fillRect(lampX(0) - p * 0.54, y - p * 0.52, p * 5.08, 1);
    c.fillStyle = "#67697242";
    c.fillRect(0, y - 1, lampX(0) - p * 0.54, 1);
    c.fillRect(lampX(4) + p * 0.54, y - 1, width, 1);
    for (let i = 0; i < 5; i++) {
      const x = lampX(i),
        r = signal.radius;
      c.beginPath();
      c.fillStyle = "#09090c";
      c.arc(x, y, r + 3, 0, 2 * Math.PI);
      c.fill();
      const power = t >= 120 + i * 270 && t < lightsOut;
      const g = c.createRadialGradient(x, y, 0, x, y, r * (power ? 1.98 : 1));
      g.addColorStop(0, power ? "#ff5f43" : "#232126");
      g.addColorStop(0.49, power ? "#ce302c" : "#1c1a1f");
      g.addColorStop(0.52, power ? "#e344352a" : "#1a181c");
      g.addColorStop(1, power ? "#e5493500" : "#151318");
      c.fillStyle = g;
      c.beginPath();
      c.arc(x, y, r * (power ? 1.98 : 1), 0, 2 * Math.PI);
      c.fill();
    }
    c.globalAlpha = 1;
  }
  function field(t) {
    const c = context;
    c.clearRect(0, 0, width, height);
    gantry(t);
    const tint = ease((t - lightsOut - 95) / 1150);
    const headRadius = signal.radius;
    const cell = rect.w / plate.width;
    const settled = t >= lightsOut + 1870;
    const reach = Math.min(width, height) * 0.18;
    for (let k = 0; k < groups.length; k++) {
      const rgb = colors[k],
        luma = (rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722) / 255;
      const tone = Math.pow(luma, 0.78) * 255;
      const channel = (n) =>
        Math.round(
          blend(
            n === 0 ? 245 : n === 1 ? 89 : 62,
            Math.min(255, 10 + (0.37 * tone + 0.63 * rgb[n]) * 1.23),
            tint,
          ),
        );
      c.fillStyle =
        "rgb(" + channel(0) + " " + channel(1) + " " + channel(2) + ")";
      for (const dot of visibleGroups[k]) {
        const tx = rect.x + dot.u * rect.w,
          ty = rect.y + dot.v * rect.h;
        let x = tx,
          y = ty;
        const foot = ease((ty / height - 0.67) / 0.29);
        const ink =
          (0.77 + 0.23 * ease(tx / width)) *
          (1 - foot * (small ? 0.47 : 0.42 * (1 - ease(tx / width))));
        const bodyAlpha = ink * (0.63 + 0.36 * Math.sqrt(luma));
        const bodySize = Math.max(
          0.85,
          cell * (0.25 + 0.52 * Math.sqrt(luma)) * (0.93 + dot.weight * 0.12),
        );
        let alpha = bodyAlpha,
          size = bodySize;
        if (settled) {
          if (aim) {
            const dx = tx - aim.x,
              dy = ty - aim.y;
            const strength = clamp(1 - (dx * dx + dy * dy) / (reach * reach));
            x += dx * strength * 0.083;
            y += dy * strength * 0.083;
            alpha = Math.min(1, alpha + strength * 0.24);
            size *= 1 + strength * 0.14;
          }
        } else {
          const sx = lampX(dot.light) + dot.dx * headRadius,
            sy = signal.y + dot.dy * headRadius;
          const u = clamp(
            (t - lightsOut - dot.lag * 95) / (1230 + dot.lag * 540),
          );
          const sweep = ease(u),
            arc = Math.sin(Math.PI * u),
            spread = (1 - Math.pow(1 - u, 3)) * (1 - sweep);
          x =
            blend(sx, tx, sweep) +
            spread * (dot.dx * 0.52 + dot.spin * 0.28) * width +
            arc * (dot.light - 2) * width * 0.027;
          y =
            blend(sy, ty, sweep) +
            spread * (dot.dy * 0.58 - dot.dx * 0.1) * height -
            arc * (0.09 + 0.1 * dot.weight) * height;
          if (t < lightsOut) {
            alpha =
              t >= 120 + dot.light * 270 ? 0.38 + 0.42 * dot.weight : 0.042;
            size = Math.max(0.5, headRadius * 0.027);
          } else {
            alpha = blend(0.34 + 0.4 * dot.weight, bodyAlpha, tint);
            size = blend(Math.max(0.75, headRadius * 0.03), bodySize, sweep);
          }
        }
        if (alpha < 0.015) continue;
        c.globalAlpha = alpha;
        c.fillRect(x - size * 0.5, y - size * 0.5, size, size);
      }
    }
    c.globalAlpha = 1;
  }
  const carSize = (w) => Math.min(w * (w <= 650 ? 0.132 : 0.052), 77);
  function parked(w = width, h = height) {
    const compact = w <= 650;
    const unblockedY = footer.offsetTop - carSize(w) * (470 / 1600) - 8;
    return {
      x: w * (compact ? 0.859 : 0.895),
      y: Math.min(h * (compact ? 0.798 : 0.853), unblockedY),
    };
  }
  function choreograph(t) {
    const progress = clamp((t - 2740) / 1700),
      park = parked();
    const cross = ease(progress / 0.7),
      turn = ease((progress - 0.68) / 0.32);
    const sx = letters.x - 32,
      sy = letters.y + letters.h * 0.15;
    const endX = letters.x + letters.w * 1.07,
      endY = letters.y + letters.h * 0.9;
    const x = blend(blend(sx, endX, cross), park.x, turn);
    const y =
      blend(blend(sy, endY, cross), park.y, turn) -
      Math.sin(turn * Math.PI) * height * 0.045;
    const a = Math.atan2(endY - sy, endX - sx);
    pose = {
      x,
      y,
      angle: blend(a, 0, ease((progress - 0.58) / 0.42)),
      alpha: ease(progress / 0.13),
      size: carSize(width),
    };
    // Each edge follows the car's actual sweep. Row masks retain the printed glyph shapes.
    rows.forEach((row, i) => {
      const nose = (blend(sx, endX, cross) - letters.x + 12) / letters.w;
      const delay = i * 0.085;
      const reveal = clamp((nose - delay) / (1.01 - delay));
      const pull = 1 - ease(reveal);
      // The aperture follows the nose while the type moves through it, like printed
      // lines being pulled into register. The four approved outlines stay intact.
      row.style.clipPath =
        "inset(0 " + (100 * (1 - reveal)).toFixed(2) + "% 0 0)";
      row.firstElementChild.style.transform = pull
        ? "translate(" +
          (-9 * pull).toFixed(2) +
          "%," +
          ((41 + i * 6) * pull).toFixed(2) +
          "%)"
        : "";
    });
    const deck = ease((t - 3610) / 780),
      credit = ease((t - 3890) / 650);
    pit.style.setProperty("--deck", String(deck));
    pit.style.setProperty("--controls", String(credit));
    const phase =
      t < lightsOut
        ? "signals"
        : t < 3200
          ? "flight"
          : t < lastFrame
            ? "portrait"
            : "ready";
    if (pit.dataset.phase !== phase) pit.dataset.phase = phase;
    window.dispatchEvent(new Event("season-cover-pose"));
  }
  function draw(now) {
    frame = 0;
    if (!visible || !width || !rect) return;
    if (startTime !== null) {
      time = Math.min(lastFrame, now - startTime);
      choreograph(time);
    } else if (!pose) choreograph(lastFrame);
    if (context) field(time);
    if (startTime !== null && time < lastFrame) schedule();
    else if (startTime !== null) {
      startTime = null;
      skip?.abort();
      pit.classList.remove("exposing");
    }
  }
  function finish() {
    startTime = null;
    time = lastFrame;
    skip?.abort();
    pit.classList.remove("exposing");
    if (rect) choreograph(time);
    schedule();
  }
  function start(replay) {
    const first = document.documentElement.classList.contains("grid-arrival");
    pit.classList.toggle("stipple-fallback", !context);
    layout();
    if (!replay && !first) {
      finish();
      return;
    }
    document.documentElement.classList.remove("grid-arrival");
    if (!context || reduce.matches) {
      finish();
      return;
    }
    try {
      sessionStorage.setItem("rg.racing-line.2026.1.lights", "1");
    } catch {}
    skip?.abort();
    skip = new AbortController();
    pit.classList.add("exposing");
    time = 0;
    startTime = performance.now();
    choreograph(0);
    field(0);
    for (const event of ["wheel", "pointerdown", "keydown", "touchstart"])
      addEventListener(event, finish, {
        capture: true,
        passive: true,
        signal: skip.signal,
      });
    schedule();
  }
  function point(e) {
    if (
      !visible ||
      reduce.matches ||
      startTime !== null ||
      e.pointerType === "touch"
    )
      return;
    const box = pit.getBoundingClientRect();
    aim = { x: e.clientX - box.left, y: e.clientY - box.top };
    schedule();
  }
  document
    .querySelector("#view")
    .addEventListener("pointermove", point, { passive: true });
  document.querySelector("#view").addEventListener("pointerleave", () => {
    aim = null;
    schedule();
  });
  const observer = new ResizeObserver(() => {
    layout();
    if (rect && startTime === null) choreograph(lastFrame);
  });
  observer.observe(pit);
  observer.observe(title);
  observer.observe(footer);
  reduce.addEventListener("change", (event) => {
    if (event.matches) finish();
  });
  window.SeasonCover = {
    start,
    skip: finish,
    getPose: () => pose,
    getDock: parked,
    setVisible(value) {
      if (visible === value) return;
      visible = value;
      if (visible) {
        layout();
        schedule();
      } else if (startTime !== null) finish();
    },
  };
})();
