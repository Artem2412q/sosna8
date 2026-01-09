import { detectLangFromPath, loadSiteData, switchLang } from "./i18n.js";
import { buildHeaderFooter } from "./components.js";

function q(sel, root=document){ return root.querySelector(sel); }
function qa(sel, root=document){ return Array.from(root.querySelectorAll(sel)); }

function showToast(title, text){
  const toast = q("#toast");
  if(!toast) return;
  q("#toastTitle").textContent = title;
  q("#toastText").textContent = text;
  toast.classList.add("show");
  setTimeout(()=>toast.classList.remove("show"), 5200);
}

function setupReveal(){
  const els = qa(".reveal");
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{
      if(e.isIntersecting) e.target.classList.add("in");
    });
  }, { threshold: 0.1 });
  els.forEach(el=>io.observe(el));
}

function setupPageFade(){
  const overlay = q("#fadeOverlay");
  if(!overlay) return;

  qa('a[href]').forEach(a=>{
    const href = a.getAttribute("href");
    if(!href) return;
    const isSameOrigin = href.startsWith("/") && !href.startsWith("//");
    if(!isSameOrigin) return;
    a.addEventListener("click", (ev)=>{
      if(ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
      ev.preventDefault();
      overlay.classList.add("show");
      setTimeout(()=>{ window.location.href = href; }, 130);
    });
  });

  // initial fade-in
  overlay.classList.add("show");
  requestAnimationFrame(()=> setTimeout(()=> overlay.classList.remove("show"), 140));
}

function buildMapLinks(t){
  const query = encodeURIComponent(t.brand.address);
  const yandex = `https://yandex.com/maps/?text=${query}`;
  const google = `https://www.google.com/maps/search/?api=1&query=${query}`;
  const y = q("#openYandex");
  const g = q("#openGoogle");
  if(y) y.href = yandex;
  if(g) g.href = google;
}

function setupLangButtons(lang){
  qa("[data-lang]").forEach(btn=>{
    btn.addEventListener("click", ()=> switchLang(btn.dataset.lang));
  });
}

function setupMobileMenu(){
  const btn = q("#hamburger");
  const mm = q("#mobileMenu");
  if(!btn || !mm) return;
  btn.addEventListener("click", ()=>{
    const isOpen = mm.style.display !== "none";
    mm.style.display = isOpen ? "none" : "block";
  });
}

function nightsBetween(a, b){
  const A = new Date(a), B = new Date(b);
  const diff = (B - A) / (1000*60*60*24);
  return Math.round(diff);
}

function setupBookingForm(t){
  const form = q("#bookingForm");
  if(!form) return;

  const pricePerNight = 2500;
  const minNights = 1;

  const priceEl = q("#calcPrice");
  const nightsEl = q("#calcNights");

  const updateCalc = ()=>{
    const checkin = q('[name="checkin"]').value;
    const checkout = q('[name="checkout"]').value;
    if(!checkin || !checkout){
      nightsEl.textContent = "—";
      priceEl.textContent = "—";
      return;
    }
    const n = nightsBetween(checkin, checkout);
    if(Number.isNaN(n) || n < minNights){
      nightsEl.textContent = "—";
      priceEl.textContent = "—";
      return;
    }
    nightsEl.textContent = String(n);
    priceEl.textContent = `${(n * pricePerNight).toLocaleString("ru-RU")} ₽`;
  };

  qa('[name="checkin"],[name="checkout"]').forEach(el=> el.addEventListener("change", updateCalc));

  form.addEventListener("submit", async (ev)=>{
    ev.preventDefault();

    const fd = new FormData(form);
    const payload = Object.fromEntries(fd.entries());

    // Basic validation
    const checkin = payload.checkin;
    const checkout = payload.checkout;
    const n = nightsBetween(checkin, checkout);
    if(!checkin || !checkout || !payload.phone || !payload.name){
      showToast(t.booking.error_text, t.booking.error_text);
      return;
    }
    if(n < minNights){
      showToast(t.booking.error_text, `${t.rules.items[1].k}: ${minNights}`);
      return;
    }

    // 1) Netlify Forms (works if hosted on Netlify)
    try{
      await fetch(form.getAttribute("action") || "/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(payload).toString()
      });
    }catch(e){
      // ignore - still try telegram
    }

    // 2) Telegram via Netlify Function (optional)
    try{
      await fetch("/.netlify/functions/telegram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "booking", lang: t.lang, payload })
      });
    }catch(e){ /* ignore */ }

    form.reset();
    updateCalc();
    showToast(t.booking.success_title, t.booking.success_text);
  });

  updateCalc();
}

