/* ===========================================================
   CANVAS-GAMES.JS — arcade, racing & sports mini-games that run
   on an HTML5 canvas. Registers factories on window.GameEngines.
   =========================================================== */
window.GameEngines = window.GameEngines || {};

/* ---------------------------------------------------------
   shared helpers
--------------------------------------------------------- */
function cg_setupCanvas(host) {
  host.innerHTML = "";
  const canvas = document.createElement("canvas");
  host.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  function resize() {
    const rect = host.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, rect.width * dpr);
    canvas.height = Math.max(1, rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  return {
    canvas, ctx,
    get w() { return host.clientWidth; },
    get h() { return host.clientHeight; },
    destroy() { ro.disconnect(); },
  };
}

function cg_loop(update) {
  let raf = null, running = false, last = performance.now();
  function frame(t) {
    if (!running) return;
    const dt = Math.min((t - last) / 1000, 0.05);
    last = t;
    update(dt);
    raf = requestAnimationFrame(frame);
  }
  return {
    start() { if (running) return; running = true; last = performance.now(); raf = requestAnimationFrame(frame); },
    stop() { running = false; if (raf) cancelAnimationFrame(raf); },
    get running() { return running; },
  };
}

function cg_keys() {
  const down = {};
  const kd = (e) => { down[e.key] = true; };
  const ku = (e) => { down[e.key] = false; };
  window.addEventListener("keydown", kd);
  window.addEventListener("keyup", ku);
  return { down, destroy() { window.removeEventListener("keydown", kd); window.removeEventListener("keyup", ku); } };
}

function cg_pointerX(host, canvas) {
  let x = host.clientWidth / 2;
  const move = (clientX) => {
    const rect = canvas.getBoundingClientRect();
    x = Math.max(0, Math.min(host.clientWidth, clientX - rect.left));
  };
  const onMouse = (e) => move(e.clientX);
  const onTouch = (e) => { if (e.touches[0]) move(e.touches[0].clientX); };
  canvas.addEventListener("mousemove", onMouse);
  canvas.addEventListener("touchmove", (e) => { onTouch(e); e.preventDefault(); }, { passive: false });
  canvas.addEventListener("touchstart", (e) => { onTouch(e); }, { passive: true });
  return { get x() { return x; } };
}

function cg_dpad(api, handlers) {
  api.showTouchControls(`
    <div class="dpad">
      <button class="dpad-up" data-k="up">▲</button>
      <button class="dpad-left" data-k="left">◀</button>
      <button class="dpad-action" data-k="action">●</button>
      <button class="dpad-right" data-k="right">▶</button>
      <button class="dpad-down" data-k="down">▼</button>
    </div>`);
  api.touchControlsEl.querySelectorAll("button").forEach((btn) => {
    const k = btn.getAttribute("data-k");
    const fire = () => handlers[k] && handlers[k]();
    btn.addEventListener("touchstart", (e) => { e.preventDefault(); fire(); }, { passive: false });
    btn.addEventListener("mousedown", fire);
  });
}

/* ===========================================================
   SNAKE
=========================================================== */
window.GameEngines.snake = function (host, api) {
  const { canvas, ctx, w, h, destroy: destroyCanvas } = cg_setupCanvas(host);
  const cols = 18;
  let cell, rows, snake, dir, nextDir, food, alive, loop, timer = 0, speed = 0.13;

  function reset() {
    cell = w / cols;
    rows = Math.floor(h / cell);
    snake = [{ x: 5, y: Math.floor(rows / 2) }, { x: 4, y: Math.floor(rows / 2) }, { x: 3, y: Math.floor(rows / 2) }];
    dir = { x: 1, y: 0 };
    nextDir = dir;
    placeFood();
    alive = true;
    api.setScore(0);
    speed = 0.13;
  }
  function placeFood() {
    food = { x: Math.floor(Math.random() * cols), y: Math.floor(Math.random() * rows) };
  }
  function update(dt) {
    if (!alive) return;
    timer += dt;
    if (timer < speed) { draw(); return; }
    timer = 0;
    dir = nextDir;
    const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
    if (head.x < 0 || head.y < 0 || head.x >= cols || head.y >= rows || snake.some(s => s.x === head.x && s.y === head.y)) {
      alive = false;
      loop.stop();
      api.gameOver(api.getScore());
      return;
    }
    snake.unshift(head);
    if (head.x === food.x && head.y === food.y) {
      api.addScore(10);
      speed = Math.max(0.06, speed - 0.003);
      placeFood();
    } else {
      snake.pop();
    }
    draw();
  }
  function draw() {
    ctx.fillStyle = "#0f1330";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#ff2e9a";
    ctx.fillRect(food.x * cell + 2, food.y * cell + 2, cell - 4, cell - 4);
    snake.forEach((s, i) => {
      ctx.fillStyle = i === 0 ? "#c6ff3d" : "#00e5ff";
      ctx.fillRect(s.x * cell + 1, s.y * cell + 1, cell - 2, cell - 2);
    });
  }
  function setDir(x, y) {
    if (dir.x === -x && dir.y === -y) return;
    nextDir = { x, y };
  }
  window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp") setDir(0, -1);
    else if (e.key === "ArrowDown") setDir(0, 1);
    else if (e.key === "ArrowLeft") setDir(-1, 0);
    else if (e.key === "ArrowRight") setDir(1, 0);
  });
  cg_dpad(api, { up: () => setDir(0, -1), down: () => setDir(0, 1), left: () => setDir(-1, 0), right: () => setDir(1, 0) });

  loop = cg_loop(update);
  reset();
  draw();
  return {
    start() { loop.start(); },
    restart() { reset(); loop.start(); },
    pause() { loop.stop(); },
    resume() { loop.start(); },
    destroy() { loop.stop(); destroyCanvas(); },
  };
};

