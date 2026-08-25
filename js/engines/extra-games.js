/* ===========================================================
   EXTRA-GAMES.JS — bonus games taking the site past 55 titles.
   =========================================================== */
window.GameEngines = window.GameEngines || {};

function eg_style(host) {
  host.style.display = "flex";
  host.style.flexDirection = "column";
  host.style.alignItems = "center";
  host.style.justifyContent = "center";
  host.style.gap = "14px";
  host.style.padding = "16px";
  host.style.textAlign = "center";
}

/* ===================== SIMON SAYS ===================== */
window.GameEngines.simonSays = function (host, api) {
  eg_style(host);
  const colors = [
    { c: "#ff2e9a", name: "up" }, { c: "#00e5ff", name: "right" },
    { c: "#c6ff3d", name: "down" }, { c: "#ffb32c", name: "left" },
  ];
  let sequence, userStep, level, showing, flashTarget;
  function reset() { sequence = []; level = 0; api.setScore(0); nextLevel(); }
  function nextLevel() {
    level++;
    sequence.push(Math.floor(Math.random() * 4));
    userStep = 0;
    playSequence();
  }
  function playSequence() {
    showing = true; render();
    let i = 0;
    const iv = setInterval(() => {
      flashTarget = sequence[i]; render();
      setTimeout(() => { flashTarget = null; render(); }, 280);
      i++;
      if (i >= sequence.length) { clearInterval(iv); setTimeout(() => { showing = false; render(); }, 400); }
    }, 550);
  }
  function render() {
    host.innerHTML = `<p style="color:var(--text-muted);font-size:13px;">Level ${level} — ${showing ? "Watch the sequence" : "Repeat it back"}</p>
      <div style="display:grid;grid-template-columns:repeat(2,80px);grid-template-rows:repeat(2,80px);gap:6px;">
      ${colors.map((c,i)=>`<button data-i="${i}" ${showing?"disabled":""} style="border-radius:12px;background:${c.c};opacity:${flashTarget===i?1:0.4};border:none;"></button>`).join("")}
      </div>`;
    host.querySelectorAll("button").forEach(btn=>btn.addEventListener("click",()=>{
      const i = +btn.getAttribute("data-i");
      flashTarget = i; render(); setTimeout(()=>{ flashTarget=null; render(); },200);
      if (i === sequence[userStep]) {
        userStep++;
        if (userStep === sequence.length) { api.addScore(level*10); setTimeout(nextLevel, 500); }
      } else {
        api.gameOver(api.getScore(), `You reached level ${level}`);
      }
    }));
  }
  reset();
  return { start(){}, restart(){ reset(); }, pause(){}, resume(){}, destroy(){} };
};

