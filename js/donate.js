// donate.js: donation page. It never marks a payment as successful on its own.
// Success is shown only when your backend (DONATE_CONFIG.verifyUrl) reports status "paid".
const AMOUNTS = [5000, 10000, 25000];
const D = { amount: 10000, custom: false, method: null, busy: false };

function renderAmounts() {
  $("#amounts").innerHTML = AMOUNTS.map(a => `<button type="button" class="amt ${!D.custom && D.amount === a ? "on" : ""}" data-amt="${a}">${money(a)}</button>`).join("") +
    `<button type="button" class="amt ${D.custom ? "on" : ""}" data-amt="custom">Custom amount</button>`;
  $("#customBox").hidden = !D.custom;
}
function renderSummary() {
  const ok = validAmount();
  $("#sumAmount").textContent = ok ? money(D.amount) : "—";
  $("#sumMethod").textContent = D.method ? (D.method === "click" ? "Click" : "Payme") : "Choose below";
  const btn = $("#payBtn");
  btn.textContent = D.method ? `Donate with ${D.method === "click" ? "Click" : "Payme"}` : "Choose a payment method";
  btn.disabled = !(ok && D.method) || D.busy;
}
function validAmount() { return Number.isFinite(D.amount) && D.amount >= DONATE_CONFIG.min && D.amount <= DONATE_CONFIG.max; }
function showNote(html, kind) { const n = $("#payNote"); n.className = "pnote " + (kind || ""); n.innerHTML = html; n.hidden = !html; }

function initDonate() {
  renderAmounts(); renderSummary();
  $("#amounts").onclick = e => {
    const b = e.target.closest("[data-amt]"); if (!b) return;
    if (b.dataset.amt === "custom") { D.custom = true; D.amount = NaN; $("#customIn").focus(); }
    else { D.custom = false; D.amount = +b.dataset.amt; $("#customIn").value = ""; }
    showNote(""); renderAmounts(); renderSummary();
  };
  $("#customIn").oninput = e => {
    const digits = e.target.value.replace(/\D/g, "");
    e.target.value = digits.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
    D.amount = digits ? +digits : NaN;
    const bad = digits && !validAmount();
    $("#customErr").textContent = bad ? `Enter an amount from ${money(DONATE_CONFIG.min)} to ${money(DONATE_CONFIG.max)}.` : "";
    renderSummary();
  };
  $("#methods").onclick = e => {
    const b = e.target.closest("[data-method]"); if (!b) return;
    D.method = b.dataset.method;
    $$(".method").forEach(m => m.classList.toggle("on", m === b));
    showNote(""); renderSummary();
  };
  $("#donateForm").onsubmit = startPayment;
  checkReturn();
}

// ----- Start a payment: always hands off to the official Click or Payme page -----
async function createOrder() {
    const response = await fetch(DONATE_CONFIG.createOrderUrl, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            amount: D.amount,
            method: D.method
        })
    });

    if (!response.ok) {
        throw new Error("Order yaratilmadi");
    }

    const data = await response.json();
    return data.orderId;
}
async function startPayment(e) {
    e.preventDefault();
  D.busy = true; renderSummary();
  try {
    const orderId = await createOrder();
    store.set("foodora_donation_pending", { orderId, amount: D.amount, method: D.method, date: new Date().toISOString() });
    location.href = D.method === "click" ? clickUrl(orderId) : paymeUrl(orderId);
  } catch (err) {
    console.error(err);
    showNote("We could not start the payment. Please try again in a moment.", "warn");
    D.busy = false; renderSummary();
  }
}
// Best practice: your server creates the order. The local id is only a fallback for testing.
async function createOrder() {
  if (DONATE_CONFIG.createOrderUrl) {
    const r = await fetch(DONATE_CONFIG.createOrderUrl, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ amount: D.amount, method: D.method }) });
    if (!r.ok) throw new Error("createOrder " + r.status);
    return (await r.json()).orderId;
  }
  return "DON-" + Date.now().toString(36).toUpperCase() + Math.floor(Math.random() * 1e4);
}
function returnUrl(orderId) {
  const base = DONATE_CONFIG.returnUrl || (location.origin + location.pathname);
  return base + (base.includes("?") ? "&" : "?") + "order=" + encodeURIComponent(orderId);
}
// Click: https://my.click.uz/services/pay (check parameters against Click's current merchant docs)
function clickUrl(orderId) {
  const c = DONATE_CONFIG.click;
  const q = new URLSearchParams({ service_id: c.serviceId, merchant_id: c.merchantId, amount: D.amount.toFixed(2), transaction_param: orderId, return_url: returnUrl(orderId) });
  return "https://my.click.uz/services/pay?" + q.toString();
}
// Payme checkout: base64 of "m=MERCHANT;ac.FIELD=ORDER;a=AMOUNT_IN_TIYIN;c=RETURN_URL"
function paymeUrl(orderId) {
  const p = DONATE_CONFIG.payme;
  const raw = `m=${p.merchantId};ac.${p.accountField}=${orderId};a=${D.amount * 100};c=${returnUrl(orderId)}`;
  return (p.test ? "https://test.paycom.uz/" : "https://checkout.paycom.uz/") + btoa(raw);
}

// ----- Coming back from Click or Payme -----
async function checkReturn() {
  const order = params.get("order"); if (!order) return;
  const pending = store.get("foodora_donation_pending", null);
  showResult("wait", "Checking your payment…", "This usually takes a few seconds.");
  if (!DONATE_CONFIG.verifyUrl) {
    // Without a server we cannot confirm anything, so we do not claim success.
    return showResult("wait", "Thank you for supporting Foodora", "We are waiting for confirmation from the payment provider. If you completed the payment, there is nothing more to do.");
  }
  try {
    const r = await fetch(DONATE_CONFIG.verifyUrl + (DONATE_CONFIG.verifyUrl.includes("?") ? "&" : "?") + "order=" + encodeURIComponent(order));
    const d = await r.json();
    if (d.status === "paid") {
      const amount = d.amount || (pending && pending.amount) || 0;
      store.set("foodora_donations", [{ orderId: order, amount, date: new Date().toISOString() }, ...store.get("foodora_donations", [])]);
      localStorage.removeItem("foodora_donation_pending");
      showResult("paid", "Thank you, you are wonderful!", `Your donation of ${money(amount)} was received. It helps us keep building Foodora.`);
    } else if (d.status === "failed") showResult("fail", "The payment was not completed", "Nothing was charged. You can try again whenever you like.");
    else showResult("wait", "Payment is still being processed", "Refresh this page in a minute to see the result.");
  } catch (err) { showResult("wait", "We could not check the payment yet", "Please refresh this page in a minute."); }
}
function showResult(kind, title, text) {
  $("#donateMain").hidden = true;
  const r = $("#result"); r.hidden = false;
  const icon = { paid: "✓", fail: "!", wait: "…" }[kind];
  r.innerHTML = `<div class="done ${kind}">${kind === "paid" ? '<div class="hearts" aria-hidden="true"><i>❤️</i><i>🧡</i><i>❤️</i><i>🧡</i><i>❤️</i></div>' : ""}
   <div class="tick ${kind}">${icon}</div><h1 class="h2">${title}</h1><p class="lead">${text}</p>
   <a class="btn" href="${link("foods.html")}">Back to foods</a> <a class="btn ghost" href="${link("donate.html")}">Donate page</a></div>`;
  window.scrollTo({ top: 0, behavior: "smooth" });
}
initDonate();
