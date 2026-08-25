/* ===========================================================
   CASUAL-GAMES.JS — quick click/reaction style DOM games.
   =========================================================== */
window.GameEngines = window.GameEngines || {};

function cs_style(host) {
  host.style.display = "flex";
  host.style.flexDirection = "column";
  host.style.alignItems = "center";
  host.style.justifyContent = "center";
  host.style.gap = "14px";
  host.style.padding = "16px";
  host.style.position = "relative";
  host.style.height = "100%";
}

/* ===================== CLICKER ===================== */
window.GameEngines.clicker = function (host, api) {
  cs_style(host);
  let count, perClick, timeLeft, timerId;
  function reset() {
    count = 0; perClick = 1; timeLeft = 30;
    api.setScore(0); api.setTimer(timeLeft);
    clearInterval(timerId);
    timerId = setInterval(() => {
      timeLeft--; api.setTimer(timeLeft);
      if (timeLeft <= 0) { clearInterval(timerId); api.gameOver(count); }
    }, 1000);
    render();
  }
  function render() {
    host.innerHTML = `
      <p style="color:var(--text-muted);font-size:13px;">Click as much as you can before time runs out!</p>
      <button id="clickbtn" class="btn btn--primary" style="width:160px;height:160px;border-radius:50%;font-size:22px;">👆<br>${count}</button>
      <p style="color:var(--text-muted);font-size:12px;">Per click: ${perClick}${perClick>1?" (upgraded!)":""}</p>`;
    document.getElementById("clickbtn").addEventListener("click", () => {
      count += perClick;
      api.setScore(count);
      if (count > 0 && count % 50 === 0) perClick++;
      render();
    });
  }
  reset();
  return { start(){}, restart(){ clearInterval(timerId); reset(); }, pause(){ clearInterval(timerId); }, resume(){ timerId = setInterval(()=>{ timeLeft--; api.setTimer(timeLeft); if (timeLeft<=0){ clearInterval(timerId); api.gameOver(count); } },1000); }, destroy(){ clearInterval(timerId); api.hideTimer(); } };
};

/* ===================== REACTION TEST ===================== */
window.GameEngines.reactionTest = function (host, api) {
  cs_style(host);
  let state, waitTimeout, startTime, round, total;
  function reset() {
    round = 0; total = 0;
    api.setScore(0);
    nextRound();
  }
  function nextRound() {
    if (round >= 5) { api.gameOver(Math.round(total / 5), `Average reaction: ${Math.round(total / 5)}ms`); return; }
    state = "waiting";
    render();
    const delay = 1200 + Math.random() * 2200;
    clearTimeout(waitTimeout);
    waitTimeout = setTimeout(() => { state = "go"; startTime = performance.now(); render(); }, delay);
  }
  function tap() {
    if (state === "waiting") { state = "early"; render(); setTimeout(nextRound, 900); return; }
    if (state === "go") {
      const t = performance.now() - startTime;
      total += t;
      round++;
      api.setScore(Math.round(total / round));
      state = "result";
      render(t);
      setTimeout(nextRound, 800);
    }
  }
  function render(t) {
    const bg = state === "go" ? "#c6ff3d" : state === "early" ? "#ff2e9a" : "var(--surface-2)";
    host.innerHTML = `
      <p style="color:var(--text-muted);font-size:13px;">Round ${round + 1}/5</p>
      <button id="pad" style="width:220px;height:220px;border-radius:20px;border:none;background:${bg};font-weight:800;font-size:16px;color:#051018;">
        ${state === "waiting" ? "Wait for green..." : state === "go" ? "TAP NOW!" : state === "early" ? "Too soon!" : `${Math.round(t)}ms`}
      </button>`;
    document.getElementById("pad").addEventListener("click", tap);
  }
  reset();
  return { start(){}, restart(){ clearTimeout(waitTimeout); reset(); }, pause(){ clearTimeout(waitTimeout); }, resume(){}, destroy(){ clearTimeout(waitTimeout); } };
};

