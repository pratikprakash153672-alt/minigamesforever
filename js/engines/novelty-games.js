/* ===========================================================
   NOVELTY-GAMES.JS — small, weird, single-idea interactive toys
   in the spirit of neal.fun: less "win/lose", more "poke at this
   and see what happens." Registers on window.GameEngines like
   every other engine, and plugs into the same api (setScore,
   win, message, etc.) even though most of these have no real
   "score" — we repurpose it for whatever number is funniest.
   =========================================================== */
window.GameEngines = window.GameEngines || {};

function nv_style(host) {
  host.style.display = "flex";
  host.style.flexDirection = "column";
  host.style.alignItems = "center";
  host.style.justifyContent = "center";
  host.style.gap = "14px";
  host.style.padding = "20px";
  host.style.height = "100%";
  host.style.textAlign = "center";
  host.style.overflow = "auto";
}

/* ===================== DO NOT PRESS ===================== */
window.GameEngines.dontPress = function (host, api) {
  nv_style(host);
  api.hideTimer();
  let seconds = 0, ticker = null, pressed = false;

  const taunts = [
    "It's just sitting there.",
    "You've been so good so far.",
    "Nobody's watching. Well, I am.",
    "It's probably fine.",
    "This is a test of pure willpower.",
    "Statistically, most people cave by now.",
    "The button is judging your restraint.",
    "Okay now it's just showing off.",
    "This is genuinely impressive.",
    "Are you even trying to press it?",
  ];

  function render() {
    host.innerHTML = `
      <p style="color:var(--text-muted); font-size:14px; max-width:280px;">${taunts[Math.min(Math.floor(seconds / 4), taunts.length - 1)]}</p>
      <button id="thebtn" aria-label="Do not press"
        style="width:150px;height:150px;border-radius:50%;border:none;
        background:radial-gradient(circle at 35% 30%, #ff5b8f, #b3003d);
        box-shadow:0 0 40px rgba(255,46,154,0.55), inset 0 -6px 12px rgba(0,0,0,0.35);
        color:#fff;font-family:var(--font-display);font-size:11px;letter-spacing:.05em;
        cursor:pointer;">DO NOT<br>PRESS</button>
      <p style="color:var(--text); font-size:13px;">Resisted for <b style="color:var(--lime);">${seconds}s</b></p>`;
    document.getElementById("thebtn").addEventListener("click", onPress);
  }

  function tick() {
    seconds++;
    api.setScore(seconds);
    render();
  }

  function onPress() {
    if (pressed) return;
    pressed = true;
    clearInterval(ticker);
    const verdicts = seconds < 3
      ? "Zero self-control. Respect."
      : seconds < 10
      ? "A valiant, brief effort."
      : seconds < 30
      ? "Genuinely solid willpower."
      : "You held out an unreasonably long time. Impressive and a little concerning.";
    api.win(`You resisted for ${seconds} seconds before caving.<br><br>${verdicts}`);
  }

  function reset() {
    seconds = 0; pressed = false;
    api.setScore(0);
    clearInterval(ticker);
    ticker = setInterval(tick, 1000);
    render();
  }

  reset();
  return {
    start() {},
    restart() { reset(); },
    pause() { clearInterval(ticker); },
    resume() { ticker = setInterval(tick, 1000); },
    destroy() { clearInterval(ticker); },
  };
};

