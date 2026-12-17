const BACKEND_URL = "https://northstar-backend-cs3a.onrender.com";

// Check that the separate backend is reachable. Search itself uses DuckDuckGo directly.
async function checkBackend() {
  try {
    const response = await fetch(`${BACKEND_URL}/api/health`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    console.log("Backend connected:", data);
  } catch (error) {
    console.error("Backend connection error:", error);
  }
}
checkBackend();

// Simple single-page navigation.
const navLinks = document.querySelectorAll(".nav-link");
const pages = document.querySelectorAll(".page");

function showPage(pageId) {
  const validPage = document.getElementById(pageId) ? pageId : "home";
  pages.forEach(page => page.classList.toggle("active-page", page.id === validPage));
  navLinks.forEach(link => link.classList.toggle("active", link.dataset.page === validPage));
  if (location.hash !== `#${validPage}`) history.replaceState(null, "", `#${validPage}`);
  window.scrollTo({ top: 0, behavior: "smooth" });
}
navLinks.forEach(link => link.addEventListener("click", event => {
  event.preventDefault();
  showPage(link.dataset.page);
}));
document.querySelectorAll('a[href^="#"]:not(.nav-link)').forEach(link => {
  link.addEventListener("click", event => {
    const pageId = link.getAttribute("href").slice(1);
    if (document.getElementById(pageId)) {
      event.preventDefault();
      showPage(pageId);
    }
  });
});
window.addEventListener("hashchange", () => showPage(location.hash.slice(1) || "home"));
showPage(location.hash.slice(1) || "home");

// Submit searches directly to DuckDuckGo; this is web search, not a proxy.
const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
searchForm.addEventListener("submit", event => {
  event.preventDefault();
  const query = searchInput.value.trim();
  if (!query) return;
  const searchUrl = `https://duckduckgo.com/?q=${encodeURIComponent(query)}`;
  window.open(searchUrl, "_blank", "noopener,noreferrer");
});

// Filter the visible game cards.
const gameFilter = document.getElementById("game-filter");
const gameCards = [...document.querySelectorAll(".game-card")];
const emptyGames = document.getElementById("empty-games");
gameFilter.addEventListener("input", () => {
  const query = gameFilter.value.trim().toLowerCase();
  let visible = 0;
  gameCards.forEach(card => {
    const match = card.dataset.name.includes(query);
    card.hidden = !match;
    if (match) visible++;
  });
  emptyGames.hidden = visible !== 0;
});
