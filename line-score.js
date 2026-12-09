/* Distances are measured in units of the editorial grid. Each object has its own position. */
window.RacingScore = (() => {
  const marks = [];
  const items = [];
  const fields = [];
  function mark(x, page, name) {
    marks.push({ x, page, name });
  }
  function field(x, paper, ink, accent) {
    fields.push({ x, paper, ink, accent });
  }
  function photo(x, page, index, lane, size, height, caption = "") {
    items.push({ kind: "photo", x, page, index, lane, size, height, caption });
  }
  function words(x, page, lane, size, title, label, text = "", style = "") {
    items.push({
      kind: "words",
      x,
      page,
      lane,
      size,
      title,
      label,
      text,
      style,
    });
  }
  const book = window.SeasonBook;
  const page = (n) => book[n - 1];
  field(-10, "#1d2328", "#f1f0e8", "#e45454");
  field(-0.015, "#e6e7e2", "#161a1d", "#a1242d");
  mark(0, 3, "Barcelona");
  items.push({ kind: "date", x: 0.055, page: 3, title: "January" });
  items.push({ kind: "date", x: 1.32, page: 4, title: "February" });
  words(
    0,
    3,
    "lower",
    0.72,
    "Before the lights.",
    "Barcelona  /  26–30 January",
    page(3).body[0],
    "opening",
  );
  photo(0.06, 3, 0, "upper", 1.22, 0.47);
  mark(1.35, 4, "Bahrain");
  photo(1.32, 4, 0, "lower", 0.48, 0.33, "11–13 February");
  words(
    1.36,
    4,
    "upper",
    0.7,
    "Six days in the desert.",
    "Bahrain testing",
    "",
    "essay",
  );
  photo(2.18, 4, 1, "upper", 0.5, 0.34, "18–20 February");
  words(2.0, 4, "lower", 0.53, "", "", page(4).body[0]);
  field(2.67, "#18282c", "#f0eee5", "#b9dbcc");
  mark(2.77, 8, "The promise");
  words(
    2.78,
    8,
    "upper",
    1.06,
    "The promise",
    "Act I  /  March – June",
    "",
    "act",
  );
  photo(2.85, 8, 0, "lower", 0.36, 0.37);
  mark(3.9, 9, "Melbourne");
  photo(3.35, 9, 0, "lower", 0.96, 0.31);
  words(
    3.93,
    9,
    "upper",
    0.86,
    "Love at first light",
    "01  /  Australian Grand Prix",
    "",
    "race",
  );
  photo(4.48, 9, 1, "lower", 0.66, 0.36);
  mark(5.29, 10, "Melbourne radio");
  words(
    5.29,
    10,
    "lower",
    0.86,
    page(10).quotes[0],
    "George Russell  /  Melbourne radio",
    "",
    "voice",
  );
  photo(5.29, 10, 0, "upper", 0.46, 0.39);
  // A compact engineering insert sits between the Bahrain photographs and Act I.
  const insertLength = 2.38;
  for (const set of [marks, items, fields])
    for (const entry of set) if (entry.x >= 2.67) entry.x += insertLength;
  field(2.68, "#e7dfd0", "#24282a", "#884a34");
  mark(2.76, 5, "Hybrid power");
  words(
    2.76,
    5,
    "upper",
    0.57,
    page(5).title,
    "Engineering notebook  /  I",
    "",
    "study",
  );
  photo(2.76, 5, 0, "lower", 0.62, 0.34);
  mark(3.45, 6, "Front wing");
  photo(3.47, 6, 0, "upper", 0.63, 0.33);
  words(
    3.46,
    6,
    "lower",
    0.7,
    page(6).title,
    "Engineering notebook  /  II",
    "",
    "study",
  );
  mark(4.18, 7, "Rear wing");
  photo(4.37, 7, 0, "lower", 0.55, 0.27);
  words(4.27, 7, "upper", 0.46, page(7).title, "Notebook III", "", "study");
  let x = 9.04;
  const lower = "lower",
    upper = "upper";
  const firstSentence = (text) =>
    (text || "").match(/^.*?[.!?](?:[”’]|(?=\s|$))/)?.[0] || text || "";
  const lastSentence = (text) =>
    (text || "").match(/(?:^|(?<=[.!?])\s+)([^.!?]+[.!?][”’]?)$/)?.[1] || "";
  function race(n, city, shape, fragment, finish) {
    const p = page(n);
    mark(x, n, city);
    const label = String(p.round).padStart(2, "0") + "  /  " + p.race;
    const caption = finish || p.podium[0] + "  ·  P1";
    if (shape === "portrait") {
      photo(x, n, 0, upper, 0.52, 0.4);
      words(x + 0.02, n, lower, 0.83, p.title, label, fragment, "race");
      photo(x + 0.66, n, 1, upper, 0.7, 0.31, caption);
      x += 1.53;
    } else if (shape === "line") {
      photo(x, n, 0, upper, 1.12, 0.47);
      words(x + 0.01, n, lower, 0.91, p.title, label, fragment, "race");
      x += 1.2;
    } else if (shape === "inside") {
      words(x, n, upper, 0.83, p.title, label, fragment, "race");
      photo(x + 0.06, n, 1, lower, 0.87, 0.34, caption);
      x += 1.08;
    } else {
      photo(x, n, 0, lower, 0.75, 0.46);
      words(x + 0.1, n, upper, 0.83, p.title, label, fragment, "race");
      photo(x + 0.85, n, 1, lower, 0.35, 0.24);
      x += 1.34;
    }
  }
  function essay(n, shape, width, fragment) {
    const p = page(n),
      above = shape === "under",
      label = p.kicker || p.chapter;
    mark(x, n, p.title.replace(/[.]$/, ""));
    words(
      x + 0.01,
      n,
      above ? upper : lower,
      width,
      p.title,
      label,
      fragment,
      shape === "voice" ? "voice" : "essay",
    );
    photo(
      x + 0.04,
      n,
      0,
      above ? lower : upper,
      width * 0.93,
      shape === "voice" ? 0.41 : 0.34,
    );
    x += width + 0.23;
  }
  function act(n, paper, ink, accent) {
    const p = page(n);
    field(x - 0.12, paper, ink, accent);
    mark(x, n, p.title);
    words(x, n, upper, 1.06, p.title, p.kicker, "", "act");
    photo(x + 0.04, n, 0, lower, 0.72, 0.37);
    words(x + 0.77, n, lower, 0.49, "", "", firstSentence(p.body[0]));
    x += 1.37;
  }
  const excerpt = (n) => firstSentence(page(n).body[0]);
  race(11, "Shanghai", "portrait", lastSentence(page(11).body[0]));
  race(12, "Suzuka", "inside", lastSentence(page(12).body[0]));
  field(x - 0.08, "#e9e8df", "#23282a", "#8c2f36");
  essay(13, "under", 1.0, "Five weeks passed between Suzuka and Miami.");
  race(14, "Miami", "line", excerpt(14));
  race(15, "Montréal", "outside", excerpt(15));
  race(16, "Monaco", "portrait", lastSentence(page(16).body[0]));
  act(17, "#601d26", "#f6ece4", "#f2b6a7");
  race(18, "Barcelona", "portrait", lastSentence(page(18).body[0]));
  race(19, "Spielberg", "inside", lastSentence(page(19).body[0]));
  race(20, "Silverstone", "portrait", lastSentence(page(20).body[0]));
  mark(x, 21, "Scarlet moments");
  photo(x, 21, 0, upper, 0.74, 0.36);
  words(
    x,
    21,
    lower,
    0.72,
    page(21).title,
    "Ferrari",
    page(21).body[0],
    "essay",
  );
  photo(x + 0.83, 21, 1, lower, 0.38, 0.35);
  x += 1.33;
  field(x - 0.07, "#e8e7df", "#1f2728", "#805443");
  race(22, "Spa", "line", lastSentence(page(22).body[0]));
  race(23, "Budapest", "outside", lastSentence(page(23).body[0]));
  act(24, "#222a36", "#edece7", "#c7ccd9");
  race(25, "Zandvoort", "inside", lastSentence(page(25).body[0]));
  race(26, "Monza", "portrait", "Home victory, from nineteenth to first.");
  race(27, "Madrid", "line", lastSentence(page(27).body[0]));
  field(x - 0.08, "#d8e0df", "#162627", "#793a31");
  race(28, "Baku", "portrait", lastSentence(page(28).body[0]));
  race(29, "Sepang", "inside", lastSentence(page(29).body[0]));
  race(30, "Singapore", "line", lastSentence(page(30).body[0]));
  race(31, "Austin", "portrait", lastSentence(page(31).body[0]));
  mark(x, 32, "The Macarena effect");
  words(x, 32, upper, 0.86, page(32).title, page(32).kicker, "", "study");
  photo(x, 32, 0, lower, 0.64, 0.29);
  photo(x + 1.03, 32, 2, upper, 0.55, 0.29);
  x += 1.7;
  act(33, "#252622", "#f5f0e4", "#e1b5a9");
  mark(x, 34, "Mexico City");
  photo(x, 34, 0, upper, 1.18, 0.48);
  words(
    x,
    34,
    lower,
    0.78,
    page(34).title,
    "19  /  Mexico City Grand Prix",
    "Max won the race; Kimi won the world.",
    "race",
  );
  words(
    x + 0.92,
    34,
    lower,
    0.5,
    "20 years, 68 days",
    "Kimi Antonelli  /  World champion",
    "",
    "stat",
  );
  x += 1.52;
  words(
    x,
    34,
    upper,
    0.8,
    page(34).quotes[0],
    page(34).attribution,
    "",
    "voice",
  );
  photo(x + 0.04, 34, 1, lower, 0.73, 0.35);
  x += 0.97;
  field(x - 0.08, "#e1e3df", "#1b2529", "#733638");
  race(35, "São Paulo", "inside", lastSentence(page(35).body[0]));
  essay(36, "above", 0.91, lastSentence(page(36).body[0]));
  field(x - 0.08, "#292229", "#f5edf0", "#d6adc7");
  race(37, "Las Vegas", "line", lastSentence(page(37).body[0]));
  essay(38, "under", 0.89, page(38).quotes[0]);
  mark(x, 39, "After the flag");
  photo(x, 39, 0, upper, 0.42, 0.36);
  photo(x + 0.54, 39, 1, lower, 0.43, 0.34);
  words(x, 39, lower, 0.49, page(39).title, "Las Vegas", "", "essay");
  x += 1.12;
  field(x - 0.08, "#75262c", "#f7ece2", "#ffc5b3");
  mark(x, 40, "Red on red");
  words(x, 40, upper, 1.05, page(40).title, "Ferrari", "", "act");
  photo(x, 40, 0, lower, 0.37, 0.32, "Shanghai");
  photo(x + 0.43, 40, 1, lower, 0.37, 0.34, "Mexico City");
  photo(x + 0.86, 40, 2, lower, 0.37, 0.32, "Las Vegas");
  words(
    x + 1.14,
    40,
    upper,
    0.78,
    page(40).quotes[0],
    "Lewis Hamilton  /  Mexico City radio",
    "",
    "voice",
  );
  x += 1.96;
  field(x - 0.08, "#e9e6df", "#252829", "#913a3e");
  race(41, "Lusail", "portrait", lastSentence(page(41).body[0]));
  essay(42, "voice", 0.96, page(42).body[0]);
  field(x - 0.08, "#172128", "#f0eee5", "#b9d1d9");
  mark(x, 43, "The comeback");
  words(x, 43, upper, 0.94, page(43).title, "Max Verstappen", "", "act");
  photo(x, 43, 0, lower, 0.64, 0.32);
  words(x + 0.78, 43, lower, 0.55, "", "", page(43).body[0]);
  x += 1.47;
  race(44, "Abu Dhabi", "line", "One lap from the flag, the lead changed.");
  essay(45, "under", 1.02, page(45).quotes[0]);
  mark(x, 46, "The final radio");
  photo(x, 46, 0, upper, 0.55, 0.41);
  words(
    x + 0.08,
    46,
    lower,
    1.04,
    page(46).quotes[0],
    page(46).kicker,
    "",
    "voice",
  );
  words(x + 0.65, 46, upper, 0.55, "", "", page(46).body[0]);
  x += 1.34;
  field(x - 0.08, "#dfe2de", "#1b2627", "#8a3139");
  essay(47, "under", 0.97, page(47).body[0]);
  mark(x, 48, "The margins of glory");
  words(x, 48, upper, 1.1, page(48).title, "Abu Dhabi", "", "essay");
  photo(x, 48, 0, lower, 0.33, 0.31);
  photo(x + 0.38, 48, 1, lower, 0.33, 0.34);
  photo(x + 0.76, 48, 2, lower, 0.33, 0.31);
  x += 1.25;
  field(x - 0.1, "#171e22", "#f6f3e9", "#e77b73");
  mark(x, 49, "Until the next lights out");
  photo(x, 49, 0, upper, 0.78, 0.35);
  words(
    x + 0.03,
    49,
    lower,
    0.92,
    page(49).title,
    "Roger Gong  /  December",
    page(49).body[0],
    "end",
  );
  const end = x + 0.57;
  for (const set of [marks, items, fields]) set.sort((a, b) => a.x - b.x);
  // Heights frame each passage. The extra apexes set the approach and exit of selected corners.
  const heights = {
    3: 0.61,
    4: 0.5,
    5: 0.44,
    6: 0.6,
    7: 0.46,
    8: 0.42,
    9: 0.48,
    10: 0.61,
    11: 0.53,
    12: 0.62,
    13: 0.45,
    14: 0.58,
    15: 0.4,
    16: 0.61,
    17: 0.43,
    18: 0.6,
    19: 0.42,
    20: 0.61,
    21: 0.59,
    22: 0.6,
    23: 0.44,
    24: 0.54,
    25: 0.42,
    26: 0.6,
    27: 0.61,
    28: 0.59,
    29: 0.41,
    30: 0.6,
    31: 0.61,
    32: 0.47,
    33: 0.4,
    34: 0.64,
    35: 0.43,
    36: 0.6,
    37: 0.6,
    38: 0.45,
    39: 0.59,
    40: 0.43,
    41: 0.58,
    42: 0.63,
    43: 0.44,
    44: 0.62,
    45: 0.43,
    46: 0.59,
    47: 0.43,
    48: 0.54,
    49: 0.53,
  };
  const bends = marks.map((m) => ({
    x: m.x + 0.25,
    height: heights[m.page] ?? 0.53,
  }));
  const corners = [
    // Page, distance from the passage, apex height, kerb side.
    [3, 0.93, 0.49, -1],
    [4, 0.55, 0.62, 1],
    [8, 0.82, 0.57, 1],
    [14, 0.88, 0.45, -1],
    [17, 0.96, 0.57, 1],
    [22, 0.83, 0.45, -1],
    [24, 0.91, 0.43, -1],
    [28, 0.98, 0.47, -1],
    [33, 0.86, 0.53, 1],
    [34, 1.27, 0.51, -1],
    [40, 0.9, 0.56, 1],
    [43, 0.88, 0.56, 1],
    [44, 0.81, 0.49, -1],
  ].map(([page, distance, height, side]) => ({
    x: marks.find((m) => m.page === page).x + distance,
    height,
    side,
  }));
  bends.push(...corners);
  bends.sort((a, b) => a.x - b.x);
  // The extra kerbs dress turning points already used by the vehicle and the page layout.
  const kerbs = corners.map(({ x, side }) => ({ x, side, style: "stripe" }));
  for (const [page, style] of [
    [6, "clip"],
    [11, "exit"],
    [16, "clip"],
    [19, "exit"],
    [27, "clip"],
    [31, "exit"],
    [35, "clip"],
    [38, "exit"],
    [46, "clip"],
  ]) {
    const x = marks.find((m) => m.page === page).x + 0.25;
    const index = bends.findIndex((bend) => bend.x === x);
    const side = Math.sign(bends[index].height - bends[index - 1].height);
    kerbs.push({ x, side, style });
  }
  // Photographic counterpoints from the event albums. Offsets are in the same units
  // as the passage marks; the original foreground plates keep their own timing.
  const impressions = [
    [4, "editorial/audi-2254", "horizon", 0.05],
    [8, "p10-1", "figure", 0],
    [11, "editorial/audi-4842", "detail", 0.68],
    [12, "p12-1", "horizon", 0.14],
    [14, "p14-2", "figure", 0.48],
    [17, "p18-1", "figure", 0],
    [19, "editorial/audi-12287", "horizon", 0.02],
    [22, "editorial/audi-14800", "horizon low", 0.18],
    [24, "p43-1", "ensemble", 0],
    [27, "p27-2", "figure low", 0.06],
    [29, "p29-1", "horizon", 0],
    [31, "editorial/audi-21786", "detail", 0.64],
    [33, "p34-1", "ensemble", 0],
    [35, "p35-1", "horizon", 0.09],
    [37, "editorial/audi-22074", "figure low", 0.16],
    [40, "p40-1", "ensemble", 0],
    [41, "editorial/audi-22079", "detail", 0.62],
    [43, "p46-1", "figure", 0],
    [45, "editorial/audi-22111", "horizon", 0.23],
    [48, "editorial/audi-22114", "horizon", 0.1],
    // Small photographic details are registered to the gaps between facing plates.
    [10, "details/melbourne-visor", "spot visor", 0.82],
    [16, "details/monaco-balconies", "spot terraces", -0.24],
    [16, "details/monaco-corner", "spot street", 0.46],
    [20, "details/silverstone-leclerc", "spot bottle", 1.045],
    [21, "details/ferrari-service", "spot crew", -0.15],
    [26, "details/zandvoort-wheel", "spot wheel", -0.17],
    [26, "details/monza-braking", "spot marker", 0.47],
    [49, "details/yas-trophy", "spot trophy", 0.94],
  ].map(([page, file, composition, offset]) => ({
    x: marks.find((m) => m.page === page).x + offset,
    src: "assets/photos/" + file + ".webp",
    composition,
  }));
  return { marks, items, fields, end, bends, kerbs, impressions };
})();
