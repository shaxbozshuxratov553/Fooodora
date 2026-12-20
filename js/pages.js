// pages.js: starts the app and holds the logic for each page.
function initHome() {
  $("#heroSearch").onsubmit = e => { e.preventDefault(); location.href = link("foods.html?q=" + encodeURIComponent($("#heroQ").value.trim())); };
  const hero = ["Burgers", "Pizza", "Sushi", "Traditional Uzbek Food", "Desserts", "Pasta"];
  $("#collage").innerHTML = hero.map((n, i) => `<img src="${foodImg(catByName[n].emoji, catByName[n].color, i * 5 + 3)}" alt="${n}">`).join("");
  $("#cats").innerHTML = CATS.map(c => `<a class="cat" href="${link("foods.html?cat=" + encodeURIComponent(c.name))}"><span>${c.emoji}</span>${c.name}</a>`).join("");
  $$("[data-href]").forEach(a => a.href = link(a.dataset.href));
  load($("#best"), () => $("#best").innerHTML = [...products].sort((a, b) => b.orders - a.orders).slice(0, 8).map(foodCard).join(""));
  load($("#offers"), () => $("#offers").innerHTML = products.filter(p => p.disc >= 25).sort((a, b) => b.orders - a.orders).slice(0, 4).map(foodCard).join(""));
  $("#rests").innerHTML = [...restaurants].sort((a, b) => b.rating - a.rating).slice(0, 6).map(restCard).join("");
  const rv = [["Dilnoza K.", "Plov arrived hot and the portion was huge. Our regular Friday order now."], ["Jasur M.", "Sushi in 25 minutes, still cold in the middle where it should be. Impressive."], ["Malika R.", "Easy to find what I wanted. The offers section saved me a lot on a family order."]];
  $("#reviews").innerHTML = rv.map(r => `<div class="card pad review"><span class="star">★★★★★</span><p>${r[1]}</p><b>${r[0]}</b></div>`).join("");
  if (recent.length) { $("#recentSec").hidden = false; $("#recent").innerHTML = recent.slice(0, 4).map(i => foodCard(byId[i])).join(""); }
}

function initFoods() {
  const st = { q: params.get("q") || "", cat: params.get("cat") || "All", sort: params.get("sort") || "popular", rating: 0, fav: params.get("fav") === "1", shown: 24 };
  $("#q").value = st.q; $("#sort").value = st.sort; $("#favOnly").checked = st.fav;
  $("#chips").innerHTML = ["All", ...CATS.map(c => c.name)].map(n => `<button class="chip" data-c="${n}">${n}</button>`).join("");
  function draw() {
    $$(".chip").forEach(c => c.classList.toggle("on", c.dataset.c === st.cat));
    const words = st.q.toLowerCase().split(/\s+/).filter(Boolean);
    const list = products.filter(p => {
      const hay = (p.name + " " + p.rest + " " + p.cat).toLowerCase();
      return words.every(w => hay.includes(w)) && (st.cat === "All" || p.cat === st.cat) && p.rating >= st.rating && (!st.fav || favs.includes(p.id));
    });
    const sorts = { popular: (a, b) => b.orders - a.orders, low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price, rating: (a, b) => b.rating - a.rating, discount: (a, b) => b.disc - a.disc };
    list.sort(sorts[st.sort]);
    $("#count").textContent = list.length + " result" + (list.length === 1 ? "" : "s");
    $("#list").innerHTML = list.length ? list.slice(0, st.shown).map(foodCard).join("") :
      '<div class="empty" style="grid-column:1/-1"><div class="big">🔍</div><h3>No meals found</h3><p class="muted">Try a different word, category or rating.</p></div>';
    $("#more").hidden = list.length <= st.shown;
  }
  window.refreshFavs = () => { if (st.fav) draw(); };
  const reset = () => { st.shown = 24; draw(); };
  $("#q").oninput = e => { st.q = e.target.value; reset(); };
  $("#sort").onchange = e => { st.sort = e.target.value; reset(); };
  $("#rating").onchange = e => { st.rating = +e.target.value; reset(); };
  $("#favOnly").onchange = e => { st.fav = e.target.checked; reset(); };
  $("#chips").onclick = e => { const c = e.target.closest("[data-c]"); if (c) { st.cat = c.dataset.c; reset(); } };
  $("#more").onclick = () => { st.shown += 24; draw(); };
  load($("#list"), draw);
}

// restaurants.html shows the list, or one restaurant's menu when the URL has ?id=
function initRestaurants() {
  const id = +params.get("id");
  if (id && restById[id]) return showRestaurant(restById[id]);
  $("#listView").hidden = false;
  const draw = () => {
    const q = $("#rq").value.toLowerCase();
    const l = restaurants.filter(r => (r.name + " " + r.cats.join(" ")).toLowerCase().includes(q));
    $("#count").textContent = l.length + " restaurants";
    $("#rests").innerHTML = l.length ? l.map(restCard).join("") : '<div class="empty" style="grid-column:1/-1"><div class="big">🍽️</div><h3>No restaurants found</h3></div>';
  };
  $("#rq").oninput = draw;
  load($("#rests"), draw);
}
function showRestaurant(r) {
  $("#detailView").hidden = false;
  document.title = r.name + " | Foodora";
  $("#rhead").innerHTML = `<div class="rhead"><div class="wrap rhead-in"><img src="${foodImg(r.emoji, r.color, r.id * 7)}" alt="${r.name}">
   <div><a class="muted" href="${link("restaurants.html")}">← All restaurants</a><h1 class="h2">${r.name}</h1><p class="lead">${r.cats.join(", ")}</p>
   <p>${stars(r.rating)} · ${r.time}-${r.time + 10} min · Minimum order ${money(r.min)}</p></div></div></div>`;
  let cat = "All";
  const menu = products.filter(p => p.rid === r.id);
  $("#dchips").innerHTML = ["All", ...r.cats].map(n => `<button class="chip" data-c="${n}">${n}</button>`).join("");
  const draw = () => {
    $$("#dchips .chip").forEach(c => c.classList.toggle("on", c.dataset.c === cat));
    $("#dlist").innerHTML = menu.filter(p => cat === "All" || p.cat === cat).sort((a, b) => b.orders - a.orders).map(foodCard).join("");
  };
  $("#dchips").onclick = e => { const c = e.target.closest("[data-c]"); if (c) { cat = c.dataset.c; draw(); } };
  load($("#dlist"), draw);
}

function initContact() {
  $("#contactForm").onsubmit = e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    store.set("foodora_messages", [...store.get("foodora_messages", []), { ...d, date: new Date().toISOString() }]);
    e.target.reset(); toast("Message sent. We will reply soon.");
  };
}

// ---------- Start ----------
const INIT = { home: initHome, foods: initFoods, restaurants: initRestaurants, contact: initContact, cart: renderCart };
renderLayout();
if (document.body.dataset.page === "about") { /* static page, no data needed */ }
else loadData().then(() => INIT[document.body.dataset.page]()).catch(err => {
  console.error(err);
  $("main").innerHTML = `<section class="wrap sec"><div class="empty"><div class="big">⚠️</div><h1 class="h2">Could not load the food data</h1>
   <p class="lead">Browsers block loading <code>data/foods.json</code> when a page is opened straight from a folder (file://).<br>Start a small local server in the project folder, then open <b>http://localhost:8000</b>:</p>
   <p><code>python -m http.server 8000</code></p></div></section>`;
});