/* ===================== MAZE RUNNER ===================== */
window.GameEngines.mazeRunner = function (host, api) {
  host.innerHTML = "";
  host.style.display = "flex";
  host.style.alignItems = "center";
  host.style.justifyContent = "center";
  const canvas = document.createElement("canvas");
  host.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  function resize() {
    const rect = host.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = rect.width * dpr; canvas.height = rect.height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  const ro = new ResizeObserver(resize); ro.observe(host);

  const cols = 11, rows = 11;
  let maze, player, exit, startTime;
  function genMaze() {
    const grid = Array.from({ length: rows }, () => Array.from({ length: cols }, () => ({ n: true, s: true, e: true, w: true, visited: false })));
    const stack = [[0, 0]];
    grid[0][0].visited = true;
    while (stack.length) {
      const [r, c] = stack[stack.length - 1];
      const neighbors = [];
      if (r > 0 && !grid[r-1][c].visited) neighbors.push(["n", r-1, c]);
      if (r < rows-1 && !grid[r+1][c].visited) neighbors.push(["s", r+1, c]);
      if (c > 0 && !grid[r][c-1].visited) neighbors.push(["w", r, c-1]);
      if (c < cols-1 && !grid[r][c+1].visited) neighbors.push(["e", r, c+1]);
      if (!neighbors.length) { stack.pop(); continue; }
      const [dir, nr, nc] = neighbors[Math.floor(Math.random() * neighbors.length)];
      const opp = { n: "s", s: "n", e: "w", w: "e" };
      grid[r][c][dir] = false;
      grid[nr][nc][opp[dir]] = false;
      grid[nr][nc].visited = true;
      stack.push([nr, nc]);
    }
    return grid;
  }
  function reset() {
    maze = genMaze();
    player = { r: 0, c: 0 };
    exit = { r: rows - 1, c: cols - 1 };
    startTime = performance.now();
    api.setScore(0);
    draw();
  }
  function move(dr, dc) {
    const cell = maze[player.r][player.c];
    if (dr === -1 && cell.n) return;
    if (dr === 1 && cell.s) return;
    if (dc === -1 && cell.w) return;
    if (dc === 1 && cell.e) return;
    player.r += dr; player.c += dc;
    if (player.r === exit.r && player.c === exit.c) {
      const t = Math.round((performance.now() - startTime) / 1000);
      api.setScore(Math.max(10, 200 - t * 3));
      api.win(`Solved in ${t}s!`);
      return;
    }
    draw();
  }
  function draw() {
    const w = host.clientWidth, h = host.clientHeight;
    const size = Math.min(w, h) / Math.max(cols, rows);
    ctx.fillStyle = "#0f1330"; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#00e5ff"; ctx.lineWidth = 2;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = c * size, y = r * size, cell = maze[r][c];
      ctx.beginPath();
      if (cell.n) { ctx.moveTo(x, y); ctx.lineTo(x + size, y); }
      if (cell.s) { ctx.moveTo(x, y + size); ctx.lineTo(x + size, y + size); }
      if (cell.w) { ctx.moveTo(x, y); ctx.lineTo(x, y + size); }
      if (cell.e) { ctx.moveTo(x + size, y); ctx.lineTo(x + size, y + size); }
      ctx.stroke();
    }
    ctx.fillStyle = "#c6ff3d";
    ctx.fillRect(exit.c * size + size*0.25, exit.r * size + size*0.25, size*0.5, size*0.5);
    ctx.fillStyle = "#ff2e9a";
    ctx.beginPath(); ctx.arc(player.c * size + size/2, player.r * size + size/2, size*0.28, 0, Math.PI*2); ctx.fill();
  }
  function key(e) {
    if (e.key === "ArrowUp") move(-1, 0);
    else if (e.key === "ArrowDown") move(1, 0);
    else if (e.key === "ArrowLeft") move(0, -1);
    else if (e.key === "ArrowRight") move(0, 1);
  }
  window.addEventListener("keydown", key);
  api.showTouchControls(`
    <div class="dpad">
      <button class="dpad-up" data-k="up">▲</button>
      <button class="dpad-left" data-k="left">◀</button>
      <button class="dpad-action" data-k="action">●</button>
      <button class="dpad-right" data-k="right">▶</button>
      <button class="dpad-down" data-k="down">▼</button>
    </div>`);
  api.touchControlsEl.querySelectorAll("button").forEach(btn => {
    const k = btn.getAttribute("data-k");
    const map = { up: () => move(-1,0), down: () => move(1,0), left: () => move(0,-1), right: () => move(0,1) };
    btn.addEventListener("touchstart", e => { e.preventDefault(); map[k] && map[k](); }, { passive: false });
    btn.addEventListener("mousedown", () => map[k] && map[k]());
  });
  reset();
  return { start(){}, restart(){ reset(); }, pause(){}, resume(){}, destroy(){ window.removeEventListener("keydown", key); ro.disconnect(); } };
};

