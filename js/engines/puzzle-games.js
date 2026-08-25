/* ===========================================================
   PUZZLE-GAMES.JS — DOM-based puzzle & logic games.
   =========================================================== */
window.GameEngines = window.GameEngines || {};

function pg_style(host) {
  host.style.display = "flex";
  host.style.flexDirection = "column";
  host.style.alignItems = "center";
  host.style.justifyContent = "center";
  host.style.gap = "12px";
  host.style.padding = "16px";
  host.style.overflow = "auto";
}

/* ===================== TIC TAC TOE ===================== */
window.GameEngines.ticTacToe = function (host, api) {
  pg_style(host);
  let board, turn, over;
  function reset() {
    board = Array(9).fill(null);
    turn = "X"; over = false;
    api.setScore(0);
    render();
  }
  function checkWin(b) {
    const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    for (const [a,c,d] of lines) if (b[a] && b[a]===b[c] && b[a]===b[d]) return b[a];
    return b.every(Boolean) ? "draw" : null;
  }
  function render() {
    host.innerHTML = `
      <p style="color:var(--text-muted);font-size:14px;">Turn: <b style="color:var(--cyan)">${turn}</b> — Player 1 is X, Player 2 is O</p>
      <div style="display:grid;grid-template-columns:repeat(3,80px);grid-template-rows:repeat(3,80px);gap:8px;">
        ${board.map((v,i)=>`<button data-i="${i}" style="font-size:32px;font-weight:800;background:var(--surface-2);border:1px solid var(--line);border-radius:10px;color:${v==='X'?'var(--cyan)':'var(--magenta)'};">${v||""}</button>`).join("")}
      </div>`;
    host.querySelectorAll("button").forEach(btn => btn.addEventListener("click", () => {
      const i = +btn.getAttribute("data-i");
      if (over || board[i]) return;
      board[i] = turn;
      const result = checkWin(board);
      if (result) {
        over = true;
        if (result === "draw") api.message("Draw!", "Nobody wins this round.");
        else { api.addScore(1); api.win(`${result} wins!`); }
        return;
      }
      turn = turn === "X" ? "O" : "X";
      render();
    }));
  }
  reset();
  return { start(){}, restart(){ reset(); }, pause(){}, resume(){}, destroy(){} };
};

