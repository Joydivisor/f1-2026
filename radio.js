(() => {
  "use strict";

  // The first four excerpts are from the race reports. From Montréal the
  // recording paths refer to the individual race sessions in F1 Live Timing.
  const calls = [
    {
      place: "Melbourne", voice: "Lewis Hamilton", team: "Ferrari",
      photo: {
        src: "assets/radio/01-hamilton-melbourne.webp",
        alt: "Lewis Hamilton and Charles Leclerc take on George Russell in Melbourne.",
        source: "https://www.formula1.com/en/latest/article/what-the-teams-said-race-day-in-australia-2026.1uqgmKjDMHI81ZPeEgGNsr",
      },
      quote: "At least one of us should have come in.",
      note: "The Virtual Safety Car gave both Mercedes drivers a cheaper pit stop. Ferrari left both cars out. Hamilton could see a way to cover both bets, but the pit entry was already behind him.",
      rewind: "australian-grand-prix.1859195005558016323",
    },
    {
      place: "Shanghai", voice: "Charles Leclerc", team: "Ferrari",
      photo: {
        src: "assets/radio/02-leclerc-shanghai.webp",
        alt: "Charles Leclerc and Lewis Hamilton race side by side for Ferrari in Shanghai.",
      },
      quote: "Actually quite fun.",
      note: "Two red cars kept trading places with the last spot on the podium at stake. Leclerc’s verdict on racing his team mate came over the radio. Hamilton got the trophy, his first Grand Prix podium for Ferrari.",
      rewind: "chinese-grand-prix.1859825292031693818",
    },
    {
      place: "Suzuka", voice: "Toto Wolff", team: "Mercedes",
      photo: {
        src: "assets/radio/03-wolff-russell-suzuka.webp",
        alt: "Toto Wolff and George Russell at the Japanese Grand Prix.",
        source: "https://www.formula1.com/en/latest/article/the-race-went-against-him-wolff-reflects-on-russells-issues-during-japanese.5pNQ97bFbKDLDvC4RlOQMN",
      },
      quote: "See what you can do from here.",
      note: "Russell stopped on lap 22. Moments later the Safety Car came out and Antonelli could pit and keep the lead. Russell was still talking about his luck when his team boss came on the radio.",
      rewind: "japanese-grand-prix.1861091722727304894",
    },
    {
      place: "Miami", voice: "Charles Leclerc", team: "Ferrari",
      photo: {
        src: "assets/radio/04-leclerc-miami.webp",
        alt: "Charles Leclerc’s number 16 Ferrari alongside George Russell’s Mercedes in Miami.",
      },
      quote: "Why did we stop? When is the rain?",
      note: "Ferrari had just put Leclerc back on track behind Russell. If the shower arrived now, he might have to do it all over again for wet-weather tyres. The first drops were light.",
      rewind: "miami-grand-prix.1864274414058840980",
    },
    {
      place: "Montréal", voice: "Oscar Piastri", team: "McLaren",
      photo: {
        src: "assets/radio/05-piastri-montreal.webp",
        alt: "Oscar Piastri on intermediate tyres in Montréal.",
        source: "https://www.formula1.com/en/latest/article/monday-morning-debrief-how-mclarens-tyre-gamble-unravelled-their-canadian-grand-prix.43zT6Tmes6FgQwAFfdd2y7",
      },
      quote: "Honestly, I have no idea.",
      note: "Stay on slicks or switch to intermediates? Piastri was surprised by how well the intermediates were working. When McLaren asked him to make the call, he gave the most honest answer on the grid.",
      clip: "2026-05-24_Canadian_Grand_Prix/2026-05-24_Race/TeamRadio/PIA_81_20260524_152723.mp3",
      archive: "canadian/race/46858.mp3",
    },
    {
      place: "Monaco", voice: "Isack Hadjar", team: "Red Bull Racing",
      photo: {
        src: "assets/radio/06-hadjar-monaco.webp",
        alt: "Isack Hadjar at the wheel of the number 6 Red Bull in Monaco.",
      },
      quote: "The problem is still here.",
      note: "Hadjar had already described a loss of power out of Turn 8. Red Bull had tried a change on the steering wheel. Back came the shortest possible progress report. He still made the podium.",
      clip: "2026-06-07_Monaco_Grand_Prix/2026-06-07_Race/TeamRadio/HAD_6_20260607_154751.mp3",
      archive: "monaco/race/46939.mp3",
    },
    {
      place: "Barcelona", voice: "Lewis Hamilton", team: "Ferrari",
      photo: {
        src: "assets/album/p18-1.webp",
        alt: "Lewis Hamilton salutes the crowd after his first Grand Prix win for Ferrari in Barcelona.",
      },
      quote: "Grazie a tutti a Maranello.",
      note: "A whoop, a few words in Italian, then a long list of thank-yous. Hamilton’s first Grand Prix win in red took him all the way back to the people who had built the car in Maranello.",
      clip: "2026-06-14_Barcelona_Grand_Prix/2026-06-14_Race/TeamRadio/HAM_44_20260614_163708.mp3",
      archive: "barcelona/race/47020.mp3",
    },
    {
      place: "Spielberg", voice: "George Russell", team: "Mercedes",
      photo: {
        src: "assets/album/p19-2.webp",
        alt: "George Russell lifts the winner’s trophy at the Red Bull Ring.",
      },
      quote: "Yabba dabba doo!",
      note: "Verstappen had closed to within two seconds of Russell at the flag. Once the pressure lifted, Russell brought back his victory cry from two years earlier. His engineer gave it straight back.",
      clip: "2026-06-28_Austrian_Grand_Prix/2026-06-28_Race/TeamRadio/RUS_63_20260628_163044.mp3",
      archive: "austrian/race/47085.mp3",
    },
    {
      place: "Silverstone", voice: "George Russell", team: "Mercedes",
      photo: {
        src: "assets/radio/09-russell-silverstone.webp",
        alt: "George Russell and Max Verstappen fight for position at Silverstone.",
      },
      quote: "Who, me?",
      note: "A slow puncture on the right rear, said the pit wall. Russell wanted to know whose car they meant. The answer took two words. He was still going wheel to wheel with Verstappen.",
      clip: "2026-07-05_British_Grand_Prix/2026-07-05_Race/TeamRadio/RUS_63_20260705_155542.mp3",
      archive: "british/race/47125.mp3",
    },
    {
      place: "Spa-Francorchamps", voice: "Lewis Hamilton", team: "Ferrari",
      photo: {
        src: "assets/radio/10-hamilton-spa.jpg",
        alt: "Lewis Hamilton on medium tyres at Spa-Francorchamps.",
        source: "https://www.the-race.com/formula-1/why-ferrari-escaped-with-fine-for-hamilton-pitstop-error/",
        credit: "XPB · The Race",
      },
      quote: "What lap are we on?",
      note: "Lap 18. The pause after that answer says a lot. Hamilton thought he had already made his preferred strategy clear, and Ferrari had moved on to Plan B.",
      clip: "2026-07-19_Belgian_Grand_Prix/2026-07-19_Race/TeamRadio/HAM_44_20260719_153914.mp3",
      archive: "belgian/race/47173.mp3",
    },
    {
      place: "Budapest", voice: "Max Verstappen", team: "Red Bull Racing",
      photo: {
        src: "assets/radio/11-verstappen-budapest.webp",
        alt: "Max Verstappen leads Lewis Hamilton through the Hungaroring.",
        source: "https://www.formula1.com/en/latest/article/verstappen-buoyed-by-p2-finish-in-race-of-survival-as-he-relives-bold-pass-on-hamilton.1Dtn3XoQa5xGYfg4uwt5sT",
      },
      quote: "Please do something about these shifts.",
      note: "With Hamilton close behind, Verstappen wanted the team to sort out the gear changes. He even anticipated the answer from the garage and ruled out his own shift timing.",
      clip: "2026-07-26_Hungarian_Grand_Prix/2026-07-26_Race/TeamRadio/VER_3_20260726_151824.mp3",
      archive: "hungarian/race/47249.mp3",
    },
    {
      place: "Zandvoort", voice: "Fernando Alonso", team: "Aston Martin",
      photo: {
        src: "assets/radio/12-alonso-zandvoort.webp",
        alt: "Fernando Alonso on race day at Zandvoort.",
        source: "https://www.formula1.com/en/latest/article/how-alonso-used-a-unique-strategy-to-earn-p9-for-aston-martin-in-zandvoort.1PYIzmhBjiY5oR3psn9Sy1",
      },
      quote: "Maybe that was a good news for you guys.",
      note: "The signal had been so poor that Aston Martin had missed some of Alonso’s comments. His next remark reached the pit wall loud and clear.",
      clip: "2026-08-23_Dutch_Grand_Prix/2026-08-23_Race/TeamRadio/ALO_14_20260823_171354.mp3",
      archive: "dutch/race/47341.mp3",
    },
    {
      place: "Monza", voice: "Kimi Antonelli", team: "Mercedes",
      photo: {
        src: "assets/radio/13-antonelli-monza.webp",
        alt: "Kimi Antonelli and George Russell race each other at Monza.",
      },
      quote: "Do you want me just to sit behind, or what?",
      note: "Mercedes wanted its drivers to stop swapping places and open a gap to Verstappen. By the time the message reached Antonelli, Russell had gone past him again. Antonelli had started 19th and would finish first.",
      clip: "2026-09-06_Italian_Grand_Prix/2026-09-06_Race/TeamRadio/ANT_12_20260906_161105.mp3",
      archive: "italian/race/47397.mp3",
    },
    {
      place: "Madrid", voice: "Lando Norris", team: "McLaren",
      photo: {
        src: "assets/radio/14-norris-madrid.webp",
        alt: "Lando Norris in the number 1 McLaren at the Madring.",
      },
      quote: "Just take it on the chin.",
      note: "A badly timed Virtual Safety Car and a slow stop cost Norris the lead. Listen to the change in his voice as he goes from picking apart the loss to picking up the team.",
      clip: "2026-09-13_Spanish_Grand_Prix/2026-09-13_Race/TeamRadio/NOR_1_20260913_164249.mp3",
      archive: "spanish/race/47498.mp3",
    },
    {
      place: "Baku", voice: "Isack Hadjar", team: "Red Bull Racing",
      photo: {
        src: "assets/album/p28-2.webp",
        alt: "Isack Hadjar follows Max Verstappen through the streets of Baku.",
      },
      quote: "I’m happy to stay here, honestly.",
      note: "How much faster could he go in clean air? Hadjar reckoned two or three tenths a lap. Then he did the other half of the calculation. Fighting Verstappen for the place would cost them both time.",
      clip: "2026-09-26_Azerbaijan_Grand_Prix/2026-09-26_Race/TeamRadio/HAD_6_20260926_153246.mp3",
      archive: "azerbaijan/race/47575.mp3",
    },
    {
      place: "Sepang", voice: "Max Verstappen", team: "Red Bull Racing",
      photo: {
        src: "assets/radio/16-verstappen-sepang.webp",
        alt: "Max Verstappen leads a Mercedes on the wet track at Sepang.",
      },
      quote: "I can’t accelerate.",
      note: "As the rain eased at Sepang, both Verstappen and Hamilton reported trouble getting a response from the throttle. The driver who could barely get moving would take his first win of the year.",
      clip: "2026-10-04_Bahrain_Grand_Prix/2026-10-04_Race/TeamRadio/VER_3_20261004_154219.mp3",
      archive: "bahrain/race/47645.mp3",
    },
    {
      place: "Singapore", voice: "Gianpiero Lambiase", team: "Red Bull Racing",
      photo: {
        src: "assets/album/p30-2.webp",
        alt: "Gianpiero Lambiase and Max Verstappen, centre, on the Singapore podium.",
      },
      quote: "Cannot understand anything, Max. Sorry.",
      note: "A burst of static, a few broken syllables and a very clear reply. Red Bull resorted to a pit board to keep Verstappen informed on his way to victory in his 250th Grand Prix.",
      clip: "2026-10-11_Singapore_Grand_Prix/2026-10-11_Race/TeamRadio/VER_3_20261011_211057.mp3",
      archive: "singapore/race/47750.mp3",
    },
    {
      place: "Austin", voice: "George Russell", team: "Mercedes",
      photo: {
        src: "assets/radio/18-russell-austin.webp",
        alt: "George Russell serves his five-second penalty in the Mercedes pit box in Austin.",
      },
      quote: "That’s his risk.",
      note: "Russell made his case in a single breath. Piastri had chosen the outside line on lap one. His engineer agreed. The stewards saw it differently and gave Russell a five-second penalty.",
      clip: "2026-10-25_United_States_Grand_Prix/2026-10-25_Race/TeamRadio/RUS_63_20261025_151701.mp3",
      archive: "united-states/race/47826.mp3",
    },
    {
      place: "Mexico City", voice: "Peter Bonnington", team: "Mercedes",
      photo: {
        src: "assets/radio/19-antonelli-mexico.webp",
        alt: "Kimi Antonelli celebrates with his Mercedes team after securing the title in Mexico City.",
        source: "https://www.formula1.com/en/latest/article/bonnington-names-antonellis-best-three-races-in-amazing-journey-to-maiden-title.2SMeeXEzL6g3KIb2zUN8AI",
      },
      quote: "Get in there, Kimi! Champion of the world!",
      note: "Verstappen won the race. Third place was enough for Antonelli to become the youngest world champion. His engineer stretched out the last word, and for a few seconds all Kimi could do was cry.",
      clip: "2026-11-01_Mexico_City_Grand_Prix/2026-11-01_Race/TeamRadio/ANT_12_20261101_162426.mp3",
      recording: "https://cdn.jsdelivr.net/gh/TracingInsights/2026@main/Mexico%20City%20Grand%20Prix/Race/ANT/radio/ANT_12_20261101_162426.mp3",
    },
    {
      place: "Interlagos", voice: "Kimi Antonelli", team: "Mercedes",
      photo: {
        src: "assets/radio/20-antonelli-interlagos.webp",
        alt: "Kimi Antonelli spins out of the lead at Turn 1 on lap 20 at Interlagos.",
      },
      quote: "No, mate, it’s… suspension!",
      note: "Mercedes thought the new tyres needed a few more corners to warm up. Antonelli felt something else from the cockpit. By the end of lap 18, Norris had cut his lead to six tenths.",
      clip: "2026-11-08_São_Paulo_Grand_Prix/2026-11-08_Race/TeamRadio/ANT_12_20261108_143043.mp3",
      archive: "sao-paulo/race/47997.mp3",
    },
    {
      place: "Las Vegas", voice: "Isack Hadjar", team: "Red Bull Racing",
      photo: {
        src: "assets/radio/21-hadjar-las-vegas.jpg",
        alt: "Isack Hadjar in his Red Bull race suit and helmet at the Las Vegas Grand Prix.",
        source: "https://www.planetf1.com/news/red-bull-las-vegas-isack-hadjar-failure-admission",
        credit: "PlanetF1",
      },
      quote: "I’m gonna give you an example right now.",
      note: "Red Bull asked Hadjar to defend against Russell. Hadjar invited the pit wall to watch the speed difference on the straight for themselves. The car was about to make his point for him.",
      clip: "2026-11-21_Las_Vegas_Grand_Prix/2026-11-21_Race/TeamRadio/HAD_6_20261121_201839.mp3",
      archive: "las-vegas/race/48071.mp3",
    },
    {
      place: "Lusail", voice: "Toto Wolff", team: "Mercedes",
      photo: {
        src: "assets/radio/22-russell-antonelli-lusail.webp",
        alt: "George Russell and Kimi Antonelli go wheel to wheel in the opening laps at Lusail.",
      },
      quote: "George, enough of the racing.",
      note: "Russell wondered aloud what had happened to the morning briefing. Wolff cut in to end the fight with Antonelli, then came back on the radio to make clear that the order applied to both cars.",
      clip: "2026-11-29_Qatar_Grand_Prix/2026-11-29_Race/TeamRadio/RUS_63_20261129_190925.mp3",
      archive: "qatar/race/48138.mp3",
    },
    {
      place: "Yas Marina", voice: "Gianpiero Lambiase", team: "Red Bull Racing",
      photo: {
        src: "assets/album/p46-1.webp",
        alt: "Max Verstappen with race engineer Gianpiero Lambiase at their final Grand Prix together in Abu Dhabi.",
      },
      quote: "What a beautiful fairytale, mate.",
      note: "Verstappen and his race engineer won their first Grand Prix together in 2016. Eleven seasons later, they won their last. Listen for the pause before Max tries to say thank you.",
      clip: "2026-12-06_Abu_Dhabi_Grand_Prix/2026-12-06_Race/TeamRadio/VER_3_20261206_183212.mp3",
      recording: "https://cdn.jsdelivr.net/gh/TracingInsights/2026@main/Abu%20Dhabi%20Grand%20Prix/Race/VER/radio/VER_3_20261206_183212.mp3",
    },
  ];

  const pad = number => String(number).padStart(2, "0");
  const clock = seconds => Math.floor(seconds / 60) + ":" + pad(Math.floor(seconds % 60));
  const races = window.SeasonBook.filter(page => page.round);
  const broadcasts = window.SeasonBook.find(page => page.n === 57).urls;
  const extras = { 1: [0], 5: [1], 7: [2], 13: [3], 14: [4], 19: [5, 6], 23: [7, 8, 9] };

  // Streaming archives identify each clip by its original Live Timing URL.
  function recording(call) {
    return call.archive ? "https://f1archive.org/media/radio/2026/" + call.archive : call.recording;
  }

  function sources(call, race) {
    const report = race.urls[0][1];
    const primary = {
      title: call.place + " · " + (call.clip ? call.voice : "Radio Rewind"),
      url: call.clip ? "https://livetiming.formula1.com/static/2026/" + call.clip
        : "https://www.formula1.com/en/video/radio-rewind-2026-" + call.rewind,
      recording: recording(call),
      quote: call.quote, by: call.voice + " · " + call.team,
      note: call.clip ? call.note : "Formula 1’s race-day compilation. The quoted words come from the official race report.",
    };
    const related = (extras[race.round] || []).map(index => broadcasts[index])
      .filter(([, url]) => url !== report).map(([title, url]) => ({ title, url }));
    const raceReport = { title: race.race + " · Race report", url: report };
    const { photo } = call;
    if (photo.source) {
      related.unshift({ title: "Photograph · " + photo.alt, url: photo.source, image: photo.src, alt: photo.alt });
    } else {
      raceReport.image = photo.src;
      raceReport.alt = photo.alt;
    }
    return [primary, raceReport, ...related];
  }

  function player(panel) {
    const strip = panel.querySelector(".radio-player");
    const audio = strip.querySelector("audio");
    const play = strip.querySelector("button");
    const seek = strip.querySelector("input");
    const time = strip.querySelector(".radio-time");
    const error = panel.querySelector("#call-error");

    function update() {
      const ready = Number.isFinite(audio.duration) && audio.duration > 0;
      const playing = !audio.paused;
      play.classList.toggle("playing", playing);
      play.setAttribute("aria-label", playing ? "Pause radio" : "Play radio");
      seek.disabled = !ready;
      seek.max = ready ? audio.duration : 1;
      seek.value = audio.currentTime;
      seek.setAttribute("aria-valuetext", clock(audio.currentTime));
      time.textContent = ready ? clock(audio.currentTime) + " / " + clock(audio.duration)
        : playing ? "Loading…" : "Play radio";
    }
    function failed() {
      error.textContent = "Recording unavailable. The race report is in Source.";
      error.hidden = false;
      update();
    }
    function start() {
      error.hidden = true;
      if (audio.error) audio.load();
      audio.play().catch(reason => { if (reason.name !== "AbortError") failed(); });
    }
    play.addEventListener("click", () => audio.paused ? start() : audio.pause());
    for (const event of ["play", "pause", "timeupdate", "durationchange", "ended"]) {
      audio.addEventListener(event, update);
    }
    seek.addEventListener("input", () => { audio.currentTime = Number(seek.value); });
    function load(url) {
      audio.pause();
      strip.hidden = !url;
      error.hidden = true;
      if (url) audio.src = url;
      else audio.removeAttribute("src");
      audio.load();
      update();
    }
    return { load, start };
  }

  window.setUpRadio = (panel, visit) => {
    const $ = selector => panel.querySelector(selector);
    const list = $(".radio-list");
    const previous = $('[data-radio-step="-1"]');
    const next = $('[data-radio-step="1"]');
    const source = $("#call-source");
    const { load, start } = player(panel);
    const fragment = index => "round-" + pad(index + 1);
    let active = -1;
    const buttons = calls.map((call, index) => {
      const item = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.innerHTML = "<small></small><span></span><span></span>";
      const format = call.clip ? "Audio" : "Radio Rewind";
      button.setAttribute("aria-label", [pad(index + 1), call.place, call.voice, format].join(", "));
      button.title = format;
      if (call.clip) button.className = "has-audio";
      [pad(index + 1), call.place, call.voice].forEach((value, i) => {
        button.children[i].textContent = value;
      });
      button.addEventListener("click", () => {
        visit(fragment(index));
        const heading = $("#call-race");
        const top = document.querySelector("#shelves").getBoundingClientRect().bottom;
        if (heading.getBoundingClientRect().top < top) {
          heading.focus({ preventScroll: true });
          window.scrollBy(0, heading.getBoundingClientRect().top - top - 18);
        }
      });
      item.append(button);
      list.append(item);
      return button;
    });
    $("#call-start").addEventListener("click", () => {
      visit(fragment(calls.findIndex(call => call.clip)));
      start();
      $("#call-play").focus({ preventScroll: true });
      $("#call-play").scrollIntoView({ block: "nearest" });
    });
    previous.addEventListener("click", () => visit(fragment(active - 1)));
    next.addEventListener("click", () => visit(fragment(active + 1)));
    source.addEventListener("click", () => {
      window.SeasonSources.open(source, sources(calls[active], races[active]));
    });

    return target => {
      const index = Math.max(0, calls.findIndex((_, i) => fragment(i) === target));
      if (index === active) return;
      active = index;
      const call = calls[index], race = races[index];
      const { photo } = call;
      const frame = $(".photo-frame");
      frame.href = photo.src;
      frame.dataset.source = photo.source || race.urls[0][1];
      frame.dataset.credit = photo.credit || "Formula 1";
      frame.setAttribute("aria-label", "Enlarge photo · " + photo.alt);
      // A fresh element keeps the previous driver out of view while the new photo loads.
      const image = new Image();
      image.id = "call-photo";
      image.alt = photo.alt;
      image.src = photo.src;
      frame.replaceChildren(image);
      $("#call-race").textContent = pad(race.round) + " / " + race.race;
      $("#call-quote").textContent = "“" + call.quote + "”";
      $("#call-voice").textContent = call.voice + " · " + call.team;
      $("#call-note").textContent = call.note;
      $("#call-number").textContent = pad(race.round) + " / " + calls.length;
      $("#call-story").href = "#" + fragment(index);
      source.textContent = call.clip ? "Source" : "Source · Radio Rewind";
      load(recording(call));
      previous.disabled = index === 0;
      next.disabled = index === calls.length - 1;
      if (document.activeElement === previous && previous.disabled) next.focus({ preventScroll: true });
      if (document.activeElement === next && next.disabled) previous.focus({ preventScroll: true });
      for (const button of buttons) button.removeAttribute("aria-current");
      const selected = buttons[index];
      selected.setAttribute("aria-current", "true");
      const viewport = list.getBoundingClientRect(), row = selected.getBoundingClientRect();
      if (row.top < viewport.top) list.scrollTop += row.top - viewport.top;
      else if (row.bottom > viewport.bottom) list.scrollTop += row.bottom - viewport.bottom;
    };
  };
})();
