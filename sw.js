// Cache simples da casca do app + notificações de novo agendamento
const C = 'agenda-v36';
const SHELL = ['painel.html', 'css/base.css?v=36', 'css/tema.css?v=36', 'css/layout.css?v=36', 'css/painel.css?v=36', 'icons/logo-ouro.webp', 'js/gsap.min.js?v=36', 'js/abertura.js?v=36', 'js/comum.js?v=36', 'icons/icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request)));
});

const waUrl = (phone, msg) => { let d = String(phone || '').replace(/\D/g, ''); if (d.length <= 11) d = '55' + d; return `https://wa.me/${d}?text=${encodeURIComponent(msg)}`; };

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data.json(); } catch (er) { d = { title: 'Novo horário', body: e.data ? e.data.text() : '' }; }
  const opts = {
    body: d.body, icon: 'icons/icon-192.png', badge: 'icons/selo.png',
    tag: d.id || 'teste', renotify: true, requireInteraction: !d.test && !d.cliente, vibrate: [200, 100, 200],
    data: d,
    actions: d.phone ? [{ action: 'whats', title: 'Chamar no WhatsApp' }, { action: 'ver', title: 'Ver na agenda' }] : []
  };
  e.waitUntil((async () => {
    await self.registration.showNotification(d.title || 'Novo horário', opts);
    const list = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    list.forEach(c => c.postMessage({ type: d.cliente ? 'cliente' : d.cancel ? 'cancelado' : 'novo', data: d }));
  })());
});

self.addEventListener('notificationclick', e => {
  const d = e.notification.data || {};
  e.notification.close();
  if (d.cliente) {
    e.waitUntil((async () => {
      const l = await clients.matchAll({ type: 'window', includeUncontrolled: true });
      for (const c of l) if (!c.url.includes('painel.html')) return c.focus();
      return clients.openWindow(self.registration.scope + (d.id ? '?cancelar=' + d.id : ''));
    })());
    return;
  }
  if (e.action === 'whats' && d.phone) {
    const first = String(d.name || '').split(' ')[0];
    e.waitUntil(clients.openWindow(waUrl(d.phone, `Olá ${first}! Recebi seu agendamento de ${d.servico}. Te espero!`)));
    return;
  }
  const url = new URL('painel.html' + (d.id ? '#novo=' + d.id : ''), self.registration.scope).href;
  e.waitUntil((async () => {
    const list = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of list) {
      if (c.url.includes('painel.html')) { c.postMessage({ type: 'abrir', id: d.id }); return c.focus(); }
    }
    return clients.openWindow(url);
  })());
});
