// DhuroGjak service worker — punon edhe pa internet.
//
// Strategjia "network-first":
//  - Me internet: çdo faqe vjen nga serveri dhe kopja e saj ruhet në pajisje.
//  - Pa internet: shfaqet KOPJA E FUNDIT e asaj faqeje (me shënimin kur u ruajt);
//    nëse faqja s'është hapur kurrë, shfaqet faqja kryesore e ruajtur ose /offline.html.
//  - CSS/JS/ikonat ruhen që kopja të shfaqet njësoj si online.
// Kopjet personale fshihen kur përdoruesi del nga llogaria (shih Hyrja.tsx).
const PUBLIKE = "dhurogjak-public-v3";
const FAQET = "dhurogjak-faqet-v1";
const API = "/api/kerkesat";
const SHELL = ["/offline.html", "/icons/icon-192.png", "/icons/icon-512.png"];
const MAKS_FAQE = 40;

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(PUBLIKE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys
        .filter((k) => k.startsWith("dhurogjak-") && k !== PUBLIKE && k !== FAQET)
        .map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

/** Kopje me kohën e ruajtjes në header (x-ruajtur-ne). */
async function ruaj(cacheName, key, response) {
  try {
    const headers = new Headers(response.headers);
    headers.set("x-ruajtur-ne", new Date().toISOString());
    const kopja = new Response(await response.blob(), { status: response.status, statusText: response.statusText, headers });
    const cache = await caches.open(cacheName);
    await cache.put(key, kopja);
    if (cacheName === FAQET) {
      const keys = await cache.keys();
      for (const k of keys.slice(0, Math.max(0, keys.length - MAKS_FAQE))) await cache.delete(k);
    }
  } catch { /* hapësira e plotë: vazhdo pa kopje */ }
}

/** Faqja HTML nga cache, me një <meta> që i tregon aplikacionit se është kopje offline. */
async function kopjaEFaqes(url) {
  const cache = await caches.open(FAQET);
  const kopja = (await cache.match(url, { ignoreSearch: false })) || (await cache.match(new URL("/", url).href));
  if (!kopja) return null;
  const ruajtur = kopja.headers.get("x-ruajtur-ne") || "";
  const html = (await kopja.text()).replace("<head>", `<head><meta name="dhurogjak-kopje" content="${ruajtur}">`);
  const headers = new Headers(kopja.headers);
  headers.delete("content-length");
  return new Response(html, { status: 200, headers });
}

async function faqja(event) {
  const request = event.request;
  try {
    const response = await fetch(request);
    const html = response.headers.get("content-type")?.includes("text/html");
    if (response.ok && response.type === "basic" && html) event.waitUntil(ruaj(FAQET, request.url, response.clone()));
    return response;
  } catch {
    const kopja = await kopjaEFaqes(request.url);
    if (kopja) return kopja;
    return (await caches.match("/offline.html")) || new Response("Hape DhuroGjak një herë me internet.", { status: 503 });
  }
}

/** CSS, JS, ikonat: nga rrjeti kur ka internet (gjithmonë versioni i ri), nga kopja kur s'ka. */
async function statik(event) {
  const request = event.request;
  try {
    const response = await fetch(request);
    if (response.ok && response.type === "basic") event.waitUntil(ruaj(FAQET, request.url, response.clone()));
    return response;
  } catch {
    const kopja = await caches.match(request.url);
    return kopja || new Response("", { status: 504 });
  }
}

async function listaPublike(request) {
  try {
    const response = await fetch(request);
    if (!response.ok || !response.headers.get("content-type")?.includes("application/json")) throw new Error("jo-json");
    const headers = new Headers(response.headers);
    headers.set("x-dhurogjak-source", "network");
    headers.set("x-dhurogjak-saved-at", new Date().toISOString());
    const fresh = new Response(await response.text(), { status: 200, headers });
    try { await (await caches.open(PUBLIKE)).put(API, fresh.clone()); } catch { /* pa hapësirë */ }
    return fresh;
  } catch {
    const saved = await caches.match(API);
    if (!saved) return new Response(JSON.stringify({ error: "no_snapshot" }), { status: 503, headers: { "content-type": "application/json" } });
    const headers = new Headers(saved.headers);
    headers.set("x-dhurogjak-source", "cache");
    return new Response(await saved.text(), { status: 200, headers });
  }
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (url.pathname === API && !url.search) return event.respondWith(listaPublike(request));
  // API-të e tjera, hyrja dhe zhvillimi (HMR) shkojnë gjithmonë drejt te serveri.
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/_next/webpack-hmr") || url.pathname.includes("__nextjs")) return;
  if (request.mode === "navigate") return event.respondWith(faqja(event));
  // Navigimi i brendshëm i Next (RSC): pa internet dështon dhe Next e hap faqen plotësisht → kopja HTML.
  if (request.headers.get("RSC") || url.searchParams.has("_rsc")) return;
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/") ||
      /\.(png|ico|svg|webmanifest|css|js|woff2?)$/.test(url.pathname) || url.pathname === "/manifest.webmanifest") {
    return event.respondWith(statik(event));
  }
});

// Fshi kopjet personale kur aplikacioni e kërkon (p.sh. pas daljes nga llogaria).
self.addEventListener("message", (event) => {
  if (event.data === "fshi-faqet") event.waitUntil(caches.delete(FAQET));
});

// Njoftimet push (opsionale). Shfaqen vetëm nëse përdoruesi i ka lejuar.
self.addEventListener("push", (event) => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch { data = { body: event.data && event.data.text() }; }
  const title = data.title || "DhuroGjak";
  event.waitUntil(self.registration.showNotification(title, {
    body: data.body || "Ka një kërkesë të re për gjak afër teje.",
    icon: "/icons/icon-192.png",
    badge: "/icons/icon-192.png",
    tag: data.tag || "dhurogjak",
    data: { url: data.url || "/njoftimet" },
  }));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || "/", self.location.origin).href;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const c of list) if (c.url === target && "focus" in c) return c.focus();
      return self.clients.openWindow(target);
    }),
  );
});
