/* The film and its closing diagram share one arc-length-parametrised centreline.
 * Screen y increases downwards. The data runs clockwise from Hamilton Straight. */
window.createLapCamera = function ({
  width: w,
  height: h,
  gate,
  finish,
  dock,
  entryY,
  reduced,
}) {
  const lap = window.SilverstoneLap,
    unit = (finish - gate) / lap.length;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const mobile = w < 650;
  // Establish the pit straight, sweep round the infield, then track the long
  // reverse angle through the middle of the lap. Cameras ease between bearings.
  const bearings = [
    [0, 0],
    [0.095, -12],
    [0.18, -28],
    [0.25, -57],
    [0.32, -142],
    [0.39, -170],
    [0.45, -155],
    [0.53, -82],
    [0.6, 9],
    [0.7, 29],
    [0.79, 12],
    [0.88, -27],
    [0.96, -12],
    [1, 0],
  ];
  function shotAt(t) {
    const i = bearings.findIndex((p) => p[0] >= t);
    if (i <= 0) return 0;
    const a = bearings[i - 1],
      b = bearings[i];
    return (mix(a[1], b[1], ease((t - a[0]) / (b[0] - a[0]))) * Math.PI) / 180;
  }
  const finalAngle = 0.44,
    fc = Math.cos(finalAngle),
    fs = Math.sin(finalAngle);
  const map = lap.points.map((p) => ({
    x: fc * p.x - fs * p.y,
    y: fs * p.x + fc * p.y,
  }));
  const xs = map.map((p) => p.x),
    ys = map.map((p) => p.y);
  const x0 = Math.min(...xs),
    x1 = Math.max(...xs),
    y0 = Math.min(...ys),
    y1 = Math.max(...ys);
  const plot = mobile
    ? { x: 0.5 * w, y: 0.32 * h, w: 0.86 * w, h: 0.37 * h }
    : { x: 0.69 * w, y: 0.49 * h, w: 0.51 * w, h: 0.62 * h };
  const fit = Math.min(plot.w / (x1 - x0), plot.h / (y1 - y0));
  const gateScreen = {
    x: plot.x - ((x0 + x1) * fit) / 2,
    y: plot.y - ((y0 + y1) * fit) / 2,
  };
  const entryHeight = entryY(gate);
  function world(d) {
    if (d < gate) return { x: d - gate, y: entryY(d) - entryHeight };
    if (d > finish) return { x: d - finish, y: 0 };
    const p = lap.point((d - gate) / unit);
    return { x: p.x * unit, y: p.y * unit };
  }
  const stations = lap.distances.map((d) => gate + d * unit);
  const vertices = lap.points.map((p) => ({ x: p.x * unit, y: p.y * unit }));
  function frame(distance, anchor, reveal) {
    const t = clamp((distance - gate) / (finish - gate), 0, 1),
      d = t * lap.length;
    const shot = reduced ? 0 : shotAt(t);
    const travel = distance < gate || reduced ? 0 : lap.heading(d, 42);
    const localAngle = shot - travel;
    const turn = Math.atan2(
      Math.sin(finalAngle - localAngle),
      Math.cos(finalAngle - localAngle),
    );
    const angle = localAngle + turn * reveal,
      c = Math.cos(angle),
      s = Math.sin(angle);
    const zoom = Math.exp(Math.log(fit / unit) * reveal),
      eye = world(distance);
    const cs = Math.cos(shot),
      sn = Math.sin(shot);
    const ax = mix(w / 2 + (anchor - w / 2) * cs, gateScreen.x, reveal);
    const ay = mix(
      h * 0.5 + (entryY(distance) - h * 0.5) * cs,
      gateScreen.y,
      reveal,
    );
    function project(p) {
      const dx = (p.x - eye.x) * zoom,
        dy = (p.y - eye.y) * zoom;
      return { x: ax + c * dx - s * dy, y: ay + s * dx + c * dy };
    }
    const at = (d) => project(world(d));
    // Pin each two-lane photographic spread to one station. Move its centre
    // through the shot, leaving the photograph, title and caption upright
    // and in their authored positions relative to one another.
    function plate(d, y, station) {
      const margin = w * (mobile ? 0.045 : 0.15);
      const readingLine = distance - anchor + margin;
      const delta = station - readingLine;
      const landscape = h / w;
      const lift = sn * delta * clamp(landscape, 0.72, 1.45);
      const real = at(station);
      const correction =
        0.12 *
        clamp(real.y - (ay + (station - distance) * sn), -h * 0.32, h * 0.32);
      return {
        x: margin + d - station + delta * cs,
        y: y + lift + correction,
      };
    }
    function bearing(d) {
      const a = at(d - 1),
        b = at(d + 1);
      return Math.atan2(b.y - a.y, b.x - a.x);
    }
    // Stroke the same projected vertices in close-up and in the final pullback.
    function path(ctx, from, to) {
      if (to <= from) return;
      let p = at(from);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      if (from < gate) {
        for (let d = from + 12; d < Math.min(gate, to); d += 12) {
          p = at(d);
          ctx.lineTo(p.x, p.y);
        }
      }
      for (let i = 0; i < stations.length; i++) {
        if (stations[i] <= from) continue;
        if (stations[i] >= to) break;
        p = project(vertices[i]);
        ctx.lineTo(p.x, p.y);
      }
      p = at(to);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    }
    function distanceAt(x, y) {
      return distance + ((x - ax) * cs + (y - ay) * sn) / zoom;
    }
    return {
      t,
      distance,
      reveal,
      zoom,
      ax,
      ay,
      cs,
      sn,
      at,
      bearing,
      path,
      plate,
      distanceAt,
    };
  }
  return { frame, gate, finish, dock };
};