/* ===================== BUBBLE SHOOTER (simplified match-color grid) ===================== */
window.GameEngines.bubbleShooter = function (host, api) {
  eg_style(host);
  const cols = 8, rows = 6, colors = ["#ff2e9a","#00e5ff","#c6ff3d","#ffb32c"];
  let grid;
  function reset() {
    grid = Array.from({ length: rows }, () => Array.from({ length: cols }, () => Math.random() < 0.75 ? colors[Math.floor(Math.random()*colors.length)] : null));
    api.setScore(0);
    render();
  }
  function popCluster(r, c) {
    const color = grid[r][c];
    if (!color) return;
    const seen = new Set(); const stack = [[r,c]]; const cluster = [];
    while (stack.length) {
      const [cr,cc] = stack.pop();
      const key = `${cr},${cc}`;
      if (seen.has(key) || cr<0||cr>=rows||cc<0||cc>=cols || grid[cr][cc]!==color) continue;
      seen.add(key); cluster.push([cr,cc]);
      stack.push([cr-1,cc],[cr+1,cc],[cr,cc-1],[cr,cc+1]);
    }
    if (cluster.length >= 3) {
      cluster.forEach(([cr,cc]) => grid[cr][cc] = null);
      api.addScore(cluster.length * 5);
    }
    render();
    if (grid.every(row => row.every(cell => !cell))) api.win(`Cleared the board! Score: ${api.getScore()}`);
  }
  function render() {
    host.innerHTML = `<div style="display:grid;grid-template-columns:repeat(${cols},36px);gap:3px;">
      ${grid.flatMap((row,r)=>row.map((color,c)=>`<button data-r="${r}" data-c="${c}" style="width:36px;height:36px;border-radius:50%;background:${color||'var(--surface-2)'};border:1px solid var(--line);"></button>`)).join("")}
    </div>
    <p style="color:var(--text-muted);font-size:12px;">Tap a group of 3+ matching bubbles to pop them</p>`;
    host.querySelectorAll("button").forEach(btn=>btn.addEventListener("click",()=>popCluster(+btn.getAttribute("data-r"), +btn.getAttribute("data-c"))));
  }
  reset();
  return { start(){}, restart(){ reset(); }, pause(){}, resume(){}, destroy(){} };
};

/* ===================== SLIDE PICTURE PUZZLE (emoji-tile 15 puzzle variant) ===================== */
window.GameEngines.slidePuzzle = function (host, api) {
  eg_style(host);
  const size = 4;
  const emojiSet = ["🌵","🌴","🌸","🍁","🌊","⛰️","🌙","⭐","☀️","🍄","🌈","🍂","❄️","🔥","🌻"];
  let tiles, moves;
  function reset() {
    tiles = emojiSet.slice(0, size*size-1); tiles.push(null);
    do { shuffle(); } while (!solvable());
    moves = 0; api.setScore(0);
    render();
  }
  function shuffle() { for (let i=tiles.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [tiles[i],tiles[j]]=[tiles[j],tiles[i]]; } }
  function solvable() {
    const order = emojiSet.slice(0, size*size-1);
    const arr = tiles.filter(t=>t!==null).map(t=>order.indexOf(t));
    let inv = 0;
    for (let i=0;i<arr.length;i++) for (let j=i+1;j<arr.length;j++) if (arr[i]>arr[j]) inv++;
    return inv % 2 === 0;
  }
  function move(i) {
    const empty = tiles.indexOf(null);
    const r1=Math.floor(i/size), c1=i%size, r2=Math.floor(empty/size), c2=empty%size;
    if (Math.abs(r1-r2)+Math.abs(c1-c2)===1) {
      [tiles[i],tiles[empty]]=[tiles[empty],tiles[i]];
      moves++; api.setScore(moves);
      render();
      const order = emojiSet.slice(0, size*size-1);
      if (tiles.slice(0,-1).every((t,idx)=>t===order[idx])) api.win(`Solved in ${moves} moves!`);
    }
  }
  function render() {
    host.innerHTML = `<div style="display:grid;grid-template-columns:repeat(${size},64px);gap:6px;">
      ${tiles.map((t,i)=>`<button data-i="${i}" style="height:64px;font-size:24px;background:${t?'var(--surface-2)':'transparent'};border:1px solid ${t?'var(--line)':'transparent'};border-radius:8px;">${t||""}</button>`).join("")}
    </div><p style="color:var(--text-muted);font-size:12px;">Moves: ${moves}</p>`;
    host.querySelectorAll("button").forEach(btn=>btn.addEventListener("click",()=>move(+btn.getAttribute("data-i"))));
  }
  reset();
  return { start(){}, restart(){ reset(); }, pause(){}, resume(){}, destroy(){} };
};