/* ===================== 2048 ===================== */
window.GameEngines.game2048 = function (host, api) {
  pg_style(host);
  const size = 4;
  let grid, over;
  function reset() {
    grid = Array.from({length:size},()=>Array(size).fill(0));
    over = false;
    addTile(); addTile();
    api.setScore(0);
    render();
  }
  function addTile() {
    const empty = [];
    grid.forEach((row,r)=>row.forEach((v,c)=>{ if(!v) empty.push([r,c]); }));
    if (!empty.length) return;
    const [r,c] = empty[Math.floor(Math.random()*empty.length)];
    grid[r][c] = Math.random() < 0.9 ? 2 : 4;
  }
  function slideRow(row) {
    let arr = row.filter(v=>v);
    let scoreGain = 0;
    for (let i=0;i<arr.length-1;i++){
      if (arr[i]===arr[i+1]) { arr[i]*=2; scoreGain += arr[i]; arr.splice(i+1,1); }
    }
    while (arr.length < size) arr.push(0);
    return { arr, scoreGain };
  }
  function move(dir) {
    if (over) return;
    let moved = false, gained = 0;
    const rotate = (g) => g[0].map((_,c)=>g.map(row=>row[c]));
    let g = grid;
    let rotations = { left:0, right:2, up:3, down:1 }[dir];
    for (let i=0;i<rotations;i++) g = rotate(g).map(r=>r.reverse());
    // actually simpler: handle left after orienting via transforms
    g = orient(grid, dir);
    const newG = g.map(row => {
      const before = row.join(",");
      const { arr, scoreGain } = slideRow(row);
      gained += scoreGain;
      if (arr.join(",") !== before) moved = true;
      return arr;
    });
    grid = unorient(newG, dir);
    if (moved) { api.addScore(gained); addTile(); }
    render();
    if (!hasMoves()) { over = true; api.gameOver(api.getScore()); }
  }
  function orient(g, dir) {
    if (dir === "left") return g.map(r=>r.slice());
    if (dir === "right") return g.map(r=>r.slice().reverse());
    if (dir === "up") return g[0].map((_,c)=>g.map(r=>r[c]));
    if (dir === "down") return g[0].map((_,c)=>g.map(r=>r[c]).reverse());
  }
  function unorient(g, dir) {
    if (dir === "left") return g.map(r=>r.slice());
    if (dir === "right") return g.map(r=>r.slice().reverse());
    if (dir === "up") { const out = Array.from({length:size},()=>Array(size).fill(0)); g.forEach((col,c)=>col.forEach((v,r)=>out[r][c]=v)); return out; }
    if (dir === "down") { const out = Array.from({length:size},()=>Array(size).fill(0)); g.forEach((col,c)=>{ const rev = col.slice().reverse(); rev.forEach((v,r)=>out[r][c]=v); }); return out; }
  }
  function hasMoves() {
    for (let r=0;r<size;r++) for (let c=0;c<size;c++) {
      if (!grid[r][c]) return true;
      if (c<size-1 && grid[r][c]===grid[r][c+1]) return true;
      if (r<size-1 && grid[r][c]===grid[r+1][c]) return true;
    }
    return false;
  }
  const colors = {2:"#1b2147",4:"#22265a",8:"#00b8d4",16:"#00e5ff",32:"#ff2e9a",64:"#ff5cae",128:"#ffb32c",256:"#ffd166",512:"#c6ff3d",1024:"#9be327",2048:"#fff176"};
  function render() {
    host.innerHTML = `<div style="display:grid;grid-template-columns:repeat(4,70px);grid-template-rows:repeat(4,70px);gap:8px;background:var(--surface-2);padding:8px;border-radius:12px;">
      ${grid.flat().map(v=>`<div style="display:flex;align-items:center;justify-content:center;border-radius:8px;font-weight:800;font-size:${v>512?18:22}px;background:${colors[v]||'var(--surface)'};color:${v?'#0a0d1c':'transparent'};">${v||""}</div>`).join("")}
    </div>
    <p style="color:var(--text-muted);font-size:13px;">Swipe or use arrow keys</p>`;
  }
  function keyHandler(e) {
    const map = { ArrowLeft:"left", ArrowRight:"right", ArrowUp:"up", ArrowDown:"down" };
    if (map[e.key]) { e.preventDefault(); move(map[e.key]); }
  }
  window.addEventListener("keydown", keyHandler);
  let touchStart = null;
  host.addEventListener("touchstart", e => { touchStart = e.touches[0]; });
  host.addEventListener("touchend", e => {
    if (!touchStart) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStart.clientX, dy = t.clientY - touchStart.clientY;
    if (Math.abs(dx) > Math.abs(dy)) move(dx > 30 ? "right" : dx < -30 ? "left" : null);
    else move(dy > 30 ? "down" : dy < -30 ? "up" : null);
    touchStart = null;
  });
  reset();
  return { start(){}, restart(){ reset(); }, pause(){}, resume(){}, destroy(){ window.removeEventListener("keydown", keyHandler); } };
};