/* ===================== COLOR GUESS ===================== */
window.GameEngines.colorGuess = function (host, api) {
  cs_style(host);
  const palette = [
    ["Crimson", "#dc143c"], ["Teal", "#008080"], ["Gold", "#ffd700"], ["Indigo", "#4b0082"],
    ["Coral", "#ff7f50"], ["Olive", "#808000"], ["Orchid", "#da70d6"], ["Navy", "#000080"],
    ["Turquoise", "#40e0d0"], ["Salmon", "#fa8072"], ["Slate Blue", "#6a5acd"], ["Chartreuse", "#7fff00"],
  ];
  let round, choices, answer;
  function reset() { round = 0; api.setScore(0); nextRound(); }
  function nextRound() {
    if (round >= 8) { api.gameOver(api.getScore()); return; }
    const shuffled = [...palette].sort(() => Math.random() - 0.5).slice(0, 4);
    answer = shuffled[Math.floor(Math.random() * shuffled.length)];
    choices = shuffled;
    round++;
    render();
  }
  function render() {
    host.innerHTML = `
      <p style="color:var(--text-muted);font-size:13px;">Round ${round}/8 — Find:</p>
      <p style="font-size:22px;font-weight:800;color:var(--text);">${answer[0]}</p>
      <div style="display:grid;grid-template-columns:repeat(2,90px);gap:10px;">
        ${choices.map(c => `<button data-c="${c[0]}" style="height:70px;border-radius:10px;border:2px solid var(--line);background:${c[1]};"></button>`).join("")}
      </div>`;
    host.querySelectorAll("button").forEach(btn => btn.addEventListener("click", () => {
      if (btn.getAttribute("data-c") === answer[0]) api.addScore(10);
      nextRound();
    }));
  }
  reset();
  return { start(){}, restart(){ reset(); }, pause(){}, resume(){}, destroy(){} };
};

/* ===================== WHACK-A-MOLE ===================== */
window.GameEngines.whackAMole = function (host, api) {
  cs_style(host);
  const holes = 9;
  let active, timeLeft, timerId, spawnId;
  function reset() {
    active = -1; timeLeft = 30;
    api.setScore(0); api.setTimer(timeLeft);
    clearInterval(timerId); clearInterval(spawnId);
    timerId = setInterval(() => { timeLeft--; api.setTimer(timeLeft); if (timeLeft <= 0) { clearInterval(timerId); clearInterval(spawnId); api.gameOver(api.getScore()); } }, 1000);
    spawnId = setInterval(spawn, 750);
    render();
  }
  function spawn() { active = Math.floor(Math.random() * holes); render(); }
  function render() {
    host.innerHTML = `<div style="display:grid;grid-template-columns:repeat(3,80px);gap:10px;">
      ${Array.from({length:holes},(_,i)=>`<button data-i="${i}" style="width:80px;height:80px;border-radius:50%;background:var(--surface-2);border:2px solid var(--line);font-size:32px;">${i===active?"🐹":""}</button>`).join("")}
    </div>`;
    host.querySelectorAll("button").forEach(btn=>btn.addEventListener("click",()=>{
      const i = +btn.getAttribute("data-i");
      if (i === active) { api.addScore(10); active = -1; render(); }
    }));
  }
  reset();
  return { start(){}, restart(){ clearInterval(timerId); clearInterval(spawnId); reset(); }, pause(){ clearInterval(timerId); clearInterval(spawnId); }, resume(){ timerId = setInterval(()=>{ timeLeft--; api.setTimer(timeLeft); if (timeLeft<=0){ clearInterval(timerId); clearInterval(spawnId); api.gameOver(api.getScore()); } },1000); spawnId = setInterval(spawn,750); }, destroy(){ clearInterval(timerId); clearInterval(spawnId); api.hideTimer(); } };
};

/* ===================== QUICK TAP ===================== */
window.GameEngines.quickTap = function (host, api) {
  cs_style(host);
  const gridSize = 9;
  let target, round, roundTimeout;
  function reset() { round = 0; api.setScore(0); nextRound(); }
  function nextRound() {
    if (round >= 12) { api.gameOver(api.getScore()); return; }
    target = Math.floor(Math.random() * gridSize);
    round++;
    render();
    clearTimeout(roundTimeout);
    roundTimeout = setTimeout(nextRound, 1400);
  }
  function render() {
    host.innerHTML = `<p style="color:var(--text-muted);font-size:13px;">Tap the glowing tile! (${round}/12)</p>
      <div style="display:grid;grid-template-columns:repeat(3,70px);gap:8px;">
      ${Array.from({length:gridSize},(_,i)=>`<button data-i="${i}" style="width:70px;height:70px;border-radius:10px;background:${i===target?'var(--lime)':'var(--surface-2)'};border:1px solid var(--line);"></button>`).join("")}
      </div>`;
    host.querySelectorAll("button").forEach(btn=>btn.addEventListener("click",()=>{
      if (+btn.getAttribute("data-i") === target) { api.addScore(10); clearTimeout(roundTimeout); nextRound(); }
    }));
  }
  reset();
  return { start(){}, restart(){ clearTimeout(roundTimeout); reset(); }, pause(){ clearTimeout(roundTimeout); }, resume(){}, destroy(){ clearTimeout(roundTimeout); } };
};