/* ===========================================================
   FLAPPY WING
=========================================================== */
window.GameEngines.flappy = function (host, api) {
  const { ctx, w, h, destroy: destroyCanvas } = cg_setupCanvas(host);
  let bird, pipes, alive, loop, spawnTimer, gap = 150;

  function reset() {
    bird = { x: w * 0.25, y: h / 2, vy: 0 };
    pipes = [];
    spawnTimer = 0;
    alive = true;
    api.setScore(0);
  }
  function flap() { if (alive) bird.vy = -320; }
  host.addEventListener("mousedown", flap);
  host.addEventListener("touchstart", (e) => { flap(); e.preventDefault(); }, { passive: false });
  window.addEventListener("keydown", (e) => { if (e.key === " ") flap(); });

  function update(dt) {
    if (!alive) return;
    bird.vy += 800 * dt;
    bird.y += bird.vy * dt;
    spawnTimer += dt;
    if (spawnTimer > 1.5) {
      spawnTimer = 0;
      const top = 40 + Math.random() * (h - gap - 80);
      pipes.push({ x: w + 30, top, passed: false });
    }
    pipes.forEach((p) => (p.x -= 140 * dt));
    pipes = pipes.filter((p) => p.x > -60);
    pipes.forEach((p) => {
      if (!p.passed && p.x < bird.x) { p.passed = true; api.addScore(1); }
      const hitX = Math.abs(p.x - bird.x) < 26;
      if (hitX && (bird.y < p.top || bird.y > p.top + gap)) die();
    });
    if (bird.y > h || bird.y < 0) die();
    draw();
  }
  function die() {
    alive = false;
    loop.stop();
    api.gameOver(api.getScore());
  }
  function draw() {
    ctx.fillStyle = "#0f1330";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#c6ff3d";
    pipes.forEach((p) => {
      ctx.fillRect(p.x, 0, 26, p.top);
      ctx.fillRect(p.x, p.top + gap, 26, h - p.top - gap);
    });
    ctx.fillStyle = "#ffb32c";
    ctx.beginPath();
    ctx.arc(bird.x, bird.y, 13, 0, Math.PI * 2);
    ctx.fill();
  }
  const loopObj = cg_loop(update);
  loop = loopObj;
  reset(); draw();
  return {
    start() { loop.start(); },
    restart() { reset(); loop.start(); },
    pause() { loop.stop(); },
    resume() { loop.start(); },
    destroy() { loop.stop(); destroyCanvas(); },
  };
};

/* ===========================================================
   BREAKOUT / BRICK BREAKER (shared, brickBreaker has more rows)
=========================================================== */
function cg_breakoutGame(host, api, rows) {
  const { canvas, ctx, w, h, destroy: destroyCanvas } = cg_setupCanvas(host);
  const ptr = cg_pointerX(host, canvas);
  let paddle, ball, bricks, alive, loop, cols = 8;

  function reset() {
    paddle = { w: w * 0.2, h: 14 };
    ball = { x: w / 2, y: h - 60, vx: 160, vy: -220, r: 7 };
    bricks = [];
    const bw = w / cols, bh = 18;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        bricks.push({ x: c * bw, y: r * bh + 30, w: bw - 4, h: bh - 4, alive: true, color: `hsl(${190 + r * 20},90%,55%)` });
      }
    }
    alive = true;
    api.setScore(0);
  }
  function update(dt) {
    if (!alive) return;
    const px = Math.max(paddle.w / 2, Math.min(w - paddle.w / 2, ptr.x));
    paddle.x = px;
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;
    if (ball.x < ball.r || ball.x > w - ball.r) ball.vx *= -1;
    if (ball.y < ball.r) ball.vy *= -1;
    if (ball.y > h + 30) {
      alive = false; loop.stop(); api.gameOver(api.getScore()); return;
    }
    if (ball.y > h - 34 - ball.r && ball.y < h - 20 && Math.abs(ball.x - paddle.x) < paddle.w / 2 + ball.r) {
      ball.vy = -Math.abs(ball.vy);
      ball.vx += (ball.x - paddle.x) * 2;
    }
    bricks.forEach((b) => {
      if (!b.alive) return;
      if (ball.x > b.x && ball.x < b.x + b.w && ball.y > b.y && ball.y < b.y + b.h) {
        b.alive = false;
        ball.vy *= -1;
        api.addScore(10);
      }
    });
    if (bricks.every((b) => !b.alive)) { alive = false; loop.stop(); api.win(`Score: ${api.getScore()}`); }
    draw();
  }
  function draw() {
    ctx.fillStyle = "#0f1330"; ctx.fillRect(0, 0, w, h);
    bricks.forEach((b) => { if (b.alive) { ctx.fillStyle = b.color; ctx.fillRect(b.x, b.y, b.w, b.h); } });
    ctx.fillStyle = "#00e5ff";
    ctx.fillRect(paddle.x - paddle.w / 2, h - 24, paddle.w, paddle.h);
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); ctx.fill();
  }
  loop = cg_loop(update);
  reset(); draw();
  return {
    start() { loop.start(); },
    restart() { reset(); loop.start(); },
    pause() { loop.stop(); },
    resume() { loop.start(); },
    destroy() { loop.stop(); destroyCanvas(); },
  };
}
window.GameEngines.breakout = (host, api) => cg_breakoutGame(host, api, 4);
window.GameEngines.brickBreaker = (host, api) => cg_breakoutGame(host, api, 6);