/* ===================== MEMORY MATCH ===================== */
window.GameEngines.memoryMatch = function (host, api) {
  pg_style(host);
  const icons = ["🍎","🍇","🍓","🍋","🍒","🍉","🥝","🍑"];
  let cards, flipped, matched, lock;
  function reset() {
    const deck = [...icons, ...icons].sort(()=>Math.random()-0.5);
    cards = deck.map((icon,i)=>({icon,i,open:false,matched:false}));
    flipped = []; matched = 0; lock = false;
    api.setScore(0);
    render();
  }
  function render() {
    host.innerHTML = `<div style="display:grid;grid-template-columns:repeat(4,64px);gap:8px;">
      ${cards.map(c=>`<button data-i="${c.i}" style="height:64px;font-size:26px;border-radius:10px;background:${c.open||c.matched?'var(--surface)':'var(--surface-2)'};border:1px solid var(--line);">${c.open||c.matched?c.icon:"❔"}</button>`).join("")}
    </div>`;
    host.querySelectorAll("button").forEach(btn=>btn.addEventListener("click",()=>{
      const i = +btn.getAttribute("data-i");
      const card = cards[i];
      if (lock || card.open || card.matched) return;
      card.open = true;
      flipped.push(card);
      render();
      if (flipped.length === 2) {
        lock = true;
        setTimeout(()=>{
          const [a,b] = flipped;
          if (a.icon === b.icon) { a.matched = b.matched = true; matched++; api.addScore(10); }
          else { a.open = b.open = false; }
          flipped = []; lock = false;
          render();
          if (matched === icons.length) api.win(`Solved in matches — Score: ${api.getScore()}`);
        }, 650);
      }
    }));
  }
  reset();
  return { start(){}, restart(){ reset(); }, pause(){}, resume(){}, destroy(){} };
};

/* ===================== MINESWEEPER ===================== */
window.GameEngines.minesweeper = function (host, api) {
  pg_style(host);
  const rows = 8, cols = 8, mineCount = 10;
  let grid, over;
  function reset() {
    grid = Array.from({length:rows},()=>Array.from({length:cols},()=>({mine:false,open:false,flag:false,n:0})));
    let placed = 0;
    while (placed < mineCount) {
      const r = Math.floor(Math.random()*rows), c = Math.floor(Math.random()*cols);
      if (!grid[r][c].mine) { grid[r][c].mine = true; placed++; }
    }
    for (let r=0;r<rows;r++) for (let c=0;c<cols;c++) {
      let n = 0;
      for (let dr=-1;dr<=1;dr++) for (let dc=-1;dc<=1;dc++) {
        const rr=r+dr, cc=c+dc;
        if (rr>=0&&rr<rows&&cc>=0&&cc<cols&&grid[rr][cc].mine) n++;
      }
      grid[r][c].n = n;
    }
    over = false;
    api.setScore(0);
    render();
  }
  function reveal(r,c) {
    if (r<0||c<0||r>=rows||c>=cols) return;
    const cell = grid[r][c];
    if (cell.open || cell.flag) return;
    cell.open = true;
    if (cell.mine) return;
    api.addScore(1);
    if (cell.n === 0) for (let dr=-1;dr<=1;dr++) for (let dc=-1;dc<=1;dc++) reveal(r+dr,c+dc);
  }
  function render() {
    host.innerHTML = `<div style="display:grid;grid-template-columns:repeat(${cols},34px);gap:2px;">
      ${grid.map((row,r)=>row.map((cell,c)=>{
        let content = "";
        let bg = "var(--surface-2)";
        if (cell.flag) content = "🚩";
        else if (cell.open) { bg = "var(--surface)"; content = cell.mine ? "💣" : (cell.n||""); }
        return `<button data-r="${r}" data-c="${c}" style="height:34px;font-size:14px;font-weight:700;background:${bg};border:1px solid var(--line);color:var(--cyan);">${content}</button>`;
      }).join("")).join("")}
    </div>
    <p style="color:var(--text-muted);font-size:12px;">Tap to reveal · Long-press (or right-click) to flag</p>`;
    host.querySelectorAll("button").forEach(btn=>{
      const r = +btn.getAttribute("data-r"), c = +btn.getAttribute("data-c");
      btn.addEventListener("click", ()=>{
        if (over) return;
        const cell = grid[r][c];
        if (cell.flag) return;
        reveal(r,c);
        if (cell.mine) { over = true; revealAll(); api.gameOver(api.getScore()); return; }
        render();
        checkWin();
      });
      btn.addEventListener("contextmenu", e=>{ e.preventDefault(); toggleFlag(r,c); });
      let pressTimer;
      btn.addEventListener("touchstart", ()=>{ pressTimer = setTimeout(()=>toggleFlag(r,c), 450); });
      btn.addEventListener("touchend", ()=>clearTimeout(pressTimer));
    });
  }
  function toggleFlag(r,c) {
    if (over || grid[r][c].open) return;
    grid[r][c].flag = !grid[r][c].flag;
    render();
  }
  function revealAll() { grid.forEach(row=>row.forEach(c=>c.open=true)); render(); }
  function checkWin() {
    const safe = grid.flat().filter(c=>!c.mine);
    if (safe.every(c=>c.open)) { over = true; api.win(`Cleared the field! Score: ${api.getScore()}`); }
  }
  reset();
  return { start(){}, restart(){ reset(); }, pause(){}, resume(){}, destroy(){} };
};

