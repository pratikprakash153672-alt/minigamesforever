/* ===========================================================
   BRAIN-GAMES.JS — math, memory & trivia DOM games.
   =========================================================== */
window.GameEngines = window.GameEngines || {};

function bg_style(host) {
  host.style.display = "flex";
  host.style.flexDirection = "column";
  host.style.alignItems = "center";
  host.style.justifyContent = "center";
  host.style.gap = "14px";
  host.style.padding = "16px";
  host.style.textAlign = "center";
}

/* ===================== MATH QUIZ ===================== */
window.GameEngines.mathQuiz = function (host, api) {
  bg_style(host);
  let a, b, op, answer, timeLeft, timerId;
  function reset() {
    timeLeft = 45;
    api.setScore(0); api.setTimer(timeLeft);
    clearInterval(timerId);
    timerId = setInterval(() => { timeLeft--; api.setTimer(timeLeft); if (timeLeft <= 0) { clearInterval(timerId); api.gameOver(api.getScore()); } }, 1000);
    nextQ();
  }
  function nextQ() {
    const ops = ["+", "-", "×"];
    op = ops[Math.floor(Math.random() * ops.length)];
    a = Math.floor(Math.random() * 20) + 1;
    b = Math.floor(Math.random() * 20) + 1;
    if (op === "-" && b > a) [a, b] = [b, a];
    answer = op === "+" ? a + b : op === "-" ? a - b : a * b;
    render();
  }
  function render() {
    host.innerHTML = `
      <p style="font-size:32px;font-weight:800;">${a} ${op} ${b} = ?</p>
      <input id="ans" type="number" inputmode="numeric" style="width:140px;padding:12px;text-align:center;font-size:20px;background:var(--surface-2);border:1px solid var(--line);border-radius:8px;color:var(--text);">
      <button class="btn btn--primary" id="submit">Submit</button>`;
    const input = document.getElementById("ans");
    const submit = () => { if (+input.value === answer) api.addScore(10); nextQ(); };
    document.getElementById("submit").addEventListener("click", submit);
    input.addEventListener("keydown", e => { if (e.key === "Enter") submit(); });
    input.focus();
  }
  reset();
  return { start(){}, restart(){ clearInterval(timerId); reset(); }, pause(){ clearInterval(timerId); }, resume(){ timerId = setInterval(()=>{ timeLeft--; api.setTimer(timeLeft); if (timeLeft<=0){ clearInterval(timerId); api.gameOver(api.getScore()); } },1000); }, destroy(){ clearInterval(timerId); api.hideTimer(); } };
};

/* ===================== FAST CALCULATION (multiple choice) ===================== */
window.GameEngines.fastCalculation = function (host, api) {
  bg_style(host);
  let q, choices, timeLeft, timerId;
  function reset() {
    timeLeft = 40;
    api.setScore(0); api.setTimer(timeLeft);
    clearInterval(timerId);
    timerId = setInterval(() => { timeLeft--; api.setTimer(timeLeft); if (timeLeft <= 0) { clearInterval(timerId); api.gameOver(api.getScore()); } }, 1000);
    nextQ();
  }
  function nextQ() {
    const a = Math.floor(Math.random() * 12) + 1, b = Math.floor(Math.random() * 12) + 1;
    const correct = a * b;
    q = `${a} × ${b}`;
    const set = new Set([correct]);
    while (set.size < 4) set.add(correct + Math.floor(Math.random() * 20) - 10);
    choices = [...set].sort(() => Math.random() - 0.5).map(v => ({ v, correct: v === correct }));
    render();
  }
  function render() {
    host.innerHTML = `<p style="font-size:28px;font-weight:800;">${q}</p>
      <div style="display:grid;grid-template-columns:repeat(2,110px);gap:10px;">
      ${choices.map(c=>`<button data-v="${c.correct}" class="btn btn--ghost">${c.v}</button>`).join("")}
      </div>`;
    host.querySelectorAll("button").forEach(btn=>btn.addEventListener("click",()=>{
      if (btn.getAttribute("data-v")==="true") api.addScore(10);
      nextQ();
    }));
  }
  reset();
  return { start(){}, restart(){ clearInterval(timerId); reset(); }, pause(){ clearInterval(timerId); }, resume(){ timerId = setInterval(()=>{ timeLeft--; api.setTimer(timeLeft); if (timeLeft<=0){ clearInterval(timerId); api.gameOver(api.getScore()); } },1000); }, destroy(){ clearInterval(timerId); api.hideTimer(); } };
};