/* ===================== ABSURD CHOICES ===================== */
window.GameEngines.trolleyAbsurd = function (host, api) {
  nv_style(host);
  api.hideTimer();

  const dilemmas = [
    { q: "You can have unlimited pizza for life, but it's always slightly too cold.", a: "Take it", b: "Refuse", tag: { a: "pragmatist", b: "purist" } },
    { q: "You can teleport anywhere instantly, but every trip smells faintly of wet dog.", a: "Teleport forever", b: "Keep walking", tag: { a: "pragmatist", b: "purist" } },
    { q: "You must give up either music or movies, forever.", a: "Give up music", b: "Give up movies", tag: { a: "visual", b: "audio" } },
    { q: "A goose has taken your parking spot and is staring you down.", a: "Wait it out", b: "Confront the goose", tag: { a: "patient", b: "bold" } },
    { q: "You can know the exact date you'll die, but not the cause.", a: "I want to know", b: "Keep the mystery", tag: { a: "planner", b: "drifter" } },
    { q: "Every lie you tell from now on is instantly obvious to everyone — but so is everyone else's.", a: "Accept it", b: "Decline", tag: { a: "bold", b: "patient" } },
    { q: "You can talk to animals, but they mostly have complaints.", a: "Worth it", b: "Not worth it", tag: { a: "bold", b: "purist" } },
    { q: "One button erases your worst memory. It also erases a random good one.", a: "Press it", b: "Leave it", tag: { a: "planner", b: "drifter" } },
    { q: "You get 10x the strength, but sneeze at full volume like a foghorn.", a: "Take the strength", b: "Stay normal", tag: { a: "bold", b: "purist" } },
    { q: "You can rewind time 10 seconds once a day, but aging speeds up to match.", a: "Take the power", b: "Pass", tag: { a: "pragmatist", b: "drifter" } },
  ];

  let i = 0, tally = {};

  function render() {
    if (i >= dilemmas.length) return finish();
    const d = dilemmas[i];
    host.innerHTML = `
      <p style="color:var(--text-muted); font-size:12px; letter-spacing:.05em; text-transform:uppercase;">Choice ${i + 1} of ${dilemmas.length}</p>
      <p style="font-size:16px; max-width:340px; line-height:1.5;">${d.q}</p>
      <div style="display:flex; gap:12px; flex-wrap:wrap; justify-content:center; margin-top:6px;">
        <button data-side="a" class="btn btn--primary" style="min-width:130px;">${d.a}</button>
        <button data-side="b" class="btn btn--ghost" style="min-width:130px;">${d.b}</button>
      </div>`;
    host.querySelectorAll("[data-side]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const side = btn.getAttribute("data-side");
        const tag = d.tag[side];
        tally[tag] = (tally[tag] || 0) + 1;
        i++;
        api.setScore(i);
        render();
      });
    });
  }

  function finish() {
    const top = Object.entries(tally).sort((x, y) => y[1] - x[1])[0];
    const labels = {
      pragmatist: "The Pragmatist — you take the deal, discomfort and all.",
      purist: "The Purist — some prices aren't worth paying.",
      bold: "The Bold One — you lean toward chaos.",
      patient: "The Patient One — you wait things out.",
      planner: "The Planner — certainty over comfort.",
      drifter: "The Drifter — some things are better left unknown.",
      visual: "Team Movies — pictures win.",
      audio: "Team Music — sound wins.",
    };
    api.win(`Your verdict:<br><br><b>${labels[top ? top[0] : "drifter"]}</b>`);
  }

  function reset() {
    i = 0; tally = {};
    api.setScore(0);
    render();
  }

  reset();
  return { start() {}, restart() { reset(); }, pause() {}, resume() {}, destroy() {} };
};