/* ===================== CONNECT FOUR ===================== */
window.GameEngines.connectFour = function (host, api) {
  pg_style(host);
  const rows = 6, cols = 7;
  let grid, turn, over;
  function reset() {
    grid = Array.from({length:rows},()=>Array(cols).fill(null));
    turn = "R"; over = false;
    api.setScore(0);
    render();
  }
  function drop(c) {
    if (over) return;
    for (let r=rows-1;r>=0;r--) {
      if (!grid[r][c]) {
        grid[r][c] = turn;
        if (checkWin(r,c)) { over = true; api.addScore(1); api.win(`${turn==='R'?'Red':'Yellow'} wins!`); render(); return; }
        turn = turn === "R" ? "Y" : "R";
        render();
        return;
      }
    }
  }
  function checkWin(r,c) {
    const dirs = [[0,1],[1,0],[1,1],[1,-1]];
    const color = grid[r][c];
    return dirs.some(([dr,dc])=>{
      let count = 1;
      for (const s of [1,-1]) {
        let rr=r+dr*s, cc=c+dc*s;
        while (rr>=0&&rr<rows&&cc>=0&&cc<cols&&grid[rr][cc]===color) { count++; rr+=dr*s; cc+=dc*s; }
      }
      return count>=4;
    });
  }
  function render() {
    host.innerHTML = `
      <p style="color:var(--text-muted);font-size:13px;">Turn: <b style="color:${turn==='R'?'#ff5252':'#ffd166'}">${turn==='R'?'Red':'Yellow'}</b></p>
      <div style="display:grid;grid-template-columns:repeat(${cols},40px);gap:4px;background:var(--surface-2);padding:8px;border-radius:10px;">
      ${grid.flatMap((row,r)=>row.map((v,c)=>`<button data-c="${c}" style="width:40px;height:40px;border-radius:50%;background:${v==='R'?'#ff5252':v==='Y'?'#ffd166':'var(--surface)'};border:1px solid var(--line);"></button>`)).join("")}
      </div>`;
    host.querySelectorAll("button").forEach(btn=>btn.addEventListener("click", ()=>drop(+btn.getAttribute("data-c"))));
  }
  reset();
  return { start(){}, restart(){ reset(); }, pause(){}, resume(){}, destroy(){} };
};

/* ===================== ROCK PAPER SCISSORS ===================== */
window.GameEngines.rps = function (host, api) {
  pg_style(host);
  const opts = { rock:"🪨", paper:"📄", scissors:"✂️" };
  let wins, losses, round;
  function reset() { wins = 0; losses = 0; round = 0; api.setScore(0); render(); }
  function play(choice) {
    if (round >= 5) return;
    const keys = Object.keys(opts);
    const cpu = keys[Math.floor(Math.random()*3)];
    let result;
    if (choice === cpu) result = "Draw";
    else if ((choice==="rock"&&cpu==="scissors")||(choice==="paper"&&cpu==="rock")||(choice==="scissors"&&cpu==="paper")) { result = "You win!"; wins++; api.addScore(1); }
    else { result = "You lose"; losses++; }
    round++;
    render(`You: ${opts[choice]} vs CPU: ${opts[cpu]} — ${result}`);
    if (round >= 5) api.gameOver(wins, `Final: ${wins} wins / ${losses} losses over 5 rounds`);
  }
  function render(msg) {
    host.innerHTML = `
      ${msg ? `<p style="color:var(--lime);font-weight:700;">${msg}</p>` : ""}
      <p style="color:var(--text-muted);font-size:13px;">Round ${round}/5 — Wins: ${wins}</p>
      <div style="display:flex;gap:14px;">
        ${Object.entries(opts).map(([k,v])=>`<button data-k="${k}" style="font-size:34px;width:70px;height:70px;background:var(--surface-2);border:1px solid var(--line);border-radius:14px;">${v}</button>`).join("")}
      </div>`;
    host.querySelectorAll("button").forEach(btn=>btn.addEventListener("click",()=>play(btn.getAttribute("data-k"))));
  }
  reset();
  return { start(){}, restart(){ reset(); }, pause(){}, resume(){}, destroy(){} };
};