/* ===================== MEMORY NUMBERS ===================== */
window.GameEngines.memoryNumbers = function (host, api) {
  bg_style(host);
  let level, sequence, phase;
  function reset() { level = 3; api.setScore(0); nextLevel(); }
  function nextLevel() {
    sequence = Array.from({ length: level }, () => Math.floor(Math.random() * 10)).join("");
    phase = "show";
    render();
    setTimeout(() => { phase = "input"; render(); }, 1200 + level * 300);
  }
  function render() {
    if (phase === "show") {
      host.innerHTML = `<p style="color:var(--text-muted);font-size:13px;">Memorize this number:</p>
        <p style="font-family:var(--font-mono);font-size:36px;color:var(--lime);letter-spacing:4px;">${sequence}</p>`;
    } else {
      host.innerHTML = `<p style="color:var(--text-muted);font-size:13px;">Level ${level - 2} — Type what you saw:</p>
        <input id="ans" inputmode="numeric" style="width:200px;padding:12px;text-align:center;font-size:20px;background:var(--surface-2);border:1px solid var(--line);border-radius:8px;color:var(--text);">
        <button class="btn btn--primary" id="submit">Submit</button>`;
      const input = document.getElementById("ans");
      const submit = () => {
        if (input.value === sequence) { api.addScore(level * 5); level++; nextLevel(); }
        else api.gameOver(api.getScore(), `You reached level ${level - 2}`);
      };
      document.getElementById("submit").addEventListener("click", submit);
      input.addEventListener("keydown", e => { if (e.key === "Enter") submit(); });
      input.focus();
    }
  }
  reset();
  return { start(){}, restart(){ reset(); }, pause(){}, resume(){}, destroy(){} };
};

/* ===================== GUESS THE NUMBER ===================== */
window.GameEngines.guessNumber = function (host, api) {
  bg_style(host);
  let secret, tries, maxTries;
  function reset() {
    secret = Math.floor(Math.random() * 100) + 1;
    tries = 0; maxTries = 8;
    api.setScore(0);
    render("Guess a number between 1 and 100");
  }
  function render(msg) {
    host.innerHTML = `
      <p style="color:var(--text-muted);font-size:13px;">Attempts left: ${maxTries - tries}</p>
      <p style="font-size:15px;">${msg}</p>
      <div style="display:flex;gap:8px;">
        <input id="ans" type="number" style="width:120px;padding:12px;text-align:center;font-size:18px;background:var(--surface-2);border:1px solid var(--line);border-radius:8px;color:var(--text);">
        <button class="btn btn--primary" id="submit">Guess</button>
      </div>`;
    const input = document.getElementById("ans");
    const submit = () => {
      const g = +input.value;
      tries++;
      if (g === secret) { api.addScore(Math.max(10, (maxTries - tries + 1) * 15)); api.win(`Correct! It was ${secret}, in ${tries} tries.`); return; }
      if (tries >= maxTries) { api.gameOver(api.getScore(), `Out of tries — it was ${secret}`); return; }
      render(g < secret ? "Higher! 📈" : "Lower! 📉");
    };
    document.getElementById("submit").addEventListener("click", submit);
    input.addEventListener("keydown", e => { if (e.key === "Enter") submit(); });
    input.focus();
  }
  reset();
  return { start(){}, restart(){ reset(); }, pause(){}, resume(){}, destroy(){} };
};

