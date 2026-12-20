// cart.js: cart, favorites and recently viewed state, plus the cart page and checkout.
const DELIVERY_FEE = 12000, FREE_OVER = 200000;
let cart = store.get("foodora_cart", {});     // { productId: quantity }
let favs = store.get("foodora_favs", []);     // [productId]
let recent = store.get("foodora_recent", []); // [productId]

const saveCart = () => { store.set("foodora_cart", cart); updateBadges(); };

function totals() {
  const sub = Object.entries(cart).reduce((s, [id, q]) => s + byId[id].price * q, 0);
  const fee = sub === 0 || sub >= FREE_OVER ? 0 : DELIVERY_FEE;
  return { sub, fee, total: sub + fee };
}

// Add / quantity / remove buttons work on every page through one click listener.
document.addEventListener("click", e => {
  const t = e.target.closest("[data-add],[data-qty],[data-rm]");
  if (!t) return;
  if (t.dataset.add) {
    const id = t.dataset.add; cart[id] = (cart[id] || 0) + 1; saveCart();
    toast(byId[id].name + " added to cart");
    if (t.hasAttribute("data-closeafter")) $("#modal").hidden = true;
  } else if (t.dataset.qty) {
    const [id, d] = t.dataset.qty.split(":"); cart[id] = (cart[id] || 0) + +d;
    if (cart[id] <= 0) delete cart[id];
    saveCart();
  } else if (t.dataset.rm) { delete cart[t.dataset.rm]; saveCart(); toast("Item removed"); }
  if (document.body.dataset.page === "cart") renderCart();
});

function renderCart() {
  const root = $("#cartRoot"), ids = Object.keys(cart);
  const history = store.get("foodora_orders", []);
  const hist = history.length ? `<div class="orders"><h2>Your orders</h2>${history.map(o => `<div class="card pad"><div class="row"><b>${o.id}</b><span class="muted">${new Date(o.date).toLocaleString()}</span></div>
    <p class="muted">${o.items.map(i => i.qty + "× " + i.name).join(", ")}</p><p><b>${money(o.total)}</b> · ${o.pay}</p></div>`).join("")}</div>` : "";
  if (!ids.length) {
    root.innerHTML = `<div class="empty"><div class="big">🛒</div><h1 class="h2">Your cart is empty</h1><p class="lead">Add a few dishes and they will show up here.</p><a class="btn" href="${link("foods.html")}">Explore foods</a></div>${hist}`;
    return;
  }
  const t = totals();
  root.innerHTML = `<h1 class="h2" style="margin-bottom:20px">Shopping cart</h1><div class="cart-grid"><div>
   ${ids.map(id => { const p = byId[id]; return `<div class="item"><img src="${foodImg(p.e, p.c, p.id)}" alt="${p.name}">
    <div><b>${p.name}</b><p class="rest">${p.rest}</p><p class="price">${money(p.price)}</p><button class="rm" data-rm="${id}">Remove</button></div>
    <div class="qty"><button data-qty="${id}:-1" aria-label="Decrease">−</button><b>${cart[id]}</b><button data-qty="${id}:1" aria-label="Increase">+</button></div></div>`; }).join("")}
   </div><aside class="card pad"><div class="demo"><b>Demo checkout.</b> No real payment is taken and no food will be delivered.</div>
   <div class="sum"><div><span>Subtotal</span><span>${money(t.sub)}</span></div><div><span>Delivery fee</span><span>${t.fee ? money(t.fee) : "Free"}</span></div>
   <div class="tot"><span>Total</span><span>${money(t.total)}</span></div></div>
   ${t.fee ? `<p class="muted" style="font-size:.88rem">Free delivery over ${money(FREE_OVER)}.</p>` : ""}
   <form id="checkout" class="form" style="margin-top:14px">
    <label>Full name<input class="field" name="name" required></label>
    <label>Phone number<input class="field" name="phone" type="tel" placeholder="+998 90 123 45 67" pattern="[0-9+ \\-]{9,18}" required></label>
    <label>Delivery address<input class="field" name="address" required></label>
    <div class="pay"><label><input type="radio" name="pay" value="Cash" checked> Cash</label><label><input type="radio" name="pay" value="Card"> Card</label></div>
    <button class="btn full">Place order</button></form></aside></div>${hist}`;
  $("#checkout").onsubmit = placeOrder;
}

function placeOrder(e) {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(e.target)), t = totals();
  const order = { id: "FD-" + Math.floor(100000 + Math.random() * 900000), date: new Date().toISOString(), name: d.name, phone: d.phone, address: d.address, pay: d.pay,
    items: Object.entries(cart).map(([id, q]) => ({ id: +id, name: byId[id].name, qty: q, price: byId[id].price })), sub: t.sub, fee: t.fee, total: t.total };
  store.set("foodora_orders", [order, ...store.get("foodora_orders", [])]);
  cart = {}; saveCart();
  $("#cartRoot").innerHTML = `<div class="done"><div class="tick">✓</div><h1 class="h2">Thank you, ${order.name.split(" ")[0]}!</h1>
   <p class="lead">Your demo order <b>${order.id}</b> was placed. Estimated delivery: 30-40 minutes.</p>
   <div class="card pad" style="text-align:left;margin:18px 0">${order.items.map(i => `<div class="row"><span>${i.qty}× ${i.name}</span><span>${money(i.price * i.qty)}</span></div>`).join("")}
   <div class="row" style="border-top:1px solid var(--line);margin-top:10px;padding-top:10px"><span>Delivery</span><span>${order.fee ? money(order.fee) : "Free"}</span></div>
   <div class="row"><b>Total (${order.pay})</b><b>${money(order.total)}</b></div><p class="muted" style="margin-top:8px">Deliver to: ${order.address}</p></div>
   <p class="note">This is a demo. Nothing was charged and no food is on its way.</p>
   <a class="btn" href="${link("foods.html")}">Order something else</a> <a class="btn ghost" href="${link("index.html")}">Back home</a></div>`;
  window.scrollTo({ top: 0, behavior: "smooth" });
}