/* ===================== NUMBER PUZZLE (15-puzzle) ===================== */
window.GameEngines.numberPuzzle = function (host, api) {
  pg_style(host);
  const size = 4;
  let tiles, moves;
  function reset() {
    tiles = [...Array(size*size-1).keys()].map(n=>n+1);
    tiles.push(null);
    do { shuffle(); } while (!solvable());
    moves = 0;
    api.setScore(0);
    render();
  }
  function shuffle() { for (let i=tiles.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [tiles[i],tiles[j]]=[tiles[j],tiles[i]]; } }
  function solvable() {
    const arr = tiles.filter(n=>n!==null);
    let inv = 0;
    for (let i=0;i<arr.length;i++) for (let j=i+1;j<arr.length;j++) if (arr[i]>arr[j]) inv++;
    return inv % 2 === 0;
  }
  function move(i) {
    const empty = tiles.indexOf(null);
    const r1 = Math.floor(i/size), c1 = i%size, r2 = Math.floor(empty/size), c2 = empty%size;
    if (Math.abs(r1-r2)+Math.abs(c1-c2) === 1) {
      [tiles[i],tiles[empty]] = [tiles[empty],tiles[i]];
      moves++;
      api.setScore(moves);
      render();
      if (tiles.slice(0,-1).every((n,idx)=>n===idx+1)) api.win(`Solved in ${moves} moves!`);
    }
  }
  function render() {
    host.innerHTML = `<div style="display:grid;grid-template-columns:repeat(${size},64px);gap:6px;">
      ${tiles.map((n,i)=>`<button data-i="${i}" style="height:64px;font-size:18px;font-weight:800;background:${n?'var(--surface-2)':'transparent'};border:1px solid ${n?'var(--line)':'transparent'};border-radius:8px;color:var(--cyan);">${n||""}</button>`).join("")}
    </div><p style="color:var(--text-muted);font-size:12px;">Moves: ${moves}</p>`;
    host.querySelectorAll("button").forEach(btn=>btn.addEventListener("click",()=>move(+btn.getAttribute("data-i"))));
  }
  reset();
  return { start(){}, restart(){ reset(); }, pause(){}, resume(){}, destroy(){} };
};

/* ===================== WORD SCRAMBLE ===================== */
window.GameEngines.wordScramble = function (host, api) {
  pg_style(host);
  const words = ["planet","garden","bridge","puzzle","guitar","castle","forest","rocket","candle","dragon","window","pencil","jungle","marble","cookie"];
  let word, scrambled, round, timeLeft, timerId;
  function reset() {
    round = 0; api.setScore(0);
    nextWord();
    startTimer();
  }
  function scramble(w) {
    let s;
    do { s = w.split("").sort(()=>Math.random()-0.5).join(""); } while (s === w);
    return s;
  }
  function nextWord() {
    word = words[Math.floor(Math.random()*words.length)];
    scrambled = scramble(word);
    render();
  }
  function startTimer() {
    timeLeft = 60;
    api.setTimer(timeLeft);
    clearInterval(timerId);
    timerId = setInterval(()=>{
      timeLeft--;
      api.setTimer(timeLeft);
      if (timeLeft<=0) { clearInterval(timerId); api.gameOver(api.getScore()); }
    },1000);
  }
  function render() {
    host.innerHTML = `
      <p style="color:var(--text-muted);font-size:13px;">Unscramble this word:</p>
      <p style="font-family:var(--font-mono);font-size:30px;letter-spacing:6px;color:var(--lime);">${scrambled.toUpperCase()}</p>
      <input id="guess" autocomplete="off" style="background:var(--surface-2);border:1px solid var(--line);border-radius:8px;padding:10px 14px;color:var(--text);font-size:16px;text-align:center;" placeholder="Type your answer">
      <button class="btn btn--primary" id="submit">Submit</button>
      <p id="fb" style="font-size:13px;color:var(--text-muted);"></p>`;
    const input = document.getElementById("guess");
    const submit = () => {
      if (input.value.trim().toLowerCase() === word) {
        api.addScore(10);
        document.getElementById("fb").textContent = "Correct! ✅";
        setTimeout(nextWord, 500);
      } else {
        document.getElementById("fb").textContent = "Try again...";
      }
    };
    document.getElementById("submit").addEventListener("click", submit);
    input.addEventListener("keydown", e => { if (e.key==="Enter") submit(); });
    input.focus();
  }
  reset();
  return { start(){}, restart(){ clearInterval(timerId); reset(); }, pause(){ clearInterval(timerId); }, resume(){ startTimer(); }, destroy(){ clearInterval(timerId); api.hideTimer(); } };
};