/* ===================== PATTERN MEMORY ===================== */
window.GameEngines.patternMemory = function (host, api) {
  bg_style(host);
  const colors = ["#ff2e9a", "#00e5ff", "#c6ff3d", "#ffb32c"];
  let pattern, userStep, level, showing;
  function reset() { pattern = []; level = 0; api.setScore(0); nextLevel(); }
  function nextLevel() {
    level++;
    pattern.push(Math.floor(Math.random() * 4));
    userStep = 0;
    showPattern();
  }
  function showPattern() {
    showing = true;
    render();
    let i = 0;
    const iv = setInterval(() => {
      flashTile(pattern[i]);
      i++;
      if (i >= pattern.length) { clearInterval(iv); setTimeout(() => { showing = false; render(); }, 400); }
    }, 650);
  }
  let flashTarget = null;
  function flashTile(i) { flashTarget = i; render(); setTimeout(() => { flashTarget = null; render(); }, 350); }
  function render() {
    host.innerHTML = `<p style="color:var(--text-muted);font-size:13px;">Level ${level} — ${showing ? "Watch..." : "Repeat the pattern"}</p>
      <div style="display:grid;grid-template-columns:repeat(2,90px);gap:8px;">
      ${colors.map((c,i)=>`<button data-i="${i}" ${showing?"disabled":""} style="width:90px;height:90px;border-radius:12px;background:${c};opacity:${flashTarget===i?1:0.45};border:none;"></button>`).join("")}
      </div>`;
    host.querySelectorAll("button").forEach(btn=>btn.addEventListener("click",()=>{
      const i = +btn.getAttribute("data-i");
      flashTile(i);
      if (i === pattern[userStep]) {
        userStep++;
        if (userStep === pattern.length) { api.addScore(level * 10); setTimeout(nextLevel, 500); }
      } else {
        api.gameOver(api.getScore(), `You reached level ${level}`);
      }
    }));
  }
  reset();
  return { start(){}, restart(){ reset(); }, pause(){}, resume(){}, destroy(){} };
};

/* ===================== TRUE OR FALSE ===================== */
window.GameEngines.trueOrFalse = function (host, api) {
  bg_style(host);
  const facts = [
    ["The sun rises in the east.", true], ["A triangle has four sides.", false],
    ["Water boils at 100°C at sea level.", true], ["The Great Wall of China is visible from the Moon with the naked eye.", false],
    ["Octopuses have three hearts.", true], ["Bats are blind.", false],
    ["The Pacific is the largest ocean.", true], ["Humans have 206 bones as adults.", true],
    ["Sharks are mammals.", false], ["Lightning never strikes the same place twice.", false],
    ["Honey never spoils.", true], ["The Eiffel Tower is in Rome.", false],
  ];
  let round, order, timeLeft, timerId;
  function reset() {
    order = [...facts].sort(() => Math.random() - 0.5);
    round = 0; api.setScore(0);
    timeLeft = 40; api.setTimer(timeLeft);
    clearInterval(timerId);
    timerId = setInterval(() => { timeLeft--; api.setTimer(timeLeft); if (timeLeft <= 0) { clearInterval(timerId); api.gameOver(api.getScore()); } }, 1000);
    render();
  }
  function render() {
    if (round >= order.length) { clearInterval(timerId); api.gameOver(api.getScore()); return; }
    const [text] = order[round];
    host.innerHTML = `<p style="font-size:18px;max-width:420px;">${text}</p>
      <div style="display:flex;gap:14px;">
        <button class="btn btn--primary" id="t">True</button>
        <button class="btn btn--ghost" id="f">False</button>
      </div>`;
    document.getElementById("t").addEventListener("click", () => answer(true));
    document.getElementById("f").addEventListener("click", () => answer(false));
  }
  function answer(v) {
    if (order[round][1] === v) api.addScore(10);
    round++;
    render();
  }
  reset();
  return { start(){}, restart(){ clearInterval(timerId); reset(); }, pause(){ clearInterval(timerId); }, resume(){ timerId = setInterval(()=>{ timeLeft--; api.setTimer(timeLeft); if (timeLeft<=0){ clearInterval(timerId); api.gameOver(api.getScore()); } },1000); }, destroy(){ clearInterval(timerId); api.hideTimer(); } };
};