/* ===========================================================
   PONG (2-player local, or vs CPU on touch devices)
=========================================================== */
window.GameEngines.pong = function (host, api) {
  const { canvas, ctx, w, h, destroy: destroyCanvas } = cg_setupCanvas(host);
  const keys = cg_keys();
  const vsCpu = api.isTouch;
  let p1, p2, ball, loop, score1, score2;

  function reset() {
    p1 = { y: h / 2, h: 70 };
    p2 = { y: h / 2, h: 70 };
    ball = { x: w / 2, y: h / 2, vx: 220, vy: 140, r: 7 };
    score1 = 0; score2 = 0;
    api.setScore(0);
  }
  function update(dt) {
    if (keys.down["w"] || keys.down["W"]) p1.y -= 260 * dt;
    if (keys.down["s"] || keys.down["S"]) p1.y += 260 * dt;
    p1.y = Math.max(p1.h / 2, Math.min(h - p1.h / 2, p1.y));

    if (vsCpu) {
      p2.y += Math.sign(ball.y - p2.y) * 180 * dt;
    } else {
      if (keys.down["ArrowUp"]) p2.y -= 260 * dt;
      if (keys.down["ArrowDown"]) p2.y += 260 * dt;
    }
    p2.y = Math.max(p2.h / 2, Math.min(h - p2.h / 2, p2.y));

    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;
    if (ball.y < ball.r || ball.y > h - ball.r) ball.vy *= -1;
    if (ball.x < 24 && Math.abs(ball.y - p1.y) < p1.h / 2) ball.vx = Math.abs(ball.vx) * 1.04;
    if (ball.x > w - 24 && Math.abs(ball.y - p2.y) < p2.h / 2) ball.vx = -Math.abs(ball.vx) * 1.04;
    if (ball.x < 0) { score2++; serve(-1); }
    if (ball.x > w) { score1++; serve(1); }
    api.setScore(score1);
    if (score1 >= 7 || score2 >= 7) {
      loop.stop();
      api.gameOver(score1, `${score1 > score2 ? "You win" : (vsCpu ? "CPU wins" : "Player 2 wins")} ${score1} - ${score2}`);
      return;
    }
    draw();
  }
  function serve(dir) {
    ball.x = w / 2; ball.y = h / 2;
    ball.vx = 220 * dir; ball.vy = (Math.random() - 0.5) * 240;
  }
  function draw() {
    ctx.fillStyle = "#0f1330"; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#2a2f5c"; ctx.setLineDash([6, 8]);
    ctx.beginPath(); ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = "#00e5ff"; ctx.fillRect(14, p1.y - p1.h / 2, 8, p1.h);
    ctx.fillStyle = "#ff2e9a"; ctx.fillRect(w - 22, p2.y - p2.h / 2, 8, p2.h);
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); ctx.fill();
    ctx.font = "bold 22px monospace"; ctx.fillStyle = "#9096c2"; ctx.textAlign = "center";
    ctx.fillText(score1, w / 2 - 40, 30);
    ctx.fillText(score2, w / 2 + 40, 30);
  }
  cg_dpad(api, { up: () => (p1.y -= 20), down: () => (p1.y += 20) });
  loop = cg_loop(update);
  reset(); serve(1); draw();
  return {
    start() { loop.start(); },
    restart() { reset(); serve(1); loop.start(); },
    pause() { loop.stop(); },
    resume() { loop.start(); },
    destroy() { loop.stop(); keys.destroy(); destroyCanvas(); },
  };
};

/* ===========================================================
   SPACE SHOOTER
=========================================================== */
window.GameEngines.spaceShooter = function (host, api) {
  const { canvas, ctx, w, h, destroy: destroyCanvas } = cg_setupCanvas(host);
  const ptr = cg_pointerX(host, canvas);
  const keys = cg_keys();
  let ship, bullets, rocks, alive, loop, spawnT, shootT, lives;

  function reset() {
    ship = { x: w / 2, y: h - 50 };
    bullets = []; rocks = []; spawnT = 0; shootT = 0; lives = 3;
    alive = true;
    api.setScore(0);
  }
  function update(dt) {
    if (!alive) return;
    const targetX = ptr.x;
    ship.x += (targetX - ship.x) * Math.min(1, dt * 10);
    if (keys.down["ArrowLeft"]) ship.x -= 260 * dt;
    if (keys.down["ArrowRight"]) ship.x += 260 * dt;
    ship.x = Math.max(16, Math.min(w - 16, ship.x));

    shootT += dt;
    if ((keys.down[" "] || api.isTouch) && shootT > 0.25) { shootT = 0; bullets.push({ x: ship.x, y: ship.y - 16 }); }

    spawnT += dt;
    if (spawnT > 0.7) { spawnT = 0; rocks.push({ x: Math.random() * w, y: -20, r: 14 + Math.random() * 14, vy: 60 + Math.random() * 80 }); }

    bullets.forEach((b) => (b.y -= 420 * dt));
    bullets = bullets.filter((b) => b.y > -10);
    rocks.forEach((r) => (r.y += r.vy * dt));

    rocks.forEach((r) => {
      bullets.forEach((b) => {
        if (!r.dead && !b.dead && Math.hypot(r.x - b.x, r.y - b.y) < r.r) { r.dead = true; b.dead = true; api.addScore(10); }
      });
      if (!r.dead && Math.hypot(r.x - ship.x, r.y - ship.y) < r.r + 12) {
        r.dead = true; lives--;
        if (lives <= 0) { alive = false; loop.stop(); api.gameOver(api.getScore()); }
      }
    });
    bullets = bullets.filter((b) => !b.dead);
    rocks = rocks.filter((r) => !r.dead && r.y < h + 30);
    draw();
  }
  function draw() {
    ctx.fillStyle = "#0f1330"; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#ffb32c";
    rocks.forEach((r) => { ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2); ctx.fill(); });
    ctx.fillStyle = "#00e5ff";
    bullets.forEach((b) => ctx.fillRect(b.x - 2, b.y - 8, 4, 10));
    ctx.fillStyle = "#c6ff3d";
    ctx.beginPath();
    ctx.moveTo(ship.x, ship.y - 16);
    ctx.lineTo(ship.x - 14, ship.y + 12);
    ctx.lineTo(ship.x + 14, ship.y + 12);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#9096c2"; ctx.font = "12px monospace"; ctx.textAlign = "left";
    ctx.fillText("Lives: " + lives, 8, 16);
  }
  loop = cg_loop(update);
  reset(); draw();
  return {
    start() { loop.start(); },
    restart() { reset(); loop.start(); },
    pause() { loop.stop(); },
    resume() { loop.start(); },
    destroy() { loop.stop(); keys.destroy(); destroyCanvas(); },
  };
};

