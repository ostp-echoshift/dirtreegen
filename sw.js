/* ═══════════════════════════════════════════════════════
   OSTP DevTool — Service Worker (v3.5.9.1: offline completo)
   sw.js
   @echoShift · QUANTUM.qnu

   Estrategia:
   - Precache versionado de TODO el app shell en install
   - Navegación: network-first con fallback a index.html cacheado
   - Estáticos: cache-first (la versión del cache invalida al actualizar)
═══════════════════════════════════════════════════════ */

const VERSION = '1.3.0';
const CACHE = 'ostp-devtool-v' + VERSION;

const PRECACHE = [
  'assets/icons/icon-192.png',
  'assets/icons/icon-512.png',
  'assets/icons/maskable-512.png',
  'assets/svg/icon-export.svg',
  'assets/svg/icon-file.svg',
  'assets/svg/icon-folder.svg',
  'assets/svg/icon-search.svg',
  'assets/svg/icon-terminal.svg',
  'assets/svg/icon-validate.svg',
  'assets/svg/logo-echoshift.svg',
  'assets/svg/logo-ostp.svg',
  'assets/svg/ostp-seal.svg',
  'config/app.config.json',
  'config/classify.json',
  'config/shortcuts.json',
  'config/versions.json',
  'favicon.ico',
  'index.html',
  'manifest.webmanifest',
  'src/core/app.js',
  'src/core/events.js',
  'src/core/router.js',
  'src/core/state.js',
  'src/modules/cmd/cmd.js',
  'src/modules/exporter/exporter.js',
  'src/modules/exporter/templates.js',
  'src/modules/reader/reader.js',
  'src/modules/search/search.js',
  'src/modules/taking/taking.js',
  'src/modules/tree/tree.js',
  'src/modules/validator/rules.json',
  'src/modules/validator/validator.js',
  'src/ui/buttons/buttons.js',
  'src/ui/modals/modals.js',
  'src/ui/panels/panels.js',
  'src/ui/sidebar/sidebar.js',
  'src/ui/statusbar/statusbar.js',
  'src/ui/terminal/terminal.js',
  'src/ui/toolbar/toolbar.js',
  'src/ui/topbar/topbar.js',
  'styles/base/reset.css',
  'styles/base/typography.css',
  'styles/base/variables.css',
  'styles/components/buttons.css',
  'styles/components/chips.css',
  'styles/components/export.css',
  'styles/components/fileblock.css',
  'styles/components/modals.css',
  'styles/components/panels.css',
  'styles/components/search.css',
  'styles/components/sidebar.css',
  'styles/components/stats.css',
  'styles/components/statusbar.css',
  'styles/components/terminal.css',
  'styles/components/toolbar.css',
  'styles/components/topbar.css',
  'styles/components/tree.css',
  'styles/components/validator.css',
  'styles/layout/app.css',
  'styles/layout/grid.css',
  'styles/layout/responsive.css',
  'styles/main.css',
  'styles/themes/dark.css',
  'styles/themes/quantum.css'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k.startsWith('ostp-devtool-') && k !== CACHE)
            .map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Navegación: red primero para recibir actualizaciones; offline → shell
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put('index.html', copy));
          return res;
        })
        .catch(() => caches.match('index.html'))
    );
    return;
  }

  // Estáticos: cache-first con relleno en runtime
  event.respondWith(
    caches.match(req).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy));
        }
        return res;
      });
    })
  );
});