/* ===================== ODD ONE OUT ===================== */
window.GameEngines.oddOneOut = function (host, api) {
  bg_style(host);
  const sets = [
    { items: ["🍎","🍌","🍇","🚗"], odd: "🚗" },
    { items: ["🐶","🐱","🐭","🌵"], odd: "🌵" },
    { items: ["⚽","🏀","🎾","📚"], odd: "📚" },
    { items: ["🔺","🔺","🔺","🔷"], odd: "🔷" },
    { items: ["🚗","🚕","🚙","✈️"], odd: "✈️" },
    { items: ["🥕","🥦","🍅","🎸"], odd: "🎸" },
    { items: ["☀️","🌙","⭐","🍕"], odd: "🍕" },
    { items: ["🎹","🥁","🎺","🖥️"], odd: "🖥️" },
  ];
  let round, order;
  function reset() { order = [...sets].sort(()=>Math.random()-0.5); round = 0; api.setScore(0); render(); }
  function render() {
    if (round >= order.length) { api.gameOver(api.getScore()); return; }
    const set = order[round];
    const shuffled = [...set.items].sort(() => Math.random() - 0.5);
    host.innerHTML = `<p style="color:var(--text-muted);font-size:13px;">Which one doesn't belong?</p>
      <div style="display:grid;grid-template-columns:repeat(2,90px);gap:10px;">
      ${shuffled.map(it=>`<button data-v="${it===set.odd}" style="font-size:32px;height:80px;background:var(--surface-2);border:1px solid var(--line);border-radius:12px;">${it}</button>`).join("")}
      </div>`;
    host.querySelectorAll("button").forEach(btn=>btn.addEventListener("click",()=>{
      if (btn.getAttribute("data-v")==="true") api.addScore(10);
      round++; render();
    }));
  }
  reset();
  return { start(){}, restart(){ reset(); }, pause(){}, resume(){}, destroy(){} };
};

/* ===================== SEQUENCE PUZZLE ===================== */
window.GameEngines.sequencePuzzle = function (host, api) {
  bg_style(host);
  let round, seq, answer, choices;
  function reset() { round = 0; api.setScore(0); nextQ(); }
  function nextQ() {
    if (round >= 8) { api.gameOver(api.getScore()); return; }
    round++;
    const type = Math.floor(Math.random() * 3);
    const start = Math.floor(Math.random() * 10) + 1;
    const step = Math.floor(Math.random() * 4) + 2;
    if (type === 0) { seq = [0,1,2,3].map(i => start + i * step); answer = start + 4 * step; }
    else if (type === 1) { seq = [0,1,2,3].map(i => start * Math.pow(2, i)); answer = start * Math.pow(2, 4); }
    else { seq = [0,1,2,3].map(i => start + i * i); answer = start + 16; }
    const set = new Set([answer]);
    while (set.size < 4) set.add(answer + Math.floor(Math.random() * 10) - 5);
    choices = [...set].sort(() => Math.random() - 0.5);
    render();
  }
  function render() {
    host.innerHTML = `<p style="color:var(--text-muted);font-size:13px;">What comes next?</p>
      <p style="font-family:var(--font-mono);font-size:22px;color:var(--lime);">${seq.join(", ")}, ?</p>
      <div style="display:grid;grid-template-columns:repeat(2,90px);gap:10px;">
      ${choices.map(c=>`<button data-v="${c}" class="btn btn--ghost">${c}</button>`).join("")}
      </div>`;
    host.querySelectorAll("button").forEach(btn=>btn.addEventListener("click",()=>{
      if (+btn.getAttribute("data-v")===answer) api.addScore(10);
      nextQ();
    }));
  }
  reset();
  return { start(){}, restart(){ reset(); }, pause(){}, resume(){}, destroy(){} };
};