/* ===========================================================
   FALLING-CATCH FACTORY  (catchFalling, fruitCatcher)
=========================================================== */
function cg_catchGame(host, api, opts) {
  const { canvas, ctx, w, h, destroy: destroyCanvas } = cg_setupCanvas(host);
  const ptr = cg_pointerX(host, canvas);
  let basket, items, spawnT, loop, timeLeft;

  function reset() {
    basket = { w: 70 };
    items = []; spawnT = 0; timeLeft = 40;
    api.setScore(0);
    api.setTimer(timeLeft);
  }
  function update(dt) {
    timeLeft -= dt;
    if (timeLeft <= 0) { loop.stop(); api.gameOver(api.getScore()); return; }
    api.setTimer(Math.ceil(timeLeft));

    basket.x = Math.max(basket.w / 2, Math.min(w - basket.w / 2, ptr.x));
    spawnT += dt;
    if (spawnT > 0.6) {
      spawnT = 0;
      const bad = Math.random() < opts.badChance;
      items.push({ x: Math.random() * (w - 20) + 10, y: -10, vy: 90 + Math.random() * 90, bad, icon: bad ? opts.badIcon : opts.goodIcon[Math.floor(Math.random() * opts.goodIcon.length)] });
    }
    items.forEach((it) => (it.y += it.vy * dt));
    items.forEach((it) => {
      if (!it.dead && it.y > h - 40 && it.y < h - 10 && Math.abs(it.x - basket.x) < basket.w / 2) {
        it.dead = true;
        if (it.bad) api.addScore(-5);
        else api.addScore(10);
      }
    });
    items = items.filter((it) => !it.dead && it.y < h + 20);
    draw();
  }
  function draw() {
    ctx.fillStyle = "#0f1330"; ctx.fillRect(0, 0, w, h);
    ctx.font = "26px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    items.forEach((it) => ctx.fillText(it.icon, it.x, it.y));
    ctx.fillStyle = "#00e5ff";
    ctx.fillRect(basket.x - basket.w / 2, h - 26, basket.w, 16);
  }
  loop = cg_loop(update);
  reset(); draw();
  return {
    start() { loop.start(); },
    restart() { reset(); loop.start(); },
    pause() { loop.stop(); },
    resume() { loop.start(); },
    destroy() { loop.stop(); api.hideTimer(); destroyCanvas(); },
  };
}
window.GameEngines.catchFalling = (host, api) => cg_catchGame(host, api, { goodIcon: ["🍎", "🍇", "⭐"], badIcon: "💣", badChance: 0.28 });
window.GameEngines.fruitCatcher = (host, api) => cg_catchGame(host, api, { goodIcon: ["🍉", "🍊", "🍓", "🍌"], badIcon: "💣", badChance: 0.25 });

/* ===========================================================
   LANE-DODGE FACTORY (avoidObstacles, carDodge, trafficEscape,
   highwayRacer, miniRacing, driftChallenge)
=========================================================== */
function cg_laneGame(host, api, opts) {
  const { canvas, ctx, w, h, destroy: destroyCanvas } = cg_setupCanvas(host);
  const ptr = cg_pointerX(host, canvas);
  const keys = cg_keys();
  let player, obstacles, spawnT, loop, elapsed, speed;

  function reset() {
    player = { x: w / 2, w: 34, h: 54 };
    obstacles = []; spawnT = 0; elapsed = 0; speed = opts.baseSpeed;
    api.setScore(0);
  }
  function update(dt) {
    elapsed += dt;
    speed = opts.baseSpeed + elapsed * opts.accel;
    api.setScore(Math.floor(elapsed * 10));

    let targetX = ptr.x;
    if (keys.down["ArrowLeft"]) targetX = player.x - 200 * dt * 20;
    if (keys.down["ArrowRight"]) targetX = player.x + 200 * dt * 20;
    player.x += (targetX - player.x) * Math.min(1, dt * 12);
    player.x = Math.max(player.w, Math.min(w - player.w, player.x));

    spawnT += dt;
    if (spawnT > Math.max(0.45, 1.1 - elapsed * 0.02)) {
      spawnT = 0;
      obstacles.push({ x: Math.random() * (w - 40) + 20, y: -40, w: 30, h: 50 });
    }
    obstacles.forEach((o) => (o.y += speed * dt));
    obstacles = obstacles.filter((o) => o.y < h + 60);
    obstacles.forEach((o) => {
      if (Math.abs(o.x - player.x) < (o.w + player.w) / 2 - 6 && Math.abs(o.y - (h - 60)) < (o.h + player.h) / 2 - 6) {
        loop.stop();
        api.gameOver(api.getScore());
      }
    });
    draw();
  }
  function draw() {
    ctx.fillStyle = opts.road; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(255,255,255,0.15)"; ctx.setLineDash([16, 14]); ctx.lineWidth = 3;
    const off = (performance.now() / 6) % 30;
    for (let x = w / 3; x < w; x += w / 3) {
      ctx.beginPath(); ctx.moveTo(x, -30 + off); ctx.lineTo(x, h); ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.fillStyle = opts.obstacleColor;
    obstacles.forEach((o) => ctx.fillRect(o.x - o.w / 2, o.y - o.h / 2, o.w, o.h));
    ctx.fillStyle = opts.playerColor;
    ctx.fillRect(player.x - player.w / 2, h - 60 - player.h / 2, player.w, player.h);
  }
  cg_dpad(api, { left: () => (player.x -= 24), right: () => (player.x += 24) });
  loop = cg_loop(update);
  reset(); draw();
  return {
    start() { loop.start(); },
    restart() { reset(); loop.start(); },
    pause() { loop.stop(); },
    resume() { loop.start(); },
    destroy() { loop.stop(); keys.destroy(); destroyCanvas(); },
  };
}
window.GameEngines.avoidObstacles = (host, api) => cg_laneGame(host, api, { road: "#1b2147", obstacleColor: "#ff2e9a", playerColor: "#00e5ff", baseSpeed: 140, accel: 4 });
window.GameEngines.carDodge = (host, api) => cg_laneGame(host, api, { road: "#22263f", obstacleColor: "#ffb32c", playerColor: "#c6ff3d", baseSpeed: 150, accel: 5 });
window.GameEngines.trafficEscape = (host, api) => cg_laneGame(host, api, { road: "#1c1f3a", obstacleColor: "#ff5252", playerColor: "#00e5ff", baseSpeed: 170, accel: 6 });
window.GameEngines.highwayRacer = (host, api) => cg_laneGame(host, api, { road: "#14172c", obstacleColor: "#9096c2", playerColor: "#ff2e9a", baseSpeed: 190, accel: 6 });
window.GameEngines.miniRacing = (host, api) => cg_laneGame(host, api, { road: "#171a30", obstacleColor: "#ffb32c", playerColor: "#00e5ff", baseSpeed: 160, accel: 5 });
window.GameEngines.driftChallenge = (host, api) => cg_laneGame(host, api, { road: "#1a1d38", obstacleColor: "#c6ff3d", playerColor: "#ff2e9a", baseSpeed: 200, accel: 7 });

/* ===========================================================
   ENDLESS RUNNER / JUMP GAME (shared jump-over-obstacle factory)
=========================================================== */
function cg_runnerGame(host, api, opts) {
  const { ctx, w, h, destroy: destroyCanvas } = cg_setupCanvas(host);
  let player, obstacles, spawnT, loop, elapsed, groundY, speed;

  function reset() {
    groundY = h - 40;
    player = { x: w * 0.2, y: groundY, vy: 0, size: 26, jumping: false };
    obstacles = []; spawnT = 0; elapsed = 0; speed = opts.baseSpeed;
    api.setScore(0);
  }
  function jump() {
    if (!player.jumping) { player.vy = -420; player.jumping = true; }
  }
  host.addEventListener("mousedown", jump);
  host.addEventListener("touchstart", (e) => { jump(); e.preventDefault(); }, { passive: false });
  window.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "ArrowUp") jump(); });

  function update(dt) {
    elapsed += dt;
    speed = opts.baseSpeed + elapsed * 8;
    api.setScore(Math.floor(elapsed * 12));

    player.vy += 1100 * dt;
    player.y += player.vy * dt;
    if (player.y > groundY) { player.y = groundY; player.vy = 0; player.jumping = false; }

    spawnT += dt;
    if (spawnT > Math.max(0.7, 1.4 - elapsed * 0.02)) { spawnT = 0; obstacles.push({ x: w + 20, w: 22, h: 34 }); }
    obstacles.forEach((o) => (o.x -= speed * dt));
    obstacles = obstacles.filter((o) => o.x > -30);
    obstacles.forEach((o) => {
      const px = player.x, py = player.y;
      if (Math.abs(o.x - px) < (o.w + player.size) / 2 - 4 && py > groundY - o.h + 8) {
        loop.stop(); api.gameOver(api.getScore());
      }
    });
    draw();
  }
  function draw() {
    ctx.fillStyle = "#0f1330"; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#2a2f5c"; ctx.beginPath(); ctx.moveTo(0, groundY + player.size / 2); ctx.lineTo(w, groundY + player.size / 2); ctx.stroke();
    ctx.fillStyle = opts.color;
    ctx.fillRect(player.x - player.size / 2, player.y - player.size / 2, player.size, player.size);
    ctx.fillStyle = "#ffb32c";
    obstacles.forEach((o) => ctx.fillRect(o.x - o.w / 2, groundY + player.size / 2 - o.h, o.w, o.h));
  }
  loop = cg_loop(update);
  reset(); draw();
  return {
    start() { loop.start(); },
    restart() { reset(); loop.start(); },
    pause() { loop.stop(); },
    resume() { loop.start(); },
    destroy() { loop.stop(); destroyCanvas(); },
  };
}
window.GameEngines.endlessRunner = (host, api) => cg_runnerGame(host, api, { baseSpeed: 220, color: "#00e5ff" });
window.GameEngines.jumpGame = (host, api) => cg_runnerGame(host, api, { baseSpeed: 200, color: "#c6ff3d" });