/* ===================== HANGMAN ===================== */
window.GameEngines.hangman = function (host, api) {
  eg_style(host);
  const words = ["JAVASCRIPT","BROWSER","KEYBOARD","MOUNTAIN","ELEPHANT","RAINBOW","GUITAR","PLANET","PUZZLE","CANDLE"];
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
  let word, guessed, misses, maxMisses;
  function reset() {
    word = words[Math.floor(Math.random()*words.length)];
    guessed = new Set(); misses = 0; maxMisses = 6;
    api.setScore(0);
    render();
  }
  function guess(letter) {
    if (guessed.has(letter)) return;
    guessed.add(letter);
    if (!word.includes(letter)) misses++;
    else api.addScore(5);
    render();
    if (word.split("").every(l => guessed.has(l))) { api.addScore(20); api.win(`You saved them! The word was ${word}.`); return; }
    if (misses >= maxMisses) api.gameOver(api.getScore(), `Out of guesses — the word was ${word}`);
  }
  function render() {
    const display = word.split("").map(l => guessed.has(l) ? l : "_").join(" ");
    host.innerHTML = `
      <p style="font-size:13px;color:var(--text-muted);">Misses: ${misses}/${maxMisses}</p>
      <p style="font-family:var(--font-mono);font-size:26px;letter-spacing:6px;">${display}</p>
      <div style="display:flex;flex-wrap:wrap;gap:6px;max-width:340px;justify-content:center;">
      ${alphabet.map(l=>`<button data-l="${l}" ${guessed.has(l)?"disabled":""} style="width:32px;height:32px;font-size:13px;font-weight:700;background:${guessed.has(l)?(word.includes(l)?'var(--lime)':'var(--magenta)'):'var(--surface-2)'};border:1px solid var(--line);border-radius:6px;color:${guessed.has(l)?'#051018':'var(--text)'};">${l}</button>`).join("")}
      </div>`;
    host.querySelectorAll("button").forEach(btn=>btn.addEventListener("click",()=>guess(btn.getAttribute("data-l"))));
  }
  reset();
  return { start(){}, restart(){ reset(); }, pause(){}, resume(){}, destroy(){} };
};

/* ===================== 2-PLAYER SPEED TAP ===================== */
window.GameEngines.twoPlayerTap = function (host, api) {
  eg_style(host);
  let p1 = 0, p2 = 0, timeLeft, timerId, running;
  function reset() {
    p1 = 0; p2 = 0; timeLeft = 10; running = false;
    api.setScore(0); api.setTimer(timeLeft);
    render();
  }
  function startRound() {
    running = true;
    clearInterval(timerId);
    timerId = setInterval(() => {
      timeLeft--; api.setTimer(timeLeft);
      if (timeLeft <= 0) {
        clearInterval(timerId); running = false;
        const winner = p1 === p2 ? "It's a tie!" : (p1 > p2 ? "Player 1 wins!" : "Player 2 wins!");
        api.setScore(Math.max(p1, p2));
        api.gameOver(Math.max(p1, p2), `P1: ${p1} taps · P2: ${p2} taps — ${winner}`);
      }
    }, 1000);
  }
  function render() {
    host.innerHTML = `
      <p style="color:var(--text-muted);font-size:13px;">Player 1 presses A · Player 2 presses L — tap as fast as you can!</p>
      <div style="display:flex;gap:24px;align-items:center;">
        <div><p style="font-size:13px;color:var(--cyan);">Player 1</p><p style="font-size:34px;font-weight:800;">${p1}</p></div>
        <div style="font-family:var(--font-mono);font-size:20px;color:var(--lime);">${timeLeft}s</div>
        <div><p style="font-size:13px;color:var(--magenta);">Player 2</p><p style="font-size:34px;font-weight:800;">${p2}</p></div>
      </div>
      ${!running ? `<button class="btn btn--primary" id="go">Start Round</button>` : `<div style="display:flex;gap:20px;"><button class="btn btn--ghost" id="p1btn">P1 TAP</button><button class="btn btn--ghost" id="p2btn">P2 TAP</button></div>`}`;
    const go = document.getElementById("go");
    if (go) go.addEventListener("click", startRound);
    const b1 = document.getElementById("p1btn"), b2 = document.getElementById("p2btn");
    if (b1) b1.addEventListener("click", () => { p1++; render(); });
    if (b2) b2.addEventListener("click", () => { p2++; render(); });
  }
  function key(e) {
    if (!running) return;
    if (e.key === "a" || e.key === "A") { p1++; render(); }
    if (e.key === "l" || e.key === "L") { p2++; render(); }
  }
  window.addEventListener("keydown", key);
  reset();
  return { start(){}, restart(){ clearInterval(timerId); reset(); }, pause(){ clearInterval(timerId); }, resume(){}, destroy(){ clearInterval(timerId); window.removeEventListener("keydown", key); api.hideTimer(); } };
};
