// catalog.js: loads data/foods.json, builds food and restaurant cards, product pop-up, favorites.
let CATS = [], restaurants = [], products = [], byId = {}, restById = {}, catByName = {};

async function loadData() {
  const res = await fetch(ROOT + "data/foods.json");
  if (!res.ok) throw new Error("HTTP " + res.status);
  const data = await res.json();
  CATS = data.categories; restaurants = data.restaurants;
  catByName = Object.fromEntries(CATS.map(c => [c.name, c]));
  restaurants.forEach(r => { r.cuisine = r.cats.slice(0, 2).join(" / "); });
  products = data.products.map(p => ({ ...p, e: catByName[p.cat].emoji, c: catByName[p.cat].color }));
  byId = Object.fromEntries(products.map(p => [p.id, p]));
  restById = Object.fromEntries(restaurants.map(r => [r.id, r]));
}

function foodCard(p) {
  return `<article class="card food" data-id="${p.id}">
   <div class="img" data-open="${p.id}">
    <img loading="lazy" src="${foodImg(p.e, p.c, p.id)}" alt="${p.name}">
    ${p.disc ? `<span class="badge">-${p.disc}%</span>` : ""}
    <button class="fav ${favs.includes(p.id) ? "on" : ""}" data-fav="${p.id}" aria-label="Favorite">${ICON.heart}</button>
   </div>
   <div class="body"><h3 data-open="${p.id}">${p.name}</h3>
    <p class="rest">${p.rest}</p>
    <p class="meta">${stars(p.rating)} · ${p.cat}</p>
    <div class="row"><span class="price">${money(p.price)}${p.old ? `<s>${money(p.old)}</s>` : ""}</span>
    <button class="add" data-add="${p.id}">Add</button></div></div></article>`;
}

function restCard(r) {
  const n = products.filter(p => p.rid === r.id).length;
  return `<a class="card rcard" href="${link("restaurants.html?id=" + r.id)}">
   <div class="img"><img loading="lazy" src="${foodImg(r.emoji, r.color, r.id * 7)}" alt="${r.name}"></div>
   <div class="body"><h3>${r.name}</h3><p class="rest">${r.cuisine}</p>
   <p class="meta">${stars(r.rating)} · ${r.time}-${r.time + 10} min · Min. ${money(r.min)}</p>
   <p class="rest">${n} dishes</p></div></a>`;
}

function openProduct(id) {
  const p = byId[id]; if (!p) return;
  recent = [id, ...recent.filter(x => x !== id)].slice(0, 8); store.set("foodora_recent", recent);
  const m = $("#modal");
  m.innerHTML = `<div class="mbox" role="dialog" aria-modal="true"><img src="${foodImg(p.e, p.c, p.id)}" alt="${p.name}">
   <div class="mb"><button class="x" data-close aria-label="Close">✕</button>
   <h2>${p.name}</h2><p class="rest"><a href="${link("restaurants.html?id=" + p.rid)}"><u>${p.rest}</u></a> · ${p.cat}</p>
   <p class="meta">${stars(p.rating)} · ${p.orders} orders</p><p>${p.desc}</p>
   <p class="price" style="margin:16px 0;font-size:1.3rem">${money(p.price)} ${p.old ? `<s>${money(p.old)}</s>` : ""}</p>
   <button class="btn full" data-add="${p.id}" data-closeafter>Add to cart</button></div></div>`;
  m.hidden = false;
}

// Favorites, product pop-up and closing the pop-up.
document.addEventListener("click", e => {
  const t = e.target.closest("[data-fav],[data-open],[data-close],#modal");
  if (!t) return;
  if (t.dataset.fav) {
    const id = +t.dataset.fav;
    favs = favs.includes(id) ? favs.filter(x => x !== id) : [...favs, id];
    store.set("foodora_favs", favs); updateBadges();
    t.classList.toggle("on", favs.includes(id));
    toast(favs.includes(id) ? "Saved to favorites" : "Removed from favorites");
    if (window.refreshFavs) window.refreshFavs();
  } else if (t.dataset.open) openProduct(+t.dataset.open);
  else if (t.hasAttribute("data-close") || (t.id === "modal" && e.target === t)) $("#modal").hidden = true;
});
document.addEventListener("keydown", e => { if (e.key === "Escape") $("#modal").hidden = true; });