/* ===========================================================
   BALLOON POP
=========================================================== */
window.GameEngines.balloonPop = function (host, api) {
  const { canvas, ctx, w, h, destroy: destroyCanvas } = cg_setupCanvas(host);
  let balloons, spawnT, loop, timeLeft, colors = ["#ff2e9a", "#00e5ff", "#c6ff3d", "#ffb32c"];

  function reset() {
    balloons = []; spawnT = 0; timeLeft = 35;
    api.setScore(0); api.setTimer(timeLeft);
  }
  function update(dt) {
    timeLeft -= dt;
    if (timeLeft <= 0) { loop.stop(); api.gameOver(api.getScore()); return; }
    api.setTimer(Math.ceil(timeLeft));
    spawnT += dt;
    if (spawnT > 0.5) { spawnT = 0; balloons.push({ x: Math.random() * (w - 60) + 30, y: h + 20, r: 20 + Math.random() * 10, vy: 60 + Math.random() * 60, color: colors[Math.floor(Math.random() * colors.length)] }); }
    balloons.forEach((b) => (b.y -= b.vy * dt));
    balloons = balloons.filter((b) => b.y > -30 && !b.dead);
    draw();
  }
  function draw() {
    ctx.fillStyle = "#0f1330"; ctx.fillRect(0, 0, w, h);
    balloons.forEach((b) => { ctx.fillStyle = b.color; ctx.beginPath(); ctx.ellipse(b.x, b.y, b.r * 0.8, b.r, 0, 0, Math.PI * 2); ctx.fill(); });
  }
  function onTap(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left, y = clientY - rect.top;
    balloons.forEach((b) => {
      if (!b.dead && Math.hypot(b.x - x, b.y - y) < b.r + 6) { b.dead = true; api.addScore(10); }
    });
  }
  canvas.addEventListener("mousedown", (e) => onTap(e.clientX, e.clientY));
  canvas.addEventListener("touchstart", (e) => { if (e.touches[0]) onTap(e.touches[0].clientX, e.touches[0].clientY); e.preventDefault(); }, { passive: false });

  loop = cg_loop(update);
  reset(); draw();
  return {
    start() { loop.start(); },
    restart() { reset(); loop.start(); },
    pause() { loop.stop(); },
    resume() { loop.start(); },
    destroy() { loop.stop(); api.hideTimer(); destroyCanvas(); },
  };
};