/* ===================== MATCH-3 ===================== */
window.GameEngines.match3 = function (host, api) {
  pg_style(host);
  const size = 7, gemTypes = ["🔴","🟡","🟢","🔵","🟣"];
  let grid, selected, timeLeft, timerId;
  function reset() {
    grid = Array.from({length:size},()=>Array.from({length:size},()=>rand()));
    resolveMatches(true);
    selected = null;
    api.setScore(0);
    timeLeft = 60;
    api.setTimer(timeLeft);
    clearInterval(timerId);
    timerId = setInterval(()=>{ timeLeft--; api.setTimer(timeLeft); if (timeLeft<=0){ clearInterval(timerId); api.gameOver(api.getScore()); } },1000);
    render();
  }
  function rand(){ return gemTypes[Math.floor(Math.random()*gemTypes.length)]; }
  function findMatches() {
    const matches = new Set();
    for (let r=0;r<size;r++) for (let c=0;c<size-2;c++) {
      if (grid[r][c] && grid[r][c]===grid[r][c+1] && grid[r][c]===grid[r][c+2]) { matches.add(`${r},${c}`);matches.add(`${r},${c+1}`);matches.add(`${r},${c+2}`); }
    }
    for (let c=0;c<size;c++) for (let r=0;r<size-2;r++) {
      if (grid[r][c] && grid[r][c]===grid[r+1][c] && grid[r][c]===grid[r+2][c]) { matches.add(`${r},${c}`);matches.add(`${r+1},${c}`);matches.add(`${r+2},${c}`); }
    }
    return matches;
  }
  function resolveMatches(silent) {
    let matches = findMatches();
    let total = 0;
    while (matches.size) {
      total += matches.size;
      matches.forEach(key=>{ const [r,c]=key.split(",").map(Number); grid[r][c]=null; });
      for (let c=0;c<size;c++) {
        let col = [];
        for (let r=0;r<size;r++) if (grid[r][c]) col.push(grid[r][c]);
        while (col.length<size) col.unshift(rand());
        for (let r=0;r<size;r++) grid[r][c]=col[r];
      }
      matches = findMatches();
    }
    if (!silent && total) api.addScore(total*5);
  }
  function trySwap(r1,c1,r2,c2) {
    [grid[r1][c1],grid[r2][c2]] = [grid[r2][c2],grid[r1][c1]];
    const matches = findMatches();
    if (!matches.size) { [grid[r1][c1],grid[r2][c2]] = [grid[r2][c2],grid[r1][c1]]; return; }
    resolveMatches(false);
  }
  function render() {
    host.innerHTML = `<div style="display:grid;grid-template-columns:repeat(${size},36px);gap:3px;">
      ${grid.flatMap((row,r)=>row.map((g,c)=>`<button data-r="${r}" data-c="${c}" style="width:36px;height:36px;font-size:18px;background:${selected&&selected[0]===r&&selected[1]===c?'var(--surface-2)':'var(--surface)'};border:1px solid ${selected&&selected[0]===r&&selected[1]===c?'var(--cyan)':'var(--line)'};border-radius:6px;">${g}</button>`)).join("")}
    </div>`;
    host.querySelectorAll("button").forEach(btn=>btn.addEventListener("click",()=>{
      const r = +btn.getAttribute("data-r"), c = +btn.getAttribute("data-c");
      if (!selected) { selected = [r,c]; render(); return; }
      const [r0,c0] = selected;
      const adjacent = Math.abs(r0-r)+Math.abs(c0-c) === 1;
      if (adjacent) trySwap(r0,c0,r,c);
      selected = null;
      render();
    }));
  }
  reset();
  return { start(){}, restart(){ clearInterval(timerId); reset(); }, pause(){ clearInterval(timerId); }, resume(){ timerId = setInterval(()=>{ timeLeft--; api.setTimer(timeLeft); if (timeLeft<=0){ clearInterval(timerId); api.gameOver(api.getScore()); } },1000); }, destroy(){ clearInterval(timerId); api.hideTimer(); } };
};

