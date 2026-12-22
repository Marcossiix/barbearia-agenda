// Guarda o app no aparelho para abrir na hora (mesmo com internet ruim) + notificações
const V = 44, C = 'agenda-v' + V, FIXO = 'agenda-fixo';
const q = f => f + '?v=' + V;
const SHELL = ['./', 'painel.html', ...['css/base.css', 'css/tema.css', 'css/layout.css', 'css/painel.css', 'js/gsap.min.js', 'js/abertura.js', 'js/comum.js', 'js/arte.js'].map(q), 'icons/logo-ouro.webp', 'icons/inicio3.webp', 'icons/emblema-96.png', 'icons/icon-192.png'];
self.addEventListener('install', e => {
  // só troca quando o servidor já entrega as páginas desta versão
  e.waitUntil((async () => {
    const c = await caches.open(C), pega = async (u, busca) => { const r = await fetch(new Request(busca, { cache: 'reload' })); if (!r.ok) throw new Error(u); return r; };
    // páginas primeiro: se o servidor ainda entrega as antigas, para aqui e tenta depois
    for (const u of SHELL.slice(0, 2)) { const r = await pega(u, u + '?n=' + Date.now()); if (!(await r.clone().text()).includes('?v=' + V)) throw new Error('página antiga'); await c.put(new URL(u, location.href).href, r); }
    await Promise.all(SHELL.slice(2).map(async u => c.put(new URL(u, location.href).href, await pega(u, u))));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', e => { e.waitUntil((async () => { for (const k of await caches.keys()) if (k !== C && k !== FIXO) await caches.delete(k); await self.clients.claim(); })()); });
// primeiro o que está guardado; o que falta vem da internet e fica guardado
async function guardado(req, nome, chave) {
  const c = await caches.open(nome), k = chave || req, m = await c.match(k); if (m) return m;
  const r = await fetch(req); if (r.ok) c.put(k, r.clone()).catch(() => {}); return r;
}
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  // letras do Google e fotos dos cortes enviadas pelo barbeiro (cada foto nova tem outro endereço)
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname) || u.pathname.endsWith('/functions/v1/barb-foto')) {
    e.respondWith(guardado(new Request(r.url, { mode: 'cors', credentials: 'omit' }), FIXO, r.url).catch(() => fetch(r))); return;
  }
  if (u.origin !== location.origin || u.pathname.endsWith('/versao.json') || u.pathname.endsWith('/sw.js')) return;
  if (u.searchParams.has('direto')) return; // pedido para ignorar o que está guardado
  if (r.mode === 'navigate') {
    const pg = u.pathname.endsWith('/index.html') ? u.pathname.slice(0, -10) : u.pathname, k = u.origin + pg;
    // abre a página guardada na hora; a versão nova entra pela atualização automática
    e.respondWith((async () => { const c = await caches.open(C), m = await c.match(k); return m || fetch(r).catch(() => c.match(new URL('./', location.href).href)); })()); return;
  }
  // arquivo de outra versão (?v= diferente) vai direto na internet
  if (u.searchParams.has('v') && u.searchParams.get('v') !== String(V)) return;
  e.respondWith(guardado(r, C));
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