/* ===========================================================
   COIN COLLECTOR
=========================================================== */
window.GameEngines.coinCollector = function (host, api) {
  const { ctx, w, h, destroy: destroyCanvas } = cg_setupCanvas(host);
  const keys = cg_keys();
  let player, coins, loop, timeLeft;

  function reset() {
    player = { x: w / 2, y: h / 2, r: 14 };
    coins = [];
    for (let i = 0; i < 10; i++) coins.push(spawnCoin());
    timeLeft = 30;
    api.setScore(0); api.setTimer(timeLeft);
  }
  function spawnCoin() { return { x: 20 + Math.random() * (w - 40), y: 20 + Math.random() * (h - 40) }; }
  function update(dt) {
    timeLeft -= dt;
    if (timeLeft <= 0) { loop.stop(); api.gameOver(api.getScore()); return; }
    api.setTimer(Math.ceil(timeLeft));
    let vx = 0, vy = 0;
    if (keys.down["ArrowLeft"]) vx -= 1;
    if (keys.down["ArrowRight"]) vx += 1;
    if (keys.down["ArrowUp"]) vy -= 1;
    if (keys.down["ArrowDown"]) vy += 1;
    player.x = Math.max(player.r, Math.min(w - player.r, player.x + vx * 220 * dt));
    player.y = Math.max(player.r, Math.min(h - player.r, player.y + vy * 220 * dt));
    coins.forEach((c) => { if (!c.dead && Math.hypot(c.x - player.x, c.y - player.y) < player.r + 10) { c.dead = true; api.addScore(10); } });
    if (coins.every((c) => c.dead)) coins.push(...Array.from({ length: 5 }, spawnCoin));
    coins = coins.filter((c) => !c.dead);
    draw();
  }
  function draw() {
    ctx.fillStyle = "#0f1330"; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#ffb32c";
    coins.forEach((c) => { ctx.beginPath(); ctx.arc(c.x, c.y, 9, 0, Math.PI * 2); ctx.fill(); });
    ctx.fillStyle = "#00e5ff";
    ctx.beginPath(); ctx.arc(player.x, player.y, player.r, 0, Math.PI * 2); ctx.fill();
  }
  cg_dpad(api, {
    up: () => (player.y -= 18), down: () => (player.y += 18),
    left: () => (player.x -= 18), right: () => (player.x += 18),
  });
  loop = cg_loop(update);
  reset(); draw();
  return {
    start() { loop.start(); },
    restart() { reset(); loop.start(); },
    pause() { loop.stop(); },
    resume() { loop.start(); },
    destroy() { loop.stop(); keys.destroy(); api.hideTimer(); destroyCanvas(); },
  };
};

/* ===========================================================
   STACK TOWER
=========================================================== */
window.GameEngines.stackTower = function (host, api) {
  const { ctx, w, h, destroy: destroyCanvas } = cg_setupCanvas(host);
  let blocks, current, dir, loop, alive, camOffset;

  function reset() {
    blocks = [{ x: w / 2 - 60, w: 120, y: h - 30 }];
    current = { x: 0, w: 120, y: h - 70, dir: 1 };
    camOffset = 0;
    alive = true;
    api.setScore(0);
  }
  function drop() {
    if (!alive) return;
    const last = blocks[blocks.length - 1];
    const overlapStart = Math.max(current.x, last.x);
    const overlapEnd = Math.min(current.x + current.w, last.x + last.w);
    const overlap = overlapEnd - overlapStart;
    if (overlap <= 4) { alive = false; loop.stop(); api.gameOver(api.getScore()); return; }
    current.x = overlapStart; current.w = overlap;
    blocks.push({ x: current.x, w: current.w, y: current.y });
    api.addScore(10);
    current = { x: 0, w: current.w, y: current.y - 40, dir: Math.random() < 0.5 ? 1 : -1 };
  }
  host.addEventListener("mousedown", drop);
  host.addEventListener("touchstart", (e) => { drop(); e.preventDefault(); }, { passive: false });
  window.addEventListener("keydown", (e) => { if (e.key === " ") drop(); });

  function update(dt) {
    if (!alive) return;
    current.x += current.dir * 140 * dt;
    if (current.x < -20 || current.x + current.w > w + 20) current.dir *= -1;
    if (current.y < h * 0.4) camOffset += (h * 0.4 - current.y) * 0.6 * dt;
    draw();
  }
  function draw() {
    ctx.fillStyle = "#0f1330"; ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.translate(0, camOffset);
    blocks.forEach((b, i) => { ctx.fillStyle = `hsl(${190 + i * 15},85%,55%)`; ctx.fillRect(b.x, b.y, b.w, 26); });
    ctx.fillStyle = "#c6ff3d"; ctx.fillRect(current.x, current.y, current.w, 26);
    ctx.restore();
  }
  loop = cg_loop(update);
  reset(); draw();
  return {
    start() { loop.start(); },
    restart() { reset(); loop.start(); },
    pause() { loop.stop(); },
    resume() { loop.start(); },
    destroy() { loop.stop(); destroyCanvas(); },
  };
};

/* ===========================================================
   TARGET PRACTICE
=========================================================== */
window.GameEngines.targetPractice = function (host, api) {
  const { canvas, ctx, w, h, destroy: destroyCanvas } = cg_setupCanvas(host);
  let target, loop, timeLeft, t = 0;

  function reset() {
    target = { x: w / 2, y: h / 2, r: 30 };
    timeLeft = 30; t = 0;
    api.setScore(0); api.setTimer(timeLeft);
  }
  function retarget() {
    target.x = 40 + Math.random() * (w - 80);
    target.y = 40 + Math.random() * (h - 80);
  }
  function update(dt) {
    timeLeft -= dt;
    if (timeLeft <= 0) { loop.stop(); api.gameOver(api.getScore()); return; }
    api.setTimer(Math.ceil(timeLeft));
    t += dt;
    draw();
  }
  function draw() {
    ctx.fillStyle = "#0f1330"; ctx.fillRect(0, 0, w, h);
    const rings = [[target.r, "#ff2e9a"], [target.r * 0.65, "#fff"], [target.r * 0.32, "#00e5ff"]];
    rings.forEach(([r, c]) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(target.x, target.y, r, 0, Math.PI * 2); ctx.fill(); });
  }
  function onTap(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left, y = clientY - rect.top;
    const d = Math.hypot(x - target.x, y - target.y);
    if (d < target.r * 0.32) api.addScore(30);
    else if (d < target.r * 0.65) api.addScore(15);
    else if (d < target.r) api.addScore(5);
    retarget();
  }
  canvas.addEventListener("mousedown", (e) => onTap(e.clientX, e.clientY));
  canvas.addEventListener("touchstart", (e) => { if (e.touches[0]) onTap(e.touches[0].clientX, e.touches[0].clientY); e.preventDefault(); }, { passive: false });

  loop = cg_loop(update);
  reset(); draw();
  return {
    start() { loop.start(); },
    restart() { reset(); loop.start(); },
    pause() { loop.stop(); },
    resume() { loop.start(); },
    destroy() { loop.stop(); api.hideTimer(); destroyCanvas(); },
  };
};