/* ===================== SUDOKU (simplified 4x4 for playability) ===================== */
window.GameEngines.sudoku = function (host, api) {
  pg_style(host);
  // 4x4 sudoku: digits 1-4, 2x2 boxes — genuinely solvable & fast to play
  const size = 4;
  let solution, puzzle, fixed;
  function genSolution() {
    // one valid base solution, then shuffle rows/cols within bands for variety
    let base = [[1,2,3,4],[3,4,1,2],[2,1,4,3],[4,3,2,1]];
    // random row swap within bands of 2
    for (let band=0; band<4; band+=2) if (Math.random()<0.5) [base[band],base[band+1]]=[base[band+1],base[band]];
    return base;
  }
  function reset() {
    solution = genSolution();
    puzzle = solution.map(row=>row.slice());
    fixed = Array.from({length:size},()=>Array(size).fill(true));
    let toRemove = 8;
    while (toRemove>0) {
      const r = Math.floor(Math.random()*size), c = Math.floor(Math.random()*size);
      if (fixed[r][c]) { puzzle[r][c]=0; fixed[r][c]=false; toRemove--; }
    }
    api.setScore(0);
    render();
  }
  function render() {
    host.innerHTML = `<p style="color:var(--text-muted);font-size:13px;">Fill 1-4 so every row, column & 2x2 box has no repeats</p>
      <div style="display:grid;grid-template-columns:repeat(4,54px);gap:4px;background:var(--surface-2);padding:8px;border-radius:10px;">
      ${puzzle.flatMap((row,r)=>row.map((v,c)=>fixed[r][c]
        ? `<div style="width:54px;height:54px;display:flex;align-items:center;justify-content:center;background:var(--surface);border-radius:6px;font-weight:800;color:var(--text-muted);">${v}</div>`
        : `<select data-r="${r}" data-c="${c}" style="width:54px;height:54px;text-align:center;font-size:18px;font-weight:800;background:var(--bg-alt);color:var(--cyan);border-radius:6px;border:1px solid var(--line);">
             <option value="0">·</option>
             ${[1,2,3,4].map(n=>`<option value="${n}" ${v===n?"selected":""}>${n}</option>`).join("")}
           </select>`
      )).join("")}
      </div>
      <button class="btn btn--primary" id="check">Check Solution</button>
      <p id="fb" style="color:var(--text-muted);font-size:13px;"></p>`;
    host.querySelectorAll("select").forEach(sel=>sel.addEventListener("change",()=>{
      const r=+sel.getAttribute("data-r"), c=+sel.getAttribute("data-c");
      puzzle[r][c] = +sel.value;
    }));
    document.getElementById("check").addEventListener("click", ()=>{
      const correct = puzzle.every((row,r)=>row.every((v,c)=>v===solution[r][c]));
      if (correct) { api.addScore(50); api.win("Sudoku solved!"); }
      else document.getElementById("fb").textContent = "Not quite right yet — keep trying!";
    });
  }
  reset();
  return { start(){}, restart(){ reset(); }, pause(){}, resume(){}, destroy(){} };
};
