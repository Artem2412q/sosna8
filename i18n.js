export async function loadSiteData(lang) {
  const safeLang = ["ru","en","mn","zh"].includes(lang) ? lang : "ru";
  const res = await fetch(`/data/${safeLang}/site.json`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load language pack");
  return res.json();
}

export function detectLangFromPath() {
  const parts = window.location.pathname.split("/").filter(Boolean);
  const maybe = parts[0] || "ru";
  return ["ru","en","mn","zh"].includes(maybe) ? maybe : "ru";
}

export function switchLang(lang) {
  const parts = window.location.pathname.split("/").filter(Boolean);
  const page = parts[1] || "index.html";
  window.location.href = `/${lang}/${page}`;
}