/* ===========================================================
   SPORTS: PENALTY KICK
=========================================================== */
window.GameEngines.penaltyKick = function (host, api) {
  const { canvas, ctx, w, h, destroy: destroyCanvas } = cg_setupCanvas(host);
  let rounds, kicked, keeperX, loop, resultTimer;

  function reset() {
    rounds = 5; kicked = false; resultTimer = 0;
    api.setScore(0);
    draw();
  }
  function shoot(clientX, clientY) {
    if (kicked || rounds <= 0) return;
    kicked = true;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    keeperX = w / 2 + (Math.random() - 0.5) * w * 0.5;
    const saved = Math.abs(x - keeperX) < 60;
    if (!saved) api.addScore(1);
    resultTimer = 0.9;
    lastResult = saved ? "SAVED!" : "GOAL! ⚽";
    draw();
  }
  let lastResult = "";
  canvas.addEventListener("mousedown", (e) => shoot(e.clientX, e.clientY));
  canvas.addEventListener("touchstart", (e) => { if (e.touches[0]) shoot(e.touches[0].clientX, e.touches[0].clientY); e.preventDefault(); }, { passive: false });

  function update(dt) {
    if (kicked) {
      resultTimer -= dt;
      if (resultTimer <= 0) {
        kicked = false; rounds--;
        if (rounds <= 0) { loop.stop(); api.gameOver(api.getScore(), `You scored ${api.getScore()} / 5`); return; }
      }
    }
    draw();
  }
  function draw() {
    ctx.fillStyle = "#0f1330"; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 4;
    ctx.strokeRect(w * 0.2, h * 0.15, w * 0.6, h * 0.3);
    if (kicked) {
      ctx.fillStyle = "#ff2e9a";
      ctx.beginPath(); ctx.arc(keeperX, h * 0.28, 18, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.font = "bold 18px sans-serif"; ctx.textAlign = "center";
      ctx.fillText(lastResult, w / 2, h * 0.6);
    } else {
      ctx.fillStyle = "#9096c2"; ctx.font = "14px sans-serif"; ctx.textAlign = "center";
      ctx.fillText("Tap where you want to shoot", w / 2, h * 0.75);
    }
    ctx.fillStyle = "#c6ff3d"; ctx.font = "bold 13px monospace"; ctx.textAlign = "left";
    ctx.fillText("Rounds left: " + rounds, 10, h - 12);
  }
  loop = cg_loop(update);
  reset();
  return {
    start() { loop.start(); },
    restart() { reset(); loop.start(); },
    pause() { loop.stop(); },
    resume() { loop.start(); },
    destroy() { loop.stop(); destroyCanvas(); },
  };
};

/* ===========================================================
   SPORTS: BASKETBALL SHOT
=========================================================== */
window.GameEngines.basketballShot = function (host, api) {
  const { canvas, ctx, w, h, destroy: destroyCanvas } = cg_setupCanvas(host);
  let ball, hoop, loop, timeLeft, dragStart, flying;

  function reset() {
    hoop = { x: w * 0.75, y: h * 0.28, r: 26 };
    resetBall();
    timeLeft = 35; flying = false;
    api.setScore(0); api.setTimer(timeLeft);
  }
  function resetBall() { ball = { x: w * 0.25, y: h * 0.75, vx: 0, vy: 0, r: 15 }; }
  function onDown(x, y) { if (!flying) dragStart = { x, y }; }
  function onUp(x, y) {
    if (!dragStart || flying) return;
    const dx = dragStart.x - x, dy = dragStart.y - y;
    ball.vx = dx * 2.4; ball.vy = dy * 2.4 - 60;
    flying = true;
    dragStart = null;
  }
  function toLocal(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return { x: clientX - rect.left, y: clientY - rect.top };
  }
  canvas.addEventListener("mousedown", (e) => { const p = toLocal(e.clientX, e.clientY); onDown(p.x, p.y); });
  canvas.addEventListener("mouseup", (e) => { const p = toLocal(e.clientX, e.clientY); onUp(p.x, p.y); });
  canvas.addEventListener("touchstart", (e) => { const t = e.touches[0]; const p = toLocal(t.clientX, t.clientY); onDown(p.x, p.y); e.preventDefault(); }, { passive: false });
  canvas.addEventListener("touchend", (e) => { const t = e.changedTouches[0]; const p = toLocal(t.clientX, t.clientY); onUp(p.x, p.y); e.preventDefault(); }, { passive: false });

  function update(dt) {
    timeLeft -= dt;
    if (timeLeft <= 0) { loop.stop(); api.gameOver(api.getScore()); return; }
    api.setTimer(Math.ceil(timeLeft));
    if (flying) {
      ball.vy += 500 * dt;
      ball.x += ball.vx * dt; ball.y += ball.vy * dt;
      if (Math.hypot(ball.x - hoop.x, ball.y - hoop.y) < hoop.r * 0.5 && ball.vy > 0) {
        api.addScore(2); flying = false; resetBall();
      } else if (ball.y > h + 30 || ball.x < -30 || ball.x > w + 30) {
        flying = false; resetBall();
      }
    }
    draw();
  }
  function draw() {
    ctx.fillStyle = "#0f1330"; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#ff2e9a"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(hoop.x, hoop.y, hoop.r, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#ffb32c";
    ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); ctx.fill();
    if (!flying) { ctx.fillStyle = "#9096c2"; ctx.font = "13px sans-serif"; ctx.textAlign = "center"; ctx.fillText("Drag back from the ball, release to shoot", w / 2, h - 14); }
  }
  loop = cg_loop(update);
  reset(); draw();
  return {
    start() { loop.start(); },
    restart() { reset(); loop.start(); },
    pause() { loop.stop(); },
    resume() { loop.start(); },
    destroy() { loop.stop(); api.hideTimer(); destroyCanvas(); },
  };
};