/* ===================== GENERAL KNOWLEDGE QUIZ ===================== */
window.GameEngines.generalKnowledge = function (host, api) {
  bg_style(host);
  const bank = [
    { q: "What is the capital of Japan?", a: ["Tokyo","Osaka","Kyoto","Nagoya"], c: 0 },
    { q: "Which planet is known as the Red Planet?", a: ["Venus","Mars","Jupiter","Saturn"], c: 1 },
    { q: "How many continents are there?", a: ["5","6","7","8"], c: 2 },
    { q: "What is the largest mammal?", a: ["Elephant","Blue Whale","Giraffe","Hippo"], c: 1 },
    { q: "Who wrote Romeo and Juliet?", a: ["Dickens","Shakespeare","Austen","Tolkien"], c: 1 },
    { q: "What gas do plants absorb from the air?", a: ["Oxygen","Nitrogen","Carbon Dioxide","Helium"], c: 2 },
    { q: "What is the smallest prime number?", a: ["0","1","2","3"], c: 2 },
    { q: "Which ocean is the largest?", a: ["Atlantic","Indian","Arctic","Pacific"], c: 3 },
    { q: "What is the chemical symbol for gold?", a: ["Ag","Au","Gd","Go"], c: 1 },
    { q: "How many strings does a standard guitar have?", a: ["4","5","6","7"], c: 2 },
  ];
  let round, order;
  function reset() { order = [...bank].sort(() => Math.random() - 0.5); round = 0; api.setScore(0); render(); }
  function render() {
    if (round >= order.length) { api.gameOver(api.getScore()); return; }
    const item = order[round];
    host.innerHTML = `<p style="color:var(--text-muted);font-size:12px;">Question ${round+1}/${order.length}</p>
      <p style="font-size:18px;max-width:420px;">${item.q}</p>
      <div style="display:grid;grid-template-columns:repeat(2,140px);gap:10px;">
      ${item.a.map((opt,i)=>`<button data-v="${i===item.c}" class="btn btn--ghost">${opt}</button>`).join("")}
      </div>`;
    host.querySelectorAll("button").forEach(btn=>btn.addEventListener("click",()=>{
      if (btn.getAttribute("data-v")==="true") api.addScore(10);
      round++; render();
    }));
  }
  reset();
  return { start(){}, restart(){ reset(); }, pause(){}, resume(){}, destroy(){} };
};

/* ===================== TYPING SPEED TEST ===================== */
window.GameEngines.typingSpeed = function (host, api) {
  bg_style(host);
  const sentences = [
    "the quick brown fox jumps over the lazy dog",
    "practice makes perfect every single day",
    "browser games are fun and free to play",
    "keep calm and keep typing fast",
    "great things never come from comfort zones",
  ];
  let sentence, startTime, done;
  function reset() {
    sentence = sentences[Math.floor(Math.random() * sentences.length)];
    startTime = null; done = false;
    api.setScore(0);
    render();
  }
  function render() {
    host.innerHTML = `<p style="color:var(--text-muted);font-size:13px;">Type this sentence as fast as you can:</p>
      <p style="font-size:16px;max-width:460px;color:var(--lime);font-family:var(--font-mono);">${sentence}</p>
      <textarea id="typebox" rows="3" style="width:90%;max-width:460px;background:var(--surface-2);border:1px solid var(--line);border-radius:8px;color:var(--text);padding:10px;font-size:15px;" placeholder="Start typing here..."></textarea>
      <p id="wpm" style="color:var(--text-muted);font-size:13px;"></p>`;
    const box = document.getElementById("typebox");
    box.addEventListener("input", () => {
      if (!startTime) startTime = performance.now();
      if (box.value.trim() === sentence) {
        const minutes = (performance.now() - startTime) / 60000;
        const words = sentence.split(" ").length;
        const wpm = Math.round(words / Math.max(minutes, 0.01));
        api.setScore(wpm);
        done = true;
        api.win(`${wpm} WPM — nice typing!`);
      }
    });
    box.focus();
  }
  reset();
  return { start(){}, restart(){ reset(); }, pause(){}, resume(){}, destroy(){} };
};