function setupCallbackForm(t){
  const form = q("#callbackForm");
  if(!form) return;

  form.addEventListener("submit", async (ev)=>{
    ev.preventDefault();
    const fd = new FormData(form);
    const payload = Object.fromEntries(fd.entries());
    if(!payload.phone){
      showToast(t.booking.error_text, t.booking.error_text);
      return;
    }

    try{
      await fetch(form.getAttribute("action") || "/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(payload).toString()
      });
    }catch(e){}

    try{
      await fetch("/.netlify/functions/telegram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "callback", lang: t.lang, payload })
      });
    }catch(e){}

    form.reset();
    showToast(t.booking.success_title, t.booking.success_text);
  });
}

async function init(){
  const lang = detectLangFromPath();
  const t = await loadSiteData(lang);

  // Set meta
  document.title = t.meta.title;
  const desc = q('meta[name="description"]');
  if(desc) desc.setAttribute("content", t.meta.description);

  // Header/footer
  const { header, footer } = buildHeaderFooter({ lang, t, currentPath: window.location.pathname });
  const headerSlot = q("#header");
  const footerSlot = q("#footer");
  headerSlot && headerSlot.replaceWith(header);
  footerSlot && footerSlot.replaceWith(footer);

  // Fill common UI bits
  const phoneEls = qa('[data-bind="phone"]');
  phoneEls.forEach(el=> el.textContent = t.brand.phone);
  const addressEls = qa('[data-bind="address"]');
  addressEls.forEach(el=> el.textContent = t.brand.address);
  const nearEls = qa('[data-bind="near"]');
  nearEls.forEach(el=> el.textContent = t.brand.near);

  buildMapLinks(t);
  setupLangButtons(lang);
  setupMobileMenu();
  setupReveal();
  setupPageFade();
  setupBookingForm(t);
  setupCallbackForm(t);

  // Bind text blocks by data-i18n keys (optional)
  qa("[data-i18n]").forEach(el=>{
    const path = el.getAttribute("data-i18n");
    const val = path.split(".").reduce((acc,k)=>acc && acc[k], t);
    if(typeof val === "string") el.textContent = val;
  });

  // Bind lists
  const highlights = q("#highlights");
  if(highlights){
    highlights.innerHTML = t.highlights.map(h=>`
      <div class="card pad reveal">
        <div class="h3">${h.title}</div>
        <div class="p">${h.text}</div>
      </div>
    `).join("");
  }

  const activities = q("#activities");
  if(activities){
    activities.innerHTML = t.activities.items.map(it=>`
      <div class="card pad reveal">
        <div class="h3">${it.title}</div>
        <div class="p">${it.text}</div>
      </div>
    `).join("");
  }

  const rules = q("#rules");
  if(rules){
    rules.innerHTML = t.rules.items.map(it=>`
      <div class="kv">
        <b>${it.k}</b>
        <span>${it.v}</span>
      </div>
    `).join("");
  }

  const shotlist = q("#shotlist");
  if(shotlist){
    shotlist.innerHTML = `<ul class="list">${t.gallery.shotlist.map(x=>`<li>${x}</li>`).join("")}</ul>`;
  }
}

init().catch(err=>{
  console.error(err);
});