/* ===========================================================
   SPORTS: FOOTBALL GOAL (timing meter)
=========================================================== */
window.GameEngines.footballGoal = function (host, api) {
  const { canvas, ctx, w, h, destroy: destroyCanvas } = cg_setupCanvas(host);
  let meter, rounds, loop, locked, resultTimer, result;

  function reset() {
    meter = 0; rounds = 5; locked = false; resultTimer = 0;
    api.setScore(0);
  }
  function lock() {
    if (locked || rounds <= 0) return;
    locked = true;
    const sweetLow = 0.42, sweetHigh = 0.58;
    const success = meter > sweetLow && meter < sweetHigh;
    if (success) api.addScore(1);
    result = success ? "GOAL! 🥅" : "MISSED";
    resultTimer = 0.9;
  }
  host.addEventListener("mousedown", lock);
  host.addEventListener("touchstart", (e) => { lock(); e.preventDefault(); }, { passive: false });
  window.addEventListener("keydown", (e) => { if (e.key === " ") lock(); });

  function update(dt) {
    if (!locked) meter = (Math.sin(performance.now() / 350) + 1) / 2;
    else {
      resultTimer -= dt;
      if (resultTimer <= 0) {
        locked = false; rounds--;
        if (rounds <= 0) { loop.stop(); api.gameOver(api.getScore(), `You scored ${api.getScore()} / 5`); return; }
      }
    }
    draw();
  }
  function draw() {
    ctx.fillStyle = "#0f1330"; ctx.fillRect(0, 0, w, h);
    const barX = w * 0.15, barW = w * 0.7, barY = h * 0.55;
    ctx.fillStyle = "#1b2147"; ctx.fillRect(barX, barY, barW, 24);
    ctx.fillStyle = "#c6ff3d"; ctx.fillRect(barX + barW * 0.42, barY, barW * 0.16, 24);
    ctx.fillStyle = "#ff2e9a"; ctx.fillRect(barX + meter * barW - 3, barY - 6, 6, 36);
    ctx.fillStyle = "#fff"; ctx.font = "bold 16px sans-serif"; ctx.textAlign = "center";
    ctx.fillText(locked ? result : "Tap when the marker is in the green zone", w / 2, h * 0.35);
    ctx.fillStyle = "#9096c2"; ctx.font = "13px monospace";
    ctx.fillText("Rounds left: " + rounds, w / 2, h * 0.75);
  }
  loop = cg_loop(update);
  reset(); draw();
  return {
    start() { loop.start(); },
    restart() { reset(); loop.start(); },
    pause() { loop.stop(); },
    resume() { loop.start(); },
    destroy() { loop.stop(); destroyCanvas(); },
  };
};

/* ===========================================================
   SPORTS: BASEBALL HIT (timing)
=========================================================== */
window.GameEngines.baseballHit = function (host, api) {
  const { canvas, ctx, w, h, destroy: destroyCanvas } = cg_setupCanvas(host);
  let ball, pitches, loop, swung, resultText, resultTimer;

  function reset() {
    pitches = 6; resultTimer = 0; resultText = "";
    api.setScore(0);
    newPitch();
  }
  function newPitch() {
    ball = { y: h * 0.5, progress: 0, dur: 0.9 + Math.random() * 0.5 };
    swung = false;
  }
  function swing() {
    if (swung || pitches <= 0) return;
    swung = true;
    const hitZone = ball.progress > 0.72 && ball.progress < 0.92;
    if (hitZone) { api.addScore(1); resultText = "HIT! 💥"; } else resultText = "MISS";
    resultTimer = 0.7;
  }
  host.addEventListener("mousedown", swing);
  host.addEventListener("touchstart", (e) => { swing(); e.preventDefault(); }, { passive: false });
  window.addEventListener("keydown", (e) => { if (e.key === " ") swing(); });

  function update(dt) {
    if (!swung) {
      ball.progress += dt / ball.dur;
      if (ball.progress >= 1) { swung = true; resultText = "MISS"; resultTimer = 0.5; }
    } else {
      resultTimer -= dt;
      if (resultTimer <= 0) {
        pitches--;
        if (pitches <= 0) { loop.stop(); api.gameOver(api.getScore(), `You hit ${api.getScore()} / 6 pitches`); return; }
        newPitch();
      }
    }
    draw();
  }
  function draw() {
    ctx.fillStyle = "#0f1330"; ctx.fillRect(0, 0, w, h);
    const x = w * 0.1 + ball.progress * w * 0.75;
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x, h * 0.5, 10, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#c6ff3d"; ctx.strokeRect(w * 0.78, h * 0.35, w * 0.12, h * 0.3);
    if (swung) { ctx.fillStyle = "#ffb32c"; ctx.font = "bold 18px sans-serif"; ctx.textAlign = "center"; ctx.fillText(resultText, w / 2, h * 0.2); }
    ctx.fillStyle = "#9096c2"; ctx.font = "13px monospace"; ctx.textAlign = "left";
    ctx.fillText("Pitches left: " + pitches, 10, h - 12);
  }
  loop = cg_loop(update);
  reset(); draw();
  return {
    start() { loop.start(); },
    restart() { reset(); loop.start(); },
    pause() { loop.stop(); },
    resume() { loop.start(); },
    destroy() { loop.stop(); destroyCanvas(); },
  };
};

/* ===========================================================
   SPORTS: TENNIS CHALLENGE (wall rally)
=========================================================== */
window.GameEngines.tennisChallenge = function (host, api) {
  const { canvas, ctx, w, h, destroy: destroyCanvas } = cg_setupCanvas(host);
  const ptr = cg_pointerX(host, canvas);
  let paddle, ball, loop, alive, rally;

  function reset() {
    paddle = { y: h / 2, h: 80 };
    ball = { x: w * 0.6, y: h / 2, vx: -220, vy: 120, r: 8 };
    rally = 0; alive = true;
    api.setScore(0);
  }
  function update(dt) {
    if (!alive) return;
    paddle.y = Math.max(paddle.h / 2, Math.min(h - paddle.h / 2, ptr.x));
    ball.x += ball.vx * dt; ball.y += ball.vy * dt;
    if (ball.y < ball.r || ball.y > h - ball.r) ball.vy *= -1;
    if (ball.x > w - ball.r) ball.vx *= -1;
    if (ball.x < 40 && Math.abs(ball.y - paddle.y) < paddle.h / 2) {
      ball.vx = Math.abs(ball.vx) * 1.03; rally++; api.setScore(rally);
    } else if (ball.x < 0) {
      alive = false; loop.stop(); api.gameOver(rally);
    }
    draw();
  }
  function draw() {
    ctx.fillStyle = "#0f1330"; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#00e5ff"; ctx.fillRect(20, paddle.y - paddle.h / 2, 8, paddle.h);
    ctx.fillStyle = "#c6ff3d"; ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); ctx.fill();
  }
  cg_dpad(api, { up: () => (paddle.y -= 24), down: () => (paddle.y += 24) });
  loop = cg_loop(update);
  reset(); draw();
  return {
    start() { loop.start(); },
    restart() { reset(); loop.start(); },
    pause() { loop.stop(); },
    resume() { loop.start(); },
    destroy() { loop.stop(); destroyCanvas(); },
  };
};
