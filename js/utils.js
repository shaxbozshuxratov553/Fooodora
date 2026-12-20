// utils.js: small helpers shared by every page.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
// ROOT is "" on index.html and "../" on pages inside /pages (set in <body data-root>).
const ROOT = document.body.dataset.root || "";
const params = new URLSearchParams(location.search);

// Build a link that works from both index.html and the /pages folder.
function link(file) {
  return ROOT + file;
}
const money = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " UZS";
const stars = r => `<span class="star">★</span> ${r.toFixed(1)}`;

const store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};

function toast(msg) {
  const t = document.createElement("div");
  t.className = "toast"; t.textContent = msg;
  $("#toasts").appendChild(t);
  setTimeout(() => t.remove(), 2200);
}
const loader = el => el.innerHTML = '<div class="loader"><i></i></div>';
// Show the loading animation briefly, then fill the container.
function load(el, fn) { loader(el); setTimeout(fn, 350); }

const ICON = {
  cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2l2.4 11h10.2L20 7H6"/><circle cx="9" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/></svg>',
  heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>'
};

// Food illustration: an emoji on a colored tile, returned as an inline SVG image.
function foodImg(emoji, color, id) {
  const shade = (id * 37) % 40;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='${color}'/><stop offset='1' stop-color='${color}' stop-opacity='.55'/></linearGradient></defs><rect width='400' height='300' fill='url(#g)'/><circle cx='${80 + shade * 6}' cy='60' r='90' fill='#fff' opacity='.13'/><circle cx='200' cy='160' r='105' fill='#fff' opacity='.9'/><text x='200' y='195' font-size='120' text-anchor='middle'>${emoji}</text></svg>`;
  return "data:image/svg+xml," + encodeURIComponent(svg);
}
