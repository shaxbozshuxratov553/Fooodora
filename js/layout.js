// layout.js: the navigation bar and footer, injected so they are identical on every page.
const PAGES = [["index.html", "Home", "home"], ["foods.html", "Explore Foods", "foods"], ["restaurants.html", "Restaurants", "restaurants"], ["about.html", "About Us", "about"], ["contact.html", "Contact", "contact"], ["cart.html", "Shopping Cart", "cart"]];

function renderLayout() {
  const cur = document.body.dataset.page;
  $("#nav").innerHTML = `<header class="nav"><div class="wrap nav-in">
    <a class="logo" href="${link("index.html")}">Foodora</a>
    <nav class="links" id="links" aria-label="Main">${PAGES.map(p => `<a href="${link(p[0])}" class="${p[2] === cur ? "on" : ""}">${p[1]}</a>`).join("")}</nav>
    <div class="tools">
      <a class="support-btn ${cur === "donate" ? "on" : ""}" href="${link("donate.html")}" aria-label="Support Me"><span class="hrt">❤️</span><span class="st">Support Me</span></a>
      <a class="ibtn" href="${link("foods.html?fav=1")}" aria-label="Favorites">${ICON.heart}<span class="dot" id="favDot"></span></a>
      <a class="ibtn" href="${link("cart.html")}" aria-label="Cart">${ICON.cart}<span class="dot" id="cartDot"></span></a>
      <button class="ibtn burger" id="burger" aria-label="Open menu">${ICON.menu}</button>
    </div></div></header>`;
  $("#foot").innerHTML = `<footer class="foot"><div class="wrap foot-in">
    <div><span class="logo">Foodora</span><p>Food delivery from the best kitchens in Tashkent.<br>Demo project: no real orders or payments.</p></div>
    <div><b>Explore</b>${PAGES.slice(0, 3).map(p => `<a href="${link(p[0])}">${p[1]}</a>`).join("")}</div>
    <div><b>Company</b>${PAGES.slice(3).map(p => `<a href="${link(p[0])}">${p[1]}</a>`).join("")}</div></div></footer>`;
  $("#burger").onclick = () => $("#links").classList.toggle("open");
  updateBadges();
}

function updateBadges() {
  const n = Object.values(cart).reduce((a, b) => a + b, 0);
  $("#cartDot").textContent = n || "";
  $("#favDot").textContent = favs.length || "";
}
