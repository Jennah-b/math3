// 앱 화면을 고쳐 올렸다면 아래 VERSION 숫자를 올려 주세요.
const VERSION = 'math3-v7';
const SHELL = ['./', 'index.html', 'manifest.json', 'icon.svg', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  // 같은 github.io 주소의 다른 앱(여행 수첩 등) 캐시는 건드리지 않아요.
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('math3-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const scope = new URL(self.registration.scope);
  if (url.origin === location.origin) {
    if (!url.pathname.startsWith(scope.pathname)) return;
    // 내 파일: 인터넷이 되면 최신, 안 되면 저장본
    // GitHub Pages가 10분 동안 예전 파일을 주지 않도록 항상 새로 확인해요.
    e.respondWith(fetch(url.href, { cache: 'no-cache' }).then(r => {
      if (r.ok) { const cp = r.clone(); caches.open(VERSION).then(c => c.put(req, cp)); }
      return r;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
    return;
  }
  // 글꼴과 Firebase 라이브러리: 저장본 먼저
  if (/^(fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(url.hostname) || url.href.startsWith('https://www.gstatic.com/firebasejs/')) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
      if (r.ok || r.type === 'opaque') { const cp = r.clone(); caches.open(VERSION).then(c => c.put(req, cp)); }
      return r;
    })));
  }
});
