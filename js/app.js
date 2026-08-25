/* ===========================================================
   APP.JS — shared utilities used by every page on the site.
   Handles: theme, localStorage data, favorites, recently played,
   high scores, search, card rendering, nav wiring, ad slots.
   =========================================================== */

const STORE = {
  THEME: "mg_theme",
  FAVORITES: "mg_favorites",
  RECENT: "mg_recent",
  SCORES: "mg_highscores",
};

/* ---------- tiny storage helpers (all LocalStorage, no backend) ---------- */
function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}
function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    /* storage full or unavailable — fail silently, game still works */
  }
}

/* ---------- theme (dark default, light optional) ---------- */
function initTheme() {
  const saved = localStorage.getItem(STORE.THEME) || "dark";
  document.documentElement.setAttribute("data-theme", saved);
  updateThemeToggleLabel(saved);
}
function toggleTheme() {
  const current = document.documentElement.getAttribute("data-theme");
  const next = current === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem(STORE.THEME, next);
  updateThemeToggleLabel(next);
}
function updateThemeToggleLabel(theme) {
  document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
    btn.textContent = theme === "dark" ? "☀️" : "🌙";
    btn.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
  });
}

/* ---------- favorites ---------- */
function getFavorites() {
  return readJSON(STORE.FAVORITES, []);
}
function isFavorite(id) {
  return getFavorites().includes(id);
}
function toggleFavorite(id) {
  const favs = getFavorites();
  const idx = favs.indexOf(id);
  if (idx === -1) favs.push(id);
  else favs.splice(idx, 1);
  writeJSON(STORE.FAVORITES, favs);
  return favs.includes(id);
}

/* ---------- recently played ---------- */
function addRecentlyPlayed(id) {
  let recent = readJSON(STORE.RECENT, []);
  recent = recent.filter((g) => g !== id);
  recent.unshift(id);
  recent = recent.slice(0, 12);
  writeJSON(STORE.RECENT, recent);
}
function getRecentlyPlayed() {
  return readJSON(STORE.RECENT, []);
}

/* ---------- high scores ---------- */
function getHighScore(id) {
  const scores = readJSON(STORE.SCORES, {});
  return scores[id] || 0;
}
function setHighScore(id, score) {
  const scores = readJSON(STORE.SCORES, {});
  if (!scores[id] || score > scores[id]) {
    scores[id] = score;
    writeJSON(STORE.SCORES, scores);
    return true; // new best
  }
  return false;
}

/* ---------- lookups ---------- */
function findGame(id) {
  return GAMES.find((g) => g.id === id);
}
function gamesByCategory(cat) {
  return GAMES.filter((g) => g.cat === cat);
}
function searchGames(query) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return GAMES.filter(
    (g) =>
      g.name.toLowerCase().includes(q) ||
      g.cat.toLowerCase().includes(q) ||
      g.desc.toLowerCase().includes(q)
  );
}

/* ---------- card rendering (used on index, games, search results) ---------- */
function gameCardHTML(game) {
  const fav = isFavorite(game.id);
  const best = getHighScore(game.id);
  return `
    <article class="game-card" data-id="${game.id}">
      <a href="${game.standalone && game.cat === "3D Games" ? game.standalone : `game.html?id=${game.id}`}" class="game-card__thumb" target="_blank" rel="noopener noreferrer" aria-label="Play ${escapeHTML(game.name)} in a new tab">
        <span class="game-card__icon">${game.icon}</span>
        <span class="game-card__cat-tag">${escapeHTML(game.cat)}</span>
      </a>
      <div class="game-card__body">
        <h3 class="game-card__title">${escapeHTML(game.name)}</h3>
        <p class="game-card__desc">${escapeHTML(game.desc)}</p>
        ${best ? `<p class="game-card__best">Best: ${best}</p>` : ""}
      </div>
      <div class="game-card__actions">
        <a href="${game.standalone && game.cat === "3D Games" ? game.standalone : `game.html?id=${game.id}`}" class="btn btn--play" target="_blank" rel="noopener noreferrer">Play Now</a>
        <button class="btn-fav ${fav ? "is-active" : ""}" data-fav-id="${game.id}" aria-label="Toggle favorite">
          ${fav ? "★" : "☆"}
        </button>
      </div>
    </article>`;
}

function renderCards(container, games, emptyMessage) {
  if (!container) return;
  if (!games.length) {
    container.innerHTML = `<p class="empty-state">${emptyMessage || "No games found"}</p>`;
    return;
  }
  container.innerHTML = games.map(gameCardHTML).join("");
  wireFavoriteButtons(container);
}

function wireFavoriteButtons(scope) {
  (scope || document).querySelectorAll("[data-fav-id]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const id = btn.getAttribute("data-fav-id");
      const nowFav = toggleFavorite(id);
      btn.classList.toggle("is-active", nowFav);
      btn.textContent = nowFav ? "★" : "☆";
    });
  });
}

function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

/* ---------- ad placeholder components (dev placeholders, network-safe) ---------- */
function showTopAd(mountId) {
  const el = document.getElementById(mountId);
  if (!el) return;
  el.innerHTML = `<div class="ad-slot ad-slot--top" role="complementary" aria-label="Advertisement">ADVERTISEMENT</div>`;
}
function showBetweenGamesAd(mountId) {
  const el = document.getElementById(mountId);
  if (!el) return;
  el.innerHTML = `<div class="ad-slot ad-slot--inline" role="complementary" aria-label="Advertisement">ADVERTISEMENT</div>`;
}
function showGameAd(mountId) {
  const el = document.getElementById(mountId);
  if (!el) return;
  el.innerHTML = `<div class="ad-slot ad-slot--game" role="complementary" aria-label="Advertisement">ADVERTISEMENT</div>`;
}

/* ---------- shared nav / footer wiring ---------- */
function initNav() {
  const toggle = document.querySelector(".nav__burger");
  const menu = document.querySelector(".nav__links");
  if (toggle && menu) {
    toggle.addEventListener("click", () => {
      const open = menu.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }
  document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
    btn.addEventListener("click", toggleTheme);
  });

  // universal search box wiring (present on every page's nav)
  const searchInput = document.querySelector("[data-nav-search]");
  if (searchInput) {
    searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && searchInput.value.trim()) {
        window.location.href = "games.html?q=" + encodeURIComponent(searchInput.value.trim());
      }
    });
  }

  // highlight current page link
  const path = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav__links a").forEach((a) => {
    if (a.getAttribute("href").split("?")[0] === path) a.classList.add("is-current");
  });

  document.querySelectorAll("[data-footer-year]").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initNav();
});
