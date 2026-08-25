/* ===========================================================
   GAME.JS — runs on game.html. Loads one game by id, builds the
   shared HUD/stage shell, and exposes a uniform API object that
   every engine module (js/engines/*.js) is written against.
   =========================================================== */

(function () {
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");
  const game = findGame(id);

  const root = document.getElementById("game-root");
  if (!game) {
    root.innerHTML = `<div class="empty-state">Game not found. <a href="games.html" style="color:var(--cyan)">Browse all games →</a></div>`;
    return;
  }

  document.title = game.name + " — Play Free Online | MiniGames";
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute("content", `Play ${game.name} free online. ${game.desc} No download required — works on mobile and desktop.`);

  addRecentlyPlayed(game.id);

  root.innerHTML = `
    <header class="game-header">
      <div class="container">
        <a href="games.html" class="game-header__back">← Back to Games</a>
        <div class="game-header__row">
          <span class="game-header__icon">${game.icon}</span>
          <div>
            <h1 class="game-header__title">${escapeHTML(game.name)}</h1>
            <p class="game-header__desc">${escapeHTML(game.desc)}</p>
          </div>
          <div style="margin-left:auto; display:flex; gap:8px;">
            <button class="icon-btn" id="fav-btn" aria-label="Favorite">${isFavorite(game.id) ? "★" : "☆"}</button>
            <button class="icon-btn" data-theme-toggle aria-label="Toggle theme">🌙</button>
          </div>
        </div>
        <div id="top-ad"></div>
      </div>
    </header>

    <div class="container">
      <section class="game-stage">
        <div class="game-stage__hud">
          <div class="hud-stats">
            <div class="hud-stat">Score<b id="hud-score">0</b></div>
            <div class="hud-stat">Best<b id="hud-best">${getHighScore(game.id)}</b></div>
            <div class="hud-stat" id="hud-timer-wrap" style="display:none;">Time<b id="hud-timer">--</b></div>
          </div>
          <div class="hud-controls">
            <button class="icon-btn" id="pause-btn" aria-label="Pause">⏸</button>
            <button class="icon-btn" id="restart-btn" aria-label="Restart">↻</button>
            <button class="icon-btn" id="sound-btn" aria-label="Toggle sound">🔊</button>
          </div>
        </div>
        <div class="game-canvas-wrap">
          <div id="stage" style="width:100%;height:100%;"></div>
          <div class="game-overlay" id="overlay">
            <h3>${escapeHTML(game.name)}</h3>
            <p>${escapeHTML(game.instructions || "")}</p>
            <button class="btn btn--primary" id="start-btn">▶ Play</button>
          </div>
        </div>
        <div class="touch-controls" id="touch-controls"></div>
      </section>

      <div id="between-ad"></div>

      <section class="how-to-play">
        <h3>How to Play</h3>
        <p>${escapeHTML(game.instructions || "")}</p>
      </section>

      <section class="section">
        <div class="section__head">
          <h2 class="section__title"><span class="eyebrow-icon">🎮</span>Related Games</h2>
        </div>
        <div class="grid" id="related-grid"></div>
      </section>
    </div>
  `;

  showTopAd("top-ad");
  showBetweenGamesAd("between-ad");

  const related = gamesByCategory(game.cat).filter((g) => g.id !== game.id).slice(0, 4);
  renderCards(document.getElementById("related-grid"), related.length ? related : GAMES.filter(g => g.id !== game.id).slice(0, 4));

  document.getElementById("fav-btn").addEventListener("click", () => {
    const nowFav = toggleFavorite(game.id);
    document.getElementById("fav-btn").textContent = nowFav ? "★" : "☆";
  });

  const stage = document.getElementById("stage");
  const overlay = document.getElementById("overlay");
  const scoreEl = document.getElementById("hud-score");
  const bestEl = document.getElementById("hud-best");
  const timerWrap = document.getElementById("hud-timer-wrap");
  const timerEl = document.getElementById("hud-timer");
  const pauseBtn = document.getElementById("pause-btn");
  const restartBtn = document.getElementById("restart-btn");
  const soundBtn = document.getElementById("sound-btn");
  const touchControls = document.getElementById("touch-controls");

  const isTouch = "ontouchstart" in window || navigator.maxTouchPoints > 0;
  let soundOn = true;
  let currentScore = 0;
  let controller = null;
  let started = false;

  const api = {
    isTouch,
    stageEl: stage,
    touchControlsEl: touchControls,
    get soundOn() { return soundOn; },

    setScore(n) {
      currentScore = n;
      scoreEl.textContent = Math.round(n);
    },
    addScore(n) {
      api.setScore(currentScore + n);
    },
    getScore() {
      return currentScore;
    },
    setTimer(seconds) {
      timerWrap.style.display = "flex";
      timerEl.textContent = seconds;
    },
    hideTimer() {
      timerWrap.style.display = "none";
    },
    showTouchControls(html) {
      touchControls.innerHTML = html;
      touchControls.classList.toggle("is-touch-enabled", isTouch);
    },
    gameOver(finalScore, message) {
      const score = finalScore != null ? finalScore : currentScore;
      const isNewBest = setHighScore(game.id, score);
      bestEl.textContent = getHighScore(game.id);
      overlay.classList.remove("is-hidden");
      overlay.innerHTML = `
        <h3>Game Over</h3>
        <p>${message || `Score: ${Math.round(score)}`}${isNewBest ? " — New Best! 🎉" : ""}</p>
        <button class="btn btn--primary" id="start-btn">↻ Play Again</button>`;
      bindStart();
      started = false;
    },
    win(message) {
      overlay.classList.remove("is-hidden");
      overlay.innerHTML = `
        <h3>You Win! 🏆</h3>
        <p>${message || ""}</p>
        <button class="btn btn--primary" id="start-btn">↻ Play Again</button>`;
      bindStart();
      started = false;
    },
    message(title, msg) {
      overlay.classList.remove("is-hidden");
      overlay.innerHTML = `<h3>${title}</h3><p>${msg || ""}</p><button class="btn btn--primary" id="start-btn">▶ Continue</button>`;
      bindStart();
    },
    hideOverlay() {
      overlay.classList.add("is-hidden");
    },
    vibrate(ms) {
      if (navigator.vibrate) navigator.vibrate(ms || 15);
    },
  };

  function bindStart() {
    const btn = document.getElementById("start-btn");
    if (!btn) return;
    btn.addEventListener("click", () => {
      api.hideOverlay();
      api.setScore(0);
      started = true;
      pauseBtn.textContent = "⏸";
      if (controller && controller.restart) controller.restart();
      else if (controller && controller.start) controller.start();
    });
  }

  function loadEngine(engineFile, fnName) {
    // 3D games are packaged as complete, self-contained pages. Loading them
    // in an iframe keeps their Three.js/engine state isolated and prevents
    // the shared website shell from breaking the game.
    if (engineFile === "3d-standalone" && game.standalone) {
      stage.innerHTML = `<iframe class="standalone-3d-game" src="${game.standalone}" title="${escapeHTML(game.name)}" allow="autoplay; fullscreen; gamepad; xr-spatial-tracking" allowfullscreen></iframe>`;
      controller = {
        restart() {
          const frame = stage.querySelector(".standalone-3d-game");
          if (frame) frame.src = frame.src;
        },
        pause() {},
        resume() {}
      };
      return;
    }

    const existing = window.GameEngines && window.GameEngines[fnName];
    if (existing) {
      init(existing);
      return;
    }
    const script = document.createElement("script");
    script.src = `js/engines/${engineFile}.js`;
    script.onload = () => {
      const fn = window.GameEngines && window.GameEngines[fnName];
      if (fn) init(fn);
      else stage.innerHTML = `<div class="empty-state">This game failed to load.</div>`;
    };
    script.onerror = () => {
      stage.innerHTML = `<div class="empty-state">This game failed to load.</div>`;
    };
    document.body.appendChild(script);
  }

  function init(factory) {
    try {
      controller = factory(stage, api);
    } catch (err) {
      console.error(err);
      stage.innerHTML = `<div class="empty-state">Something went wrong loading this game.</div>`;
    }
    bindStart();
  }

  pauseBtn.addEventListener("click", () => {
    if (!started || !controller) return;
    if (pauseBtn.textContent === "⏸" && controller.pause) {
      controller.pause();
      pauseBtn.textContent = "▶";
    } else if (controller.resume) {
      controller.resume();
      pauseBtn.textContent = "⏸";
    }
  });
  restartBtn.addEventListener("click", () => {
    if (!controller) return;
    api.hideOverlay();
    api.setScore(0);
    started = true;
    pauseBtn.textContent = "⏸";
    if (controller.restart) controller.restart();
  });
  soundBtn.addEventListener("click", () => {
    soundOn = !soundOn;
    soundBtn.textContent = soundOn ? "🔊" : "🔇";
  });

  loadEngine(game.engine, game.fn);
})();
