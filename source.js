(() => {
  "use strict";

  // The book already carries the canonical report URLs and the original bibliography.
  const reports = new Map();
  const titles = new Map();
  for (const page of window.SeasonBook) {
    if (page.round) reports.set(page.urls[0][1], page);
    if (page.n >= 55) {
      for (const [title, url] of page.urls) if (!titles.has(url)) titles.set(url, title);
    }
  }

  // Post-race interviews in the linked reports, separate from the radio calls.
  const reactions = [
    "It was a hell of a fight at the beginning.",
    "I’m speechless. I’m about to cry, to be honest.",
    "I was lucky with the Safety Car to be in the lead.",
    "I didn’t expect Charles to brake that early, so to avoid him I locked up.",
    "I think one lap he locked up and then I went in front and locked up.",
    "It was one of those days where we had incredible pace and it was just coming all so naturally.",
    "we never gave up hope and the team just continued to lift me up.",
    "A lot of hard work from my team to get us back on track.",
    "And today, the feeling was back where it needs to be.",
    "We lost first place with a VSC but then we managed to make our way back.",
    "My pace today was probably some of the best pace I’ve ever had.",
    "Nice to win the final race here in Zandvoort.",
    "I could never have imagined to be here today, but we managed to pull it off.",
    "It’s good to win, but it doesn’t feel as good because I think Lando today deserved to win.",
    "Max almost got me at the line, so that would have been a real shame.",
    "No power, so you have to wait for the power to kick in.",
    "It’s taken a while, but I think this race was very good",
    "It was the result we needed",
    "So I’m very grateful for this moment, and it’s one that will live forever.",
    "Going onto slicks in the wet is always tough, especially when you're pushing for the lead and trying to catch up a little bit.",
    "Really, really surreal and something that I've never seen before in Formula 1 myself",
    "That last stint doing 25s, trying to push a little bit more… the car was just unreal.",
    "on the soft at the end we had a lot of pace so we could go and attack again.",
  ];

  // Short editorial notes for sources whose publishers restrict framing.
  const notes = [
    ["barcelona-shakedown", "Teams compare their first runs with the new cars at the Circuit de Barcelona-Catalunya."],
    ["first-pre-season-test", "Kimi Antonelli put Mercedes on top of the timesheets on the last day of the first Bahrain test."],
    ["leclerc-fastest", "Charles Leclerc led Lando Norris and Max Verstappen as winter testing ended in Bahrain."],
    ["refinements-2026", "The April changes kept 350 kW of electrical deployment in key acceleration zones and reduced it to 250 kW elsewhere."],
    ["f1s-new-era", "The FIA explains how the smaller chassis, movable wings and revised power unit work together."],
    ["/pu-2026", "Honda’s RA626H pairs a turbocharged 1.6-litre V6 with the MGU-K. The MGU-H has been removed."],
    ["new-aerodynamics", "In Straight Mode the front flaps flatten as the rear wing opens. Both wings return to a higher-downforce setting for corners."],
    ["macarena-rear-wing", "Ferrari brought its rotating rear wing back for Friday practice in Shanghai."],
    ["upside-down-rear-wings", "Red Bull’s rotating element rises above the endplates. Ferrari’s stays below their upper edge as it turns over."],
    ["/italian-grand-prix/the-briefing", "McLaren explains how the leading edge of its H-Wing drops before the flap rotates at Monza."],
    ["/azerbaijan-grand-prix/the-briefing", "McLaren weighs rear-wing configurations for the contrast between Baku’s long straight and its tight old town."],
    ["experimental-rear-wing", "McLaren chose to spend its Austria practice time on the race set-up and deferred the new wing test."],
    ["/results/2026/drivers", "Kimi Antonelli led the final table on 442 points, ahead of Max Verstappen on 341 and George Russell on 294."],
    ["/results/2026/team", "Mercedes took the title with 736 points. Ferrari scored 545, Red Bull 485 and McLaren 484."],
    ["/results/2026/races", "Antonelli won ten Grands Prix, Verstappen five, Russell and Norris three apiece, and Hamilton and Leclerc one each."],
    ["beginners-guide", "The guide covers the new hybrid power units, active aerodynamics and the electrical boost available for overtaking."],
    ["images-of-the-w17", "Mercedes presented the W17 in its new livery ahead of the first running in Barcelona."],
    ["what-tyres", "Pirelli selected C3 for the hard, C4 for the medium and C5 for the soft in Melbourne."],
    ["sen.com.au", "George Russell reflects on the opening race and the way the new cars exchanged the lead."],
    ["mind-games", "Verstappen and Russell give different accounts of a tense weekend in Las Vegas."],
    ["lack-of-respect", "Fred Vasseur’s response to Hamilton and Leclerc coming together again in Las Vegas."],
    ["matter-of-respect", "Vasseur looks back at the moment Ferrari’s two drivers made contact in Mexico City."],
    ["why-did-you-send", "Antonelli wanted to know why Mercedes had sent him out first for the qualifying run at Lusail."],
    ["gasly-charges", "Pierre Gasly took the first pole of his Formula 1 career at Monza, ahead of Russell and Piastri."],
    ["hadjar-storms", "Isack Hadjar beat Antonelli and Russell to his first Formula 1 pole at Yas Marina."],
    ["signs-off-after", "Gianpiero Lambiase signs off with Max Verstappen after eleven seasons together."],
    ["crosses-the-line", "Verstappen takes the chequered flag ahead of Piastri after a late change of lead."],
    ["erratic_driving", "The stewards gave Max Verstappen a warning for changing direction under braking at Turn 14. He and George Russell made contact during Friday’s final practice in Las Vegas. FIA document 37, 20 November 2026."],
    ["13516642", "Russell and Leclerc traded the lead before Mercedes used a Virtual Safety Car to make an early stop."],
    ["13548424", "David Croft and Jamie Chadwick discuss when Mercedes should have intervened in its drivers’ fight in Montréal."],
    ["unheard-radio", "The radio exchanges behind Hamilton’s first Grand Prix victory with Ferrari in Barcelona."],
    ["13585287", "Norris reflects on losing the lead during the pit stops at the first Grand Prix on the Madring."],
    ["radio-rewind-2026-mexico", "The Mexican race through the drivers’ radios, from Ferrari’s early battle to Antonelli’s title celebrations."],
    ["13606689", "Antonelli describes trying to see through his tears on the last lap of his title-winning drive."],
    ["13620685", "Sky Sports follows Verstappen’s late charge past Piastri in the season finale."],
    ["/guidelines.", "Formula 1’s guidance on its names, logos, typefaces and other brand materials."],
    ["titilliumweb", "Titillium Web is the typeface used for the reading controls and captions in this edition."],
    ["File:F1_logo", "The Wikimedia Commons file page for the classic Formula 1 mark."],
    ["audif1.com/en/images", "Race weekend and testing photography from the Audi Revolut F1 Team Content Hub."],
    ["joydivisor.github.io", "JoyDivisor’s portfolio and open-source projects."],
    ["assets/cars/CREDITS.md", "Rosso is based on Qvist_Designs’ F1 2026 concept, Argent on CarlosCG31’s Formula F226 and Midnight on tevy.dev’s Open-Wheel Formula Car. The first two use CC BY 4.0 and the third uses CC0."],
  ];

  const dialog = document.createElement("dialog");
  dialog.id = "source-dialog";
  dialog.setAttribute("aria-labelledby", "source-title");
  dialog.innerHTML = `
    <div class="source-bar">
      <span>Source</span>
      <button type="button" aria-label="Close source" autofocus><i class="icon icon--close" aria-hidden="true"></i></button>
    </div>
    <div class="source-body">
      <p class="source-publisher"></p>
      <h2 id="source-title" tabindex="-1"></h2>
      <div class="source-preview"></div>
      <nav aria-label="Related sources"></nav>
    </div>
    <div class="source-actions">
      <button type="button" hidden>Preview here</button>
      <a target="_blank" rel="noopener noreferrer"><span>Open original</span> <i class="icon icon--open" aria-hidden="true"></i></a>
    </div>`;
  document.body.append(dialog);
  const $ = selector => dialog.querySelector(selector);
  const title = $("h2");
  const preview = $(".source-preview");
  const related = $("nav");
  const external = $(".source-actions a");
  const embed = $(".source-actions button");
  const close = $(".source-bar button");
  let opener, closing = false;

  function add(tag, text) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    preview.append(node);
    return node;
  }

  function clearPreview() {
    preview.querySelector("audio")?.pause();
    preview.replaceChildren();
    embed.onclick = null;
  }

  function present(entry) {
    clearPreview();
    const { items, index } = entry;
    const item = items[index];
    const url = new URL(item.url, document.baseURI);
    const report = reports.get(item.url);
    const via = item.recording?.startsWith("https://f1archive.org/") ? "F1Archive" : "TracingInsights";
    const label = ref => reports.has(ref.url) ? reports.get(ref.url).race + " · Race report"
      : titles.get(ref.url) || ref.title;
    const host = item.url.startsWith("assets/") ? "Season Memory" : url.hostname.replace(/^www\./, "");
    $(".source-publisher").textContent = host + (report ? " · " + report.date : item.recording ? " · Audio via " + via : "");
    title.textContent = item.image ? item.title : label(item);
    // Live Timing identifies the take, but the public archive serves the playable file.
    external.href = item.recording || url.href;
    external.title = external.href;
    const pdf = url.origin === "https://www.fia.com" && url.pathname.endsWith(".pdf");
    const action = pdf ? "Download original PDF" : item.recording ? "Open recording" : "Open original";
    external.querySelector("span").textContent = action;
    external.setAttribute("aria-label", action + (pdf ? "" : " in a new window") + " · " + (item.recording ? via : host));
    if (item.quote) add("blockquote", "“" + item.quote + "”");
    if (item.by) add("p", item.by).className = "source-by";
    if (item.recording) {
      const file = url.pathname.split("/").pop();
      const stamp = file.match(/_(\d{2})(\d{2})(\d{2})\.mp3$/);
      if (stamp) add("p", "Race radio · " + stamp.slice(1).join(":") + " local time").title = file;
      const player = add("audio");
      player.setAttribute("aria-label", title.textContent);
      player.controls = true;
      player.preload = "metadata";
      player.src = item.recording;
      player.addEventListener("error", () => {
        if (player.isConnected) player.replaceWith(document.createTextNode("Recording unavailable."));
      });
    }
    const reference = !report && !item.image && ["album", "engineering"]
      .map(section => document.querySelector("#collection-" + section)?.content
        .querySelector('[data-photo][data-source="' + CSS.escape(item.url) + '"]'))
      .find(Boolean);
    const image = item.image || report?.images[0]?.src || reference?.href;
    if (image) {
      const photo = add("img");
      photo.alt = item.image ? item.alt || item.title : report?.images[0]?.alt || reference?.querySelector("img")?.alt || title.textContent;
      photo.src = image;
      photo.onerror = () => photo.remove();
    }
    if (item.image && report && item.title !== label(item)) add("p", label(item)).className = "source-by";
    if (report) {
      const speaker = report.round === 19 ? "Kimi Antonelli" : report.podium[0];
      add("blockquote", "“" + reactions[report.round - 1] + "”");
      add("p", speaker + " · Post-race interview, Formula 1").className = "source-by";
      add("p", "Podium  ·  " + report.podium.join("  /  "));
    } else {
      const note = item.note || notes.find(([key]) => item.url.includes(key))?.[1];
      if (note) add("p", note);
    }

    const portfolio = url.href === "https://joydivisor.github.io/";
    const commons = url.href === "https://commons.wikimedia.org/wiki/File:F1_logo.svg";
    const licence = url.href === "https://github.com/google/fonts/blob/main/ofl/titilliumweb/OFL.txt";
    embed.hidden = !(portfolio || commons || licence);
    embed.onclick = () => {
      embed.hidden = true;
      const frame = add("iframe");
      frame.title = title.textContent;
      frame.referrerPolicy = "no-referrer";
      if (!licence) frame.sandbox = "allow-scripts";
      frame.src = licence ? "assets/fonts/sequence/titilliumweb-OFL.txt" : url.href;
      frame.focus({ preventScroll: true });
      frame.scrollIntoView({ block: "nearest" });
    };

    related.hidden = items.length < 2;
    related.replaceChildren();
    if (!related.hidden) {
      items.forEach((ref, i) => {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = label(ref);
        if (i === index) button.setAttribute("aria-current", "true");
        button.addEventListener("click", () => {
          if (i === index) return;
          const next = { items, index: i };
          history.replaceState({ ...history.state, seasonSource: next }, "");
          present(next);
          title.focus({ preventScroll: true });
        });
        related.append(button);
      });
    }
    if (!dialog.open) dialog.showModal();
    $(".source-body").scrollTop = 0;
  }

  function open(trigger, items) {
    if (!items.length || dialog.open) return;
    document.querySelector("#radio audio")?.pause();
    opener = trigger;
    const entry = { items, index: 0 };
    history.pushState({ ...history.state, seasonSource: entry }, "");
    present(entry);
  }

  document.addEventListener("click", event => {
    const trigger = event.target.closest("[data-source-url],[data-photo-source]");
    if (!trigger) return;
    event.preventDefault();
    const frame = trigger.closest("figure")?.querySelector("[data-photo]");
    const photo = frame?.querySelector("img") || trigger.closest("[data-photo-dialog]")?.querySelector(".photo-stage img");
    const url = trigger.dataset.sourceUrl || frame?.dataset.source;
    if (!url) return;
    open(trigger, [{
      url, image: frame?.href || photo?.src,
      title: photo?.alt || trigger.textContent.trim().replace(/^Source · /, ""),
    }]);
  });

  // A source is one history step, even when comparing several references.
  function dismiss() {
    if (closing) return;
    closing = true;
    clearPreview();
    history.back();
  }
  close.addEventListener("click", dismiss);
  dialog.addEventListener("cancel", event => { event.preventDefault(); dismiss(); });
  dialog.addEventListener("click", event => { if (event.target === dialog) dismiss(); });
  function restore() {
    closing = false;
    const entry = history.state?.seasonSource;
    if (entry) present(entry);
    else if (dialog.open) {
      clearPreview();
      dialog.close();
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    }
  }
  window.addEventListener("popstate", restore);
  document.addEventListener("DOMContentLoaded", () => {
    // Rebuild the underlying passage and photo first on a page reload.
    if (history.state?.seasonSource) requestAnimationFrame(restore);
  }, { once: true });

  // On wide screens keep the collection visible behind the original.
  // The ordinary link remains usable in a new tab on mobile or if popups are blocked.
  external.addEventListener("click", event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || innerWidth < 900 || external.pathname.endsWith(".pdf")) return;
    const width = Math.min(1050, Math.round(innerWidth * .78));
    const height = Math.round(innerHeight * .88);
    const popup = window.open("about:blank", "_blank", "popup,width=" + width + ",height=" + height +
      ",left=" + Math.round(screenX + (innerWidth - width) / 2) + ",top=" + Math.round(screenY + (innerHeight - height) / 2));
    if (popup) {
      event.preventDefault();
      popup.opener = null;
      popup.location.replace(external.href);
      dismiss();
    }
  });
  window.SeasonSources = { open };
})();
