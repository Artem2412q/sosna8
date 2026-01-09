export function buildHeaderFooter({ lang, t, currentPath }) {
  const langLabels = { ru: "RU", en: "EN", mn: "MN", zh: "中文" };
  const nav = t.nav;

  const items = [
    { href: `/${lang}/index.html`, key: "home" },
    { href: `/${lang}/cabins.html`, key: "cabins" },
    { href: `/${lang}/prices.html`, key: "prices" },
    { href: `/${lang}/services.html`, key: "services" },
    { href: `/${lang}/gallery.html`, key: "gallery" },
    { href: `/${lang}/contacts.html`, key: "contacts" },
  ];

  const isActive = (href) => {
    const clean = (p) => p.replace(/\/+$/, "");
    return clean(href) === clean(currentPath);
  };

  const header = document.createElement("header");
  header.className = "nav";
  header.innerHTML = `
    <div class="container nav-inner">
      <a class="brand" href="/${lang}/index.html" aria-label="${t.brand.name}">
        <div class="logo" aria-hidden="true"></div>
        <div class="brand-name">
          <b>${t.brand.name}</b>
          <span>${t.brand.tagline}</span>
        </div>
      </a>

      <nav class="menu" aria-label="Primary">
        ${items
          .map(
            (it) => `
              <a href="${it.href}" class="${isActive(it.href) ? "active" : ""}">${nav[it.key]}</a>
            `
          )
          .join("")}
      </nav>

      <div class="btn-row" style="align-items:center; justify-content:flex-end;">
        <a class="btn primary" href="/${lang}/booking.html">${nav.book}</a>

        <button class="btn icon hamburger" id="hamburger" aria-label="Menu">☰</button>

        <div class="lang" aria-label="Language switcher">
          ${Object.keys(langLabels)
            .map((code) => {
              const active = code === lang ? "active" : "";
              return `<button class="${active}" data-lang="${code}" type="button">${langLabels[code]}</button>`;
            })
            .join("")}
        </div>
      </div>
    </div>

    <div class="container" id="mobileMenu" style="display:none; padding-bottom:12px;">
      <div class="card pad soft" style="border-color: rgba(255,255,255,.10);">
        <div class="grid" style="gap:8px;">
          ${items
            .map(
              (it) => `
                <a class="btn ghost ${isActive(it.href) ? "primary" : ""}" href="${it.href}">
                  ${nav[it.key]}
                </a>
              `
            )
            .join("")}
          <a class="btn primary" href="/${lang}/booking.html">${nav.book}</a>
        </div>
      </div>
    </div>
  `;

  const footer = document.createElement("footer");
  footer.className = "footer";
  footer.innerHTML = `
    <div class="container footer-grid">
      <div class="card pad soft">
        <div style="display:flex; gap:12px; align-items:center;">
          <div class="logo" aria-hidden="true"></div>
          <div>
            <b>${t.brand.name}</b><br/>
            <small>${t.brand.tagline}</small>
          </div>
        </div>
        <div style="height:12px"></div>
        <div class="p">${t.location?.text || ""}</div>
        <div style="height:12px"></div>
        <div class="p"><small>${t.brand.address}</small></div>
      </div>

      <div class="card pad soft">
        <b>${t.contacts?.title || "Contacts"}</b>
        <div style="height:10px"></div>

        <div class="grid" style="gap:10px;">
          <a class="btn" href="tel:${t.brand.phone_raw}">📞 ${t.brand.phone}</a>
          <a class="btn" href="https://t.me/${t.brand.telegram.replace("@","")}" target="_blank" rel="noopener">💬 Telegram ${t.brand.telegram}</a>
          <a class="btn" href="/${lang}/booking.html">🗓️ ${t.nav.book}</a>
        </div>

        <div style="height:12px"></div>
        <small>© ${new Date().getFullYear()} ${t.brand.name}. All rights reserved.</small>
      </div>
    </div>
  `;

  return { header, footer };
}