/* ===================== SCALE OF THE UNIVERSE ===================== */
window.GameEngines.scaleOfUniverse = function (host, api) {
  nv_style(host);
  host.style.gap = "10px";
  api.hideTimer();

  // meters, name, fun fact — spans a hydrogen atom to the observable universe
  const steps = [
    { m: 1e-10, name: "A hydrogen atom", fact: "About one ten-billionth of a meter across." },
    { m: 1e-8, name: "A strand of DNA", fact: "The double helix is about 2 nanometers wide." },
    { m: 1e-6, name: "A red blood cell", fact: "Roughly 7 micrometers across." },
    { m: 1e-4, name: "A grain of sand", fact: "About the width of a human hair, times a few." },
    { m: 1e-3, name: "A grain of rice", fact: "A few millimeters long." },
    { m: 1e-1, name: "A house cat", fact: "Nose to tail, give or take." },
    { m: 1.8, name: "An adult human", fact: "You, roughly, standing up." },
    { m: 30, name: "A blue whale", fact: "The largest animal to ever exist." },
    { m: 330, name: "The Eiffel Tower", fact: "330 meters, antenna included." },
    { m: 8849, name: "Mount Everest", fact: "Highest point above sea level on Earth." },
    { m: 1.27e7, name: "Planet Earth", fact: "About 12,700 km across." },
    { m: 1.4e9, name: "The Sun", fact: "You could fit over a million Earths inside it." },
    { m: 1.4e13, name: "Our Solar System", fact: "Out to Neptune's orbit, roughly." },
    { m: 9.5e15, name: "One light-year", fact: "The distance light travels in a year." },
    { m: 4e16, name: "Distance to Proxima Centauri", fact: "Our nearest neighboring star." },
    { m: 9.5e20, name: "The Milky Way galaxy", fact: "About 100,000 light-years across." },
    { m: 2.5e22, name: "Distance to Andromeda", fact: "Our nearest large galactic neighbor." },
    { m: 8.8e26, name: "The observable universe", fact: "About 93 billion light-years across — the edge of what we can ever see." },
  ];

  function fmt(m) {
    if (m < 1e-6) return (m * 1e9).toFixed(2) + " nm";
    if (m < 1e-3) return (m * 1e6).toFixed(2) + " µm";
    if (m < 1) return (m * 1000).toFixed(1) + " mm";
    if (m < 1000) return m.toFixed(1) + " m";
    if (m < 1e6) return (m / 1000).toFixed(0) + " km";
    if (m < 9.5e15) return (m / 1000).toLocaleString() + " km";
    return (m / 9.46e15).toPrecision(3) + " light-years";
  }

  function render(idx) {
    const s = steps[idx];
    // visual size: log-scale the circle diameter between 14px and 220px
    const minLog = Math.log10(steps[0].m), maxLog = Math.log10(steps[steps.length - 1].m);
    const t = (Math.log10(s.m) - minLog) / (maxLog - minLog);
    const px = 14 + t * 206;

    host.innerHTML = `
      <p style="color:var(--text-muted); font-size:12px; text-transform:uppercase; letter-spacing:.05em;">${idx + 1} / ${steps.length}</p>
      <div style="height:130px; display:flex; align-items:center; justify-content:center;">
        <div style="width:${px}px; height:${px}px; border-radius:50%;
          background:radial-gradient(circle at 35% 30%, var(--cyan), #005b66);
          box-shadow:0 0 ${Math.max(10, px / 4)}px rgba(0,229,255,0.5);"></div>
      </div>
      <h3 style="font-family:var(--font-display); font-size:14px; margin:4px 0;">${s.name}</h3>
      <p style="color:var(--cyan); font-family:var(--font-mono); font-size:13px;">${fmt(s.m)}</p>
      <p style="color:var(--text-muted); font-size:12.5px; max-width:300px;">${s.fact}</p>
      <input id="scaleRange" type="range" min="0" max="${steps.length - 1}" value="${idx}" step="1"
        style="width:min(300px,80%); margin-top:10px; accent-color:var(--cyan);">
      <p style="color:var(--text-muted); font-size:11px;">Drag from a hydrogen atom to the edge of the observable universe.</p>`;

    const range = document.getElementById("scaleRange");
    range.addEventListener("input", (e) => {
      const v = +e.target.value;
      api.setScore(v);
      render(v);
    });
  }

  render(0);
  return { start() {}, restart() { render(0); api.setScore(0); }, pause() {}, resume() {}, destroy() {} };
};

/* ===================== UNIVERSAL ODDS CALCULATOR ===================== */
window.GameEngines.wizardOdds = function (host, api) {
  nv_style(host);
  api.hideTimer();

  const factors = [
    { id: "grass", label: "Touched grass today", weight: 7 },
    { id: "hex", label: "Know what a hex color code is", weight: 11 },
    { id: "dog", label: "Petted a dog this week", weight: 5 },
    { id: "plant", label: "Own a houseplant that's still alive", weight: 6 },
    { id: "midnight", label: "Awake past midnight regularly", weight: 9 },
    { id: "left", label: "Left-handed", weight: 4 },
  ];
  let checked = {};

  function computeOdds() {
    let base = 3;
    factors.forEach((f) => { if (checked[f.id]) base += f.weight; });
    return Math.min(97, base);
  }

  function render() {
    const odds = computeOdds();
    api.setScore(odds);
    host.innerHTML = `
      <p style="font-family:var(--font-display); font-size:13px; margin-bottom:2px;">Chance you are secretly a wizard</p>
      <p style="font-family:var(--font-display); font-size:34px; color:var(--lime); text-shadow:0 0 18px rgba(198,255,61,0.5);">${odds}%</p>
      <div style="display:flex; flex-direction:column; gap:8px; align-items:flex-start; margin-top:8px;">
        ${factors.map(f => `
          <label style="display:flex; align-items:center; gap:8px; font-size:13.5px; cursor:pointer;">
            <input type="checkbox" data-id="${f.id}" ${checked[f.id] ? "checked" : ""} style="accent-color:var(--cyan); width:16px; height:16px;">
            ${f.label}
          </label>`).join("")}
      </div>
      <p style="color:var(--text-muted); font-size:11px; max-width:280px; margin-top:6px;">
        Scientifically rigorous. Do not fact-check this.
      </p>`;
    host.querySelectorAll("input[type=checkbox]").forEach((cb) => {
      cb.addEventListener("change", (e) => {
        checked[e.target.getAttribute("data-id")] = e.target.checked;
        render();
      });
    });
  }

  function reset() {
    checked = {};
    render();
  }

  reset();
  return { start() {}, restart() { reset(); }, pause() {}, resume() {}, destroy() {} };
};
