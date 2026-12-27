// Funkció-animációk: a funkciólista kártyáihoz rövid, ismétlődő jelenet.
// Asztalon (széles nézet) a bal oldali, ragadós „színpadon” játszik: rámutatásra előnézet, kattintásra rögzül.
// Keskeny nézetben a kártyára koppintva a szöveg alatt nyílik ki (egyszerre egy).
// Forrás: ahol van valódi felület, ott az app felvétele (img/feat/: a figura átlátszó klipjei és a chat felvétele,
// a tools/capture_site_clips.py készíti a jarvis-rs repóban), ahol nincs, ott rajzolt SVG-jelenet a site tokenjeivel.
// A klipek lustán, csak az első megnyitáskor töltődnek. Csökkentett mozgásnál állókép / a jelenet végállapota.
(() => {
  const grid = document.querySelector("#features .grid");
  if (!grid) return;
  const lang = document.documentElement.lang === "en" ? "en" : "hu";
  const base = new URL("img/feat/", document.currentScript.src).href;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const wide = matchMedia("(min-width: 901px)");
  const dark = matchMedia("(prefers-color-scheme: dark)");
  // a WebKit (Safari, iOS) nem kezeli a WebM átlátszóságát: ott animált WebP megy
  const webkit = /AppleWebKit/.test(navigator.userAgent) && !/Chrome|Chromium|Edg|OPR/.test(navigator.userAgent);

  const T = {
    hu: {
      voice: ["„Jarvis, milyen idő lesz holnap?”", "Holnap napos idő lesz, délután 18 fok."],
      mail: ["Új levél", "Anna Kovács", "Szombati ebéd – hozom a sütit!"],
      home: ["Nappali tévé · bekapcsolva", "Klíma · 22 °C, hűtés", "Konyhai lámpa · fel", "Kapu kamera · élő kép", "Rádió · Petőfi"],
      machines: ["Laptop", "Asztali gép", "projekt", "memória", "beszélgetés", "titkosított kapcsolat"],
      routines: ["minden hétköznap 7:30", "Nappali klíma", "bekapcsolva · 22 °C", "hónap utolsó péntekje", "Szólj a számlákról", "emlékeztető elküldve"],
      skills: ["„írj commit-üzenetet”", "skillek/", "betöltve"],
      xbox: ["a tévére is", "akár 4K · a helyi hálózaton"],
      open: ["Ollama", "Felhős API", "MCP", "Telefon"],
      mcp: ["külső asszisztens", "„Kapcsold fel a lámpát”", "saját token", "Konyhai lámpa · fel", "Klíma · 22 °C", "Emlékeztető · 18:00"],
      play: "Animáció",
    },
    en: {
      voice: ["“Jarvis, what's the weather tomorrow?”", "Tomorrow will be sunny, 18 °C in the afternoon."],
      mail: ["New email", "Anna Kovács", "Saturday lunch – I'll bring cake!"],
      home: ["Living room TV · on", "AC · 22 °C, cooling", "Kitchen light · on", "Gate camera · live", "Radio · BBC"],
      machines: ["Laptop", "Desktop", "project", "memory", "conversation", "encrypted link"],
      routines: ["every weekday 7:30", "Living room AC", "turned on · 22 °C", "last Friday of the month", "Remind me of the bills", "reminder sent"],
      skills: ["“write a commit message”", "skills/", "loaded"],
      xbox: ["to the TV too", "up to 4K · on your local network"],
      open: ["Ollama", "Cloud API", "MCP", "Phone"],
      mcp: ["another assistant", "“Turn on the light”", "your token", "Kitchen light · on", "AC · 22 °C", "Reminder · 18:00"],
      play: "Animation",
    },
  }[lang];

  // --- jelenetek -------------------------------------------------------------------------------------------------
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const svg = (cls, body) => `<svg class="scene ${cls}" viewBox="0 0 280 400" role="img" aria-hidden="true">${body}</svg>`;

  // átlátszó figura-klip (WebM, WebKiten WebP); a feliratréteg a klip fölé kerül
  const mascotClip = (name, overlay = "") => () => {
    const box = document.createElement("div");
    box.className = "clip mascot-clip";
    if (reduce.matches) {
      box.innerHTML = `<img src="${base}${name}.png" alt="">`;
    } else if (webkit) {
      box.innerHTML = `<img src="${base}${name}.webp" alt="">`;
    } else {
      box.innerHTML = `<video muted loop playsinline preload="none" poster="${base}${name}.png" src="${base}${name}.webm"></video>`;
    }
    if (overlay) box.insertAdjacentHTML("beforeend", overlay);
    return box;
  };

  const chatClip = () => {
    const box = document.createElement("div");
    box.className = "clip chat-clip";
    const name = `chat-${lang}-${dark.matches ? "dark" : "light"}`;
    box.innerHTML = reduce.matches
      ? `<img src="${base}${name}.webp" alt="">`
      : `<video muted loop playsinline preload="none" poster="${base}${name}.webp"><source src="${base}${name}.webm" type="video/webm"><source src="${base}${name}.mp4" type="video/mp4"></video>`;
    return box;
  };

  const scenes = {
    chat: chatClip,
    voice: mascotClip("voice", `<div class="subs"><p class="you">${esc(T.voice[0])}</p><p class="me">${esc(T.voice[1])}</p></div>`),
    mail: mascotClip("mail", `<div class="toast"><b>${esc(T.mail[0])}</b><span>${esc(T.mail[1])}</span><small>${esc(T.mail[2])}</small></div>`),
    home: mascotClip("home", `<div class="chips">${T.home.map((t, i) => `<span style="--i:${i}">${esc(t)}</span>`).join("")}</div>`),
    weather: mascotClip("weather"),
    lyrics: mascotClip("lyrics"),

    // két gép, köztük titkosított csatorna: csomagok mennek át, a másik oldalon megjelennek
    machines: () => svg("s-machines", `
      <g class="dev"><rect x="22" y="40" width="150" height="100" rx="8"/><path class="base" d="M10 148h174l-10 10H20z"/>
        <text x="36" y="64" class="lbl">${esc(T.machines[0])}</text>
        <rect x="36" y="76" width="96" height="9" rx="4.5" class="ln"/><rect x="36" y="93" width="70" height="9" rx="4.5" class="ln"/><rect x="36" y="110" width="84" height="9" rx="4.5" class="ln"/></g>
      <g class="dev"><rect x="108" y="230" width="150" height="104" rx="8"/><path class="base" d="M168 334h30l6 22h-42z"/><path class="base" d="M150 356h66"/>
        <text x="122" y="254" class="lbl">${esc(T.machines[1])}</text>
        ${[2, 3, 4].map((k, i) => `<g class="got" style="--i:${i}"><rect x="122" y="${266 + i * 20}" width="${[66, 74, 104][i]}" height="15" rx="7.5"/><text x="131" y="${277 + i * 20}">${esc(T.machines[k])}</text></g>`).join("")}</g>
      <path id="m-path" class="wire" d="M120 150 C 120 200, 190 180, 190 228"/>
      <g class="lock" transform="translate(146 172)"><rect x="-11" y="-4" width="22" height="17" rx="3"/><path d="M-6 -4v-5a6 6 0 0 1 12 0v5"/></g>
      ${T.machines[5].split(" ").map((w, i) => `<text x="196" y="${182 + i * 13}" class="cap">${esc(w)}</text>`).join("")}
      ${[0, 1, 2].map((i) => `<circle r="5" class="pkt"><animateMotion dur="2.4s" begin="${i * 0.8}s" repeatCount="indefinite"><mpath href="#m-path"/></animateMotion></circle>`).join("")}`),

    // óra 7:29 → 7:30, kipattan a klíma kártyája; aztán a hónap utolsó péntekének emlékeztetője
    routines: () => svg("s-routines", `
      <g class="clock"><rect x="40" y="30" width="200" height="92" rx="12"/>
        <text x="140" y="92" text-anchor="middle" class="time t1">07:29</text><text x="140" y="92" text-anchor="middle" class="time t2">07:30</text>
        <text x="140" y="112" text-anchor="middle" class="cap">${esc(T.routines[0])}</text></g>
      <g class="pop p1"><rect x="30" y="140" width="220" height="70" rx="12"/>
        <g transform="translate(62 175)" class="ac"><circle r="16"/><path d="M0-9v18M-8-4.5l16 9M-8 4.5l16-9"/></g>
        <text x="92" y="170" class="ttl">${esc(T.routines[1])}</text><text x="92" y="190" class="sub">${esc(T.routines[2])}</text>
        <g transform="translate(226 175)" class="ok"><circle r="10"/><path d="M-4.5 0l3 3 6-6"/></g></g>
      <g class="pop p2"><rect x="30" y="232" width="220" height="132" rx="12"/>
        <text x="48" y="258" class="cap">${esc(T.routines[3])}</text>
        <g class="cal">${Array.from({ length: 21 }, (_, i) => `<rect x="${48 + (i % 7) * 26}" y="${270 + Math.floor(i / 7) * 20}" width="20" height="14" rx="3" class="${i === 18 ? "hit" : ""}"/>`).join("")}</g>
        <g class="bell"><path d="M42 348h12l-2-3v-5a4 4 0 0 0-8 0v5z"/><circle cx="48" cy="350.5" r="1.6"/></g>
        <text x="64" y="347" class="sub">${esc(T.routines[4])}</text></g>`),

    // a kéréshez illő skill kiemelkedik a mappából és betöltődik
    skills: () => svg("s-skills", `
      <g class="ask"><rect x="40" y="26" width="200" height="40" rx="20"/><text x="140" y="51" text-anchor="middle">${esc(T.skills[0])}</text></g>
      <g class="folder"><path d="M30 186h80l14 16h126v164H30z" class="back"/>
        ${["release-notes", "commit-message", "code-review"].map((n, i) => `<g class="sk ${i === 1 ? "hit" : ""}" style="--i:${i}"><rect x="${50 + i * 64}" y="150" width="58" height="84" rx="6"/><text x="${79 + i * 64}" y="170" text-anchor="middle" class="md">SKILL.md</text><text x="${79 + i * 64}" y="192" text-anchor="middle" class="nm">${n.split("-")[0]}</text><text x="${79 + i * 64}" y="204" text-anchor="middle" class="nm">${n.split("-")[1]}</text></g>`).join("")}
        <path d="M30 226h220v140H30z" class="front"/><text x="48" y="252" class="lbl">${esc(T.skills[1])}</text></g>
      <g class="loaded"><rect x="84" y="296" width="112" height="28" rx="14"/><text x="140" y="314" text-anchor="middle">✓ ${esc(T.skills[2])}</text></g>`),

    // a telefonon megnyomott gombra a figura ugrik, és ugyanaz a kép megy a tévén is
    xbox: () => {
      const star = (x, y) => `<path transform="translate(${x} ${y})" d="M0-5 1.5-1.5 5 0 1.5 1.5 0 5-1.5 1.5-5 0-1.5-1.5z"/>`;
      // saját rajzolt ügyességi játék, 160×90-es pályán
      const game = (x, y, w, h) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 160 90" preserveAspectRatio="xMidYMax slice"><g class="gm">
        <rect width="160" height="90" class="sky"/><circle cx="128" cy="20" r="9" class="moon"/>
        <path class="far" d="M0 62Q22 38 46 60T96 56T160 58V90H0z"/><path class="near" d="M0 72Q30 56 62 70T120 68T160 70V90H0z"/>
        <rect y="74" width="160" height="16" class="soil"/><rect y="74" width="160" height="3" class="grass"/>
        <g class="tiles">${Array.from({ length: 12 }, (_, i) => `<rect x="${i * 19}" y="81" width="9" height="3" rx="1.5"/>`).join("")}</g>
        <g transform="translate(16 0)"><g class="coming"><rect x="-7" y="61" width="14" height="13" rx="2" class="crate"/><path class="band" d="M-7 61l14 13M7 61l-14 13"/><g class="coin">${star(0, 36)}</g></g>
        <g class="hero"><rect x="33" y="57" width="15" height="14" rx="6" class="body"/><rect x="39" y="61" width="9" height="5" rx="2.5" class="visor"/><rect x="35" y="71" width="4" height="3" rx="1" class="foot"/><rect x="42" y="71" width="4" height="3" rx="1" class="foot"/></g></g>
      </g></svg>`;
      const key = (x, y, name, cls = "") => `<g class="key ${cls}" transform="translate(${x} ${y})"><g><circle r="9"/><text text-anchor="middle" y="3.5">${name}</text></g></g>`;
      return svg("s-xbox", `
      <rect x="34" y="20" width="212" height="124" rx="7" class="frame"/>${game(39, 25, 202, 114)}
      <path class="leg" d="M112 155l8-11M168 155l-8-11"/>
      <path class="up" d="M140 196v-24m-7 7 7-7 7 7"/><text x="154" y="188" class="cap">${esc(T.xbox[0])}</text>
      <rect x="16" y="210" width="248" height="134" rx="22" class="frame"/>${game(30, 217, 220, 120)}
      <g class="stick"><circle cx="62" cy="306" r="19" class="ring"/><circle cx="62" cy="306" r="9" class="nub"/></g>
      ${key(218, 288, "Y")}${key(200, 306, "X")}${key(236, 306, "B")}${key(218, 324, "A", "hit")}
      <text x="140" y="378" text-anchor="middle" class="cap">${esc(T.xbox[1])}</text>`);
    },

    // egy másik asszisztens kérése a tokennel a Jarvishoz megy, ő kapcsol
    mcp: () => svg("s-mcp", `
      <g class="from"><rect x="30" y="24" width="220" height="70" rx="14"/>
        <text x="140" y="48" text-anchor="middle" class="lbl">${esc(T.mcp[0])}</text><text x="140" y="74" text-anchor="middle" class="ttl">${esc(T.mcp[1])}</text></g>
      <path class="wire" d="M140 94V168"/>
      <circle r="5" class="pkt"><animateMotion dur="1.6s" repeatCount="indefinite" path="M140 96V166"/></circle>
      <g class="key"><rect x="152" y="118" width="100" height="26" rx="13"/><text x="202" y="135" text-anchor="middle">✓ ${esc(T.mcp[2])}</text></g>
      <g class="hub"><rect x="102" y="168" width="76" height="76" rx="16"/><image href="${new URL("../../logo.png", base).href}" x="118" y="184" width="44" height="44"/></g>
      <path class="wire" d="M140 244V276"/>
      ${[3, 4, 5].map((k, i) => `<g class="done" style="--i:${i}"><rect x="50" y="${276 + i * 36}" width="180" height="28" rx="14"/><text x="140" y="${294 + i * 36}" text-anchor="middle">${esc(T.mcp[k])}</text></g>`).join("")}`),

    // a Jarvis közepén, köré pattannak a bővítmények
    open: () => svg("s-open", `
      <g class="hub"><rect x="95" y="155" width="90" height="90" rx="18"/><image href="${new URL("../../logo.png", base).href}" x="113" y="173" width="54" height="54"/></g>
      ${[[140, 70], [235, 200], [140, 330], [45, 200]].map(([x, y], i) => `
        <path class="link" style="--i:${i}" d="M140 200 L${x} ${y}"/>
        <g class="pc" style="--i:${i}" transform="translate(${x} ${y})"><rect x="-44" y="-22" width="88" height="44" rx="10"/><text text-anchor="middle" y="5">${esc(T.open[i])}</text></g>`).join("")}`),
  };

  // --- megjelenítés ----------------------------------------------------------------------------------------------
  const cards = [...grid.querySelectorAll(".card[data-feat]")];
  const built = new Map(); // (hely, funkció) → elem: visszaváltáskor nem töltődik újra
  const build = (where, id) => {
    const key = `${where}:${id}:${dark.matches}`;
    if (!built.has(key)) {
      let el = scenes[id]();
      if (typeof el === "string") {
        // a rajzolt jelenet SVG-szövegként jön: egy dobozba kerül, hogy a klipekkel egyformán cserélhető legyen
        const box = document.createElement("div");
        box.className = "clip";
        box.innerHTML = el;
        el = box;
      }
      if (reduce.matches) el.querySelectorAll("animate, animateMotion").forEach((a) => a.remove());
      built.set(key, el);
    }
    return built.get(key);
  };
  const play = (el) => {
    const v = el.querySelector("video");
    if (v) v.play().catch(() => {});
    // a CSS-animációk elölről (a felirat a klippel együtt induljon)
    el.classList.remove("run");
    void el.offsetWidth;
    el.classList.add("run");
  };
  const mount = (host, where, id) => {
    const el = build(where, id);
    if (host.firstElementChild === el) return;
    host.querySelectorAll("video").forEach((v) => v.pause());
    host.replaceChildren(el);
    play(el);
  };

  // asztali színpad
  const stage = document.createElement("div");
  stage.className = "stage";
  stage.innerHTML = `<div class="stage-view"></div><div class="stage-cap"><span class="name"></span><span class="n"></span></div>`;
  grid.before(stage);
  const view = stage.querySelector(".stage-view");
  let pinned = cards[0];
  let hoverTimer = 0;
  const show = (card) => {
    cards.forEach((c) => c.classList.toggle("on", c === card));
    stage.querySelector(".name").textContent = card.querySelector("h3").textContent;
    stage.querySelector(".n").textContent = `${String(cards.indexOf(card) + 1).padStart(2, "0")} / ${String(cards.length).padStart(2, "0")}`;
    mount(view, "stage", card.dataset.feat);
  };

  // kártyák: gombként működnek, kis „lejátszás” jellel
  cards.forEach((card, i) => {
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-expanded", "false");
    const mark = document.createElement("span");
    mark.className = "play";
    mark.setAttribute("aria-hidden", "true");
    mark.innerHTML = `<svg viewBox="0 0 16 16"><path d="M5 3.5v9l7.5-4.5z"/></svg>`;
    card.append(mark);
    const inline = document.createElement("div");
    inline.className = "card-stage";
    inline.id = `feat-${card.dataset.feat}`;
    card.setAttribute("aria-controls", inline.id);
    card.append(inline);

    card.addEventListener("mouseenter", () => {
      if (!wide.matches) return;
      clearTimeout(hoverTimer);
      hoverTimer = setTimeout(() => show(card), 120); // átsiklásnál ne villogjon
    });
    card.addEventListener("focus", () => wide.matches && show(card));
    const activate = () => {
      if (wide.matches) {
        pinned = card;
        show(card);
        return;
      }
      const open = !card.classList.contains("open");
      cards.forEach((c) => {
        if (c !== card && c.classList.contains("open")) close(c);
      });
      if (open) {
        card.classList.add("open");
        card.setAttribute("aria-expanded", "true");
        mount(inline, "inline", card.dataset.feat);
        requestAnimationFrame(() => {
          const r = card.getBoundingClientRect();
          if (r.bottom > innerHeight) card.scrollIntoView({ block: "nearest", behavior: reduce.matches ? "auto" : "smooth" });
        });
      } else close(card);
    };
    card.addEventListener("click", (e) => {
      if (e.target.closest("a")) return;
      activate();
    });
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        activate();
      }
    });
  });
  const close = (card) => {
    card.classList.remove("open");
    card.setAttribute("aria-expanded", "false");
    card.querySelectorAll(".card-stage video").forEach((v) => v.pause());
  };
  grid.addEventListener("mouseleave", () => {
    clearTimeout(hoverTimer);
    if (wide.matches) show(pinned);
  });

  // a színpad csak akkor töltődik és játszik, ha látszik (és széles a nézet)
  let visible = false;
  const sync = () => {
    const v = view.querySelector("video");
    if (wide.matches && visible) {
      if (!view.firstElementChild) show(pinned);
      else if (v) v.play().catch(() => {});
    } else if (v) v.pause();
  };
  new IntersectionObserver((entries) => {
    visible = entries.some((e) => e.isIntersecting);
    sync();
  }).observe(stage);
  wide.addEventListener("change", () => {
    cards.forEach((c) => c.classList.contains("open") && close(c));
    sync();
  });
  // téma váltásakor a chat-felvétel a másik változatra cserélődik
  dark.addEventListener("change", () => {
    const on = cards.find((c) => c.classList.contains("on"));
    if (on && wide.matches && view.firstElementChild) mount(view, "stage", on.dataset.feat);
    const open = cards.find((c) => c.classList.contains("open"));
    if (open) mount(open.querySelector(".card-stage"), "inline", open.dataset.feat);
  });
})();
