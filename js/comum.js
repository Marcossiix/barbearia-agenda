// Configuração e utilidades compartilhadas (cliente e barbeiro)
const SB_URL = 'https://api-barbearia.nuvyq.com.br';
const SB_KEY = 'publica';

const fotoUrl = id => `${SB_URL}/functions/v1/barb-foto?id=${encodeURIComponent(id)}`;

async function rpc(fn, args) {
  let r;
  try {
    r = await fetch(`${SB_URL}/rest/v1/rpc/${fn}`, {
      method: 'POST',
      headers: { apikey: SB_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(args || {})
    });
  } catch (e) {
    throw new Error('Sem conexão com a internet. Tente de novo.');
  }
  const j = await r.json().catch(() => null);
  if (!r.ok) throw new Error((j && j.message) || 'Não foi possível concluir. Tente de novo.');
  return j;
}

// Horário de Brasília (sem horário de verão desde 2019): UTC-3 fixo
const OFF = 3 * 3600e3;
const sp = t => new Date((t instanceof Date ? t : new Date(t)).getTime() - OFF);
const ymd = d => d.toISOString().slice(0, 10);
const todaySP = () => ymd(sp(new Date()));
const addDays = (s, n) => { const d = new Date(s + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return ymd(d); };
const dow = s => new Date(s + 'T12:00:00Z').getUTCDay();
const toMin = h => { const [a, b] = String(h).split(':'); return (+a) * 60 + (+b); };
const hm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
const isoAt = (s, m) => `${s}T${hm(m)}:00-03:00`;
const minOfDay = t => { const d = sp(t); return d.getUTCHours() * 60 + d.getUTCMinutes(); };
const dateOf = t => ymd(sp(t));
const nowMin = () => minOfDay(new Date());

const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const DIAS3 = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const MES3 = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

function fmtLong(s) {
  const d = new Date(s + 'T12:00:00Z');
  return `${DIAS[d.getUTCDay()]}, ${d.getUTCDate()} de ${MESES[d.getUTCMonth()]}`;
}
function fmtRel(s) {
  const t = todaySP();
  if (s === t) return 'Hoje';
  if (s === addDays(t, 1)) return 'Amanhã';
  if (s === addDays(t, -1)) return 'Ontem';
  return fmtLong(s);
}
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = v => v == null || v === '' ? '' : Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const durTxt = m => m < 60 ? `${m} min` : (m % 60 ? `${Math.floor(m / 60)}h${String(m % 60).padStart(2, '0')}` : `${m / 60}h`);
const phoneFmt = p => {
  const d = String(p || '').replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '');
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return d;
};
function waLink(phone, msg) {
  let d = String(phone || '').replace(/\D/g, '');
  if (d.length <= 11) d = '55' + d;
  return `https://wa.me/${d}?text=${encodeURIComponent(msg)}`;
}
// tira o +55 do Brasil e o zero da operadora antes de cortar em DDD + número
function foneBR(v) {
  let d = String(v || '').replace(/\D/g, '').replace(/^0+/, '');
  if (d.startsWith('55') && (d.length > 11 || /^\s*\+/.test(String(v)))) d = d.slice(2).replace(/^0+/, '');
  return d.slice(0, 11);
}
// 10 números (fixo) ou 11 com o 9 depois do DDD
const foneOk = d => d.length === 10 || (d.length === 11 && d[2] === '9');
function maskPhone(el) {
  el.addEventListener('input', () => {
    const d = foneBR(el.value);
    let v = d;
    if (d.length > 2) v = `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length > 7) v = `(${d.slice(0, 2)}) ${d.slice(2, d.length === 11 ? 7 : 6)}-${d.slice(d.length === 11 ? 7 : 6)}`;
    el.value = v;
  });
}

// Notificações no celular (Web Push)
function b64ToU8(s) { const p = '='.repeat((4 - s.length % 4) % 4); const b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(b, c => c.charCodeAt(0)); }
const pushOk = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent);
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
async function pushSubscribe() {
  if (!pushOk()) throw new Error(isIOS() && !isStandalone() ? 'No iPhone, primeiro adicione o app à tela inicial (Compartilhar › Adicionar à Tela de Início) e abra por lá.' : 'Este navegador não aceita notificações.');
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') throw new Error('Notificações bloqueadas. Libere nas configurações do navegador para este site.');
  const reg = await ligaSW();
  await navigator.serviceWorker.ready;
  let sub = await reg.pushManager.getSubscription();
  const key = await rpc('barb_vapid_public', {});
  // registro feito com a chave de um servidor antigo não recebe mais nada: refaz
  const k = sub && sub.options && sub.options.applicationServerKey;
  if (k && String(new Uint8Array(k)) !== String(new Uint8Array(b64ToU8(key)))) { await sub.unsubscribe().catch(() => {}); sub = null; }
  if (!sub) {
    sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToU8(key) });
  }
  return sub.toJSON();
}

// pede a permissão no toque da pessoa (o iPhone só aceita assim); não segura nada enquanto ela decide
const pedePermissao = () => pushOk() && Notification.permission === 'default' ? Promise.resolve(Notification.requestPermission()).catch(() => 'default') : Promise.resolve(pushOk() ? Notification.permission : 'denied');
// aviso que desce do alto da tela, como mensagem que chega
function avisoTopo(titulo, texto) {
  document.querySelectorAll('.avt').forEach(x => x.remove());
  const d = document.createElement('div'); d.className = 'avt'; d.setAttribute('role', 'status');
  d.innerHTML = `<img src="icons/emblema-96.png" alt=""><div><p><b></b><span>agora</span></p><p></p></div>`;
  d.querySelector('b').textContent = titulo; d.querySelector('div').lastChild.textContent = texto; document.body.append(d);
  let y0 = null; const sai = () => { d.classList.remove('on'); setTimeout(() => d.remove(), 350); };
  d.onclick = sai; d.onpointerdown = e => { y0 = e.clientY; }; d.onpointermove = e => { if (y0 !== null && y0 - e.clientY > 14) sai(); };
  requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('on'))); if (navigator.vibrate) try { navigator.vibrate([120, 60, 120]); } catch (e) {}
  setTimeout(sai, 7000);
}

// Horários livres de um dia para um serviço (em minutos do dia)
function slotsFor(shop, date, reserva, busy, step = 10) {
  const h = shop.hours && shop.hours[String(dow(date))];
  if (!h) return [];
  const open = toMin(h.abre), close = toMin(h.fecha);
  const p = shop.pausa && shop.pausa.inicio ? [toMin(shop.pausa.inicio), toMin(shop.pausa.fim)] : null;
  const isToday = date === todaySP();
  const minStart = isToday ? nowMin() + (shop.antecedencia_min || 0) : -1;
  const out = [];
  for (let m = open; m + reserva <= close; m += step) {
    const e = m + reserva;
    if (m < minStart) continue;
    if (p && m < p[1] && e > p[0]) continue;
    if (busy.some(b => m < b[1] && e > b[0])) continue;
    out.push(m);
  }
  return out;
}
const busyRanges = (list, date) => (list || []).map(b => {
  const s = dateOf(b.s) < date ? 0 : minOfDay(b.s);
  const e = dateOf(b.e) > date ? 1440 : minOfDay(b.e);
  return [s, e];
});

/* ---------- peças dos painéis (cliente e barbeiro) ---------- */
const TOM = ['#f9b81c', '#c48f10', '#ffe08a', '#957010', '#c9c2b0'];
function dBarras(l) {
  const top = Math.max(1, ...l.map(m => m.n)), nm = m => MES3[+m.mes.slice(5) - 1];
  return `<div class="dbar" role="img" aria-label="${l.map(m => `${nm(m)}: ${m.n}`).join(', ')}">${l.map((m, i) => `<div${i === l.length - 1 ? ' class="on"' : ''}><b class="num">${m.n || ''}</b><i style="height:${m.n ? Math.max(6, Math.round(m.n / top * 56)) : 3}px"></i><span>${nm(m)}</span></div>`).join('')}</div>`;
}
// partes: números na ordem das cores; total define a volta inteira
function dRosca(partes, total, icone, rotulo) {
  const R = 52, C = 2 * Math.PI * R, vis = partes.filter(v => v > 0).length, gap = vis > 1 ? 4 : 0; let ac = 0;
  return `<svg class="dros" viewBox="0 0 128 128" role="img" aria-label="${rotulo}"><circle cx="64" cy="64" r="${R}" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="13"/>${partes.map((v, i) => { if (!v) return ''; const w = Math.min(1, v / Math.max(1, total)) * C, o = ac; ac += w; return `<circle cx="64" cy="64" r="${R}" fill="none" stroke="${TOM[i % TOM.length]}" stroke-width="13" stroke-dasharray="${Math.max(1, w - gap)} ${C}" stroke-dashoffset="${-o}" transform="rotate(-90 64 64)"/>`; }).join('')}<g transform="translate(48 48)" color="#f9b81c">${icone.replace('<svg', '<svg width="32" height="32"')}</g></svg>`;
}

/* ---------- atualização automática ----------
   compara a versão aberta com versao.json; quando sai uma nova, recarrega sozinho num momento em que ninguém está digitando ou marcando */
const VERSAO = +((document.querySelector('script[src*="comum.js"]') || {}).src || '').split('v=')[1] || 0;
let novaV = 0, mexeu = 0, checou = 0;
['pointerdown', 'keydown', 'scroll'].forEach(t => addEventListener(t, () => { mexeu = Date.now(); }, { passive: true, capture: true }));
// só espera se a pessoa estiver no meio de algo: campo preenchido, janela aberta, marcação em andamento ou tocando na tela
function ocupado() {
  const f = document.activeElement, digita = f && /^(INPUT|TEXTAREA|SELECT)$/.test(f.tagName) && !/^(checkbox|radio|button)$/.test(f.type) && !!f.value;
  return digita || !!document.querySelector('dialog[open]') || !!(window.podeAtualizar && !window.podeAtualizar()) || (!document.hidden && Date.now() - mexeu < 3000);
}
const leUpd = () => { try { return JSON.parse(sessionStorage.getItem('barb_upd') || '{}'); } catch (e) { return {}; } };
let trocando = false;
async function tentaAtualizar() {
  if (!novaV || trocando || ocupado()) return;
  const v = novaV, u = leUpd(); if (u.v === v && Date.now() - u.t < 30000) return; // acabou de tentar
  trocando = true;
  try {
    const n = u.v === v ? (u.n || 0) + 1 : 1; sessionStorage.setItem('barb_upd', JSON.stringify({ v, n, t: Date.now() }));
    let forca = false;
    if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
      const pronto = async () => { const c = (await caches.keys()).includes('agenda-v' + v) && await caches.open('agenda-v' + v), r = await navigator.serviceWorker.getRegistration(); return !!c && !!(await c.match(new URL('painel.html', location.href).href)) && !!r && !!r.active && !r.installing && !r.waiting && r.active.scriptURL.includes('v=' + v); };
      // instala a versão nova antes de recarregar; endereço sempre diferente, para nenhum servidor no caminho entregar cópia velha
      if (!(await pronto())) await navigator.serviceWorker.register(`sw.js?v=${v}&r=${Date.now()}`).catch(() => {});
      let ok = false; for (let i = 0; i < 60 && !(ok = await pronto()); i++) await new Promise(k => setTimeout(k, 250));
      if (!ok) { if (n < 3) return; forca = true; } // terceira tentativa sem sucesso: busca a página direto na internet
    }
    if (ocupado()) { sessionStorage.removeItem('barb_upd'); return; } // começou a mexer enquanto baixava: troca assim que parar
    if (forca && !(await fetch('painel.html?direto=' + Date.now(), { cache: 'no-store' }).then(r => r.text()).then(t => t.includes('?v=' + v)).catch(() => false))) return;
    sessionStorage.setItem('barb_upd', JSON.stringify({ v, n, t: Date.now() }));
    if (window.guardaTela) try { window.guardaTela(); } catch (e) {}
    if (forca) location.replace(location.pathname + '?direto=' + Date.now()); else location.reload();
  } catch (e) {} finally { trocando = false; }
}
async function checaVersao() {
  if (Date.now() - checou < 4000) return; checou = Date.now();
  try { const v = +(await (await fetch('versao.json?t=' + Date.now(), { cache: 'no-store' })).json()).v; novaV = v > VERSAO ? v : 0; } catch (e) {}
  tentaAtualizar();
}
// tempo real: confere ao abrir, ao voltar para o app, quando a internet volta e a cada 15 segundos com o app aberto
setInterval(() => { if (!document.hidden) checaVersao(); }, 15000); setInterval(tentaAtualizar, 1500); setTimeout(checaVersao, 300);
document.addEventListener('visibilitychange', () => { if (!document.hidden) checaVersao(); else tentaAtualizar(); });
addEventListener('pageshow', e => { if (e.persisted) checaVersao(); }); addEventListener('online', checaVersao); addEventListener('focus', checaVersao);
if (/[?&]direto=/.test(location.search)) history.replaceState(null, '', location.pathname + location.hash);
// registra o arquivo desta versão uma vez só
async function ligaSW() {
  if (!('serviceWorker' in navigator)) return null;
  const r = await navigator.serviceWorker.getRegistration().catch(() => null), a = r && (r.installing || r.waiting || r.active);
  return a && a.scriptURL.includes('v=' + VERSAO) ? r : navigator.serviceWorker.register('sw.js?v=' + VERSAO);
}

/* ---------- instalar na tela inicial (iPhone e Android) ---------- */
let convInst = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); convInst = e; });
addEventListener('appinstalled', () => { convInst = null; document.querySelectorAll('[data-inst]').forEach(b => { b.hidden = true; }); });
const ehIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const btInstalar = () => isStandalone() ? '' : `<button type="button" class="inst" data-inst><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="2.500" width="12" height="19" rx="3"/><path d="M12 7v7M9 11.500l3 3 3-3"/></svg>Instalar na tela inicial</button>`;
const ehAndroid = () => /Android/i.test(navigator.userAgent);
const dentroDeApp = () => /Instagram|FBAN|FBAV|FB_IAB|WhatsApp|TikTok|musical_ly|; wv\)/i.test(navigator.userAgent);
async function pedeInst() { const c = convInst; convInst = null; try { localStorage.setItem('barb_inst', '1'); } catch (e) {} try { await c.prompt(); await c.userChoice; } catch (e) { convInst = c; } }
// Android: na primeira vez que a pessoa arrasta para começar, a janela de instalar do próprio celular já abre
function ofereceInst() {
  let ja = null; try { ja = localStorage.getItem('barb_inst'); } catch (e) {}
  if (ehAndroid() && convInst && !ja && !isStandalone()) pedeInst();
}
/* iPhone: a Apple só instala pelo menu Compartilhar do Safari, e nenhum site consegue abrir esse menu.
   Então o botão leva direto ao Safari (com ?instalar=1) e lá o guia já aparece apontando o lugar certo. */
const ehSafari = () => ehIOS() && /Version\/[\d.]+.*Safari\//.test(navigator.userAgent) && !/CriOS|FxiOS|EdgiOS|OPiOS|OPT\/|GSA\/|DuckDuckGo|Ddg\/|YaBrowser|Brave/i.test(navigator.userAgent) && !dentroDeApp();
const ICO_INST = {
  comp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M8 6.500L12 3l4 3.500M7 10H6a1.500 1.500 0 0 0-1.500 1.500v8A1.500 1.500 0 0 0 6 21h12a1.500 1.500 0 0 0 1.500-1.500v-8A1.500 1.500 0 0 0 18 10h-1"/></svg>',
  mais: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4.500"/><path d="M12 8.500v7M8.500 12h7"/></svg>',
  pts: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5.500" cy="12" r="1.900"/><circle cx="12" cy="12" r="1.900"/><circle cx="18.500" cy="12" r="1.900"/></svg>',
  ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>'
};
function guiaIphone(foraDoSafari) {
  const v = +(navigator.userAgent.match(/Version\/(\d+)/) || [])[1] || 0, ipad = !/iPhone|iPod/.test(navigator.userAgent), novo = v >= 26 && !ipad;
  const passos = foraDoSafari ? [['pts', 'Toque nos três pontinhos e escolha <b>Abrir no Safari</b>'], ['comp', 'No Safari, toque de novo em <b>Instalar na tela inicial</b>']]
    : [novo ? ['pts', 'Toque nos três pontinhos e em <b>Compartilhar</b>'] : ['comp', `Toque em <b>Compartilhar</b>, ${ipad ? 'no alto da tela' : 'na barra de baixo'}`], ['mais', 'Role a lista e toque em <b>Adicionar à Tela de Início</b>'], ['ok', 'Toque em <b>Adicionar</b>']];
  let d = document.getElementById('instI'); if (!d) { d = document.createElement('dialog'); d.id = 'instI'; document.body.appendChild(d); }
  d.className = foraDoSafari ? 'sem' : ipad ? 'alto' : novo ? 'dir' : '';
  d.innerHTML = `<button type="button" class="fx" aria-label="Fechar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button><h2>${foraDoSafari ? 'Abra no Safari' : 'Falta só adicionar à tela'}</h2><ol>${passos.map(p => `<li><i>${ICO_INST[p[0]]}</i><span>${p[1]}</span></li>`).join('')}</ol><svg class="seta" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v17M5 13.500l7 7 7-7"/></svg>`;
  d.onclick = e => { if (e.target === d) d.close(); }; if (!d.open) d.showModal();
}
function instalarIphone() {
  if (ehSafari()) return guiaIphone();
  let saiu = false; const s = () => { saiu = true; };
  addEventListener('pagehide', s, { once: true }); document.addEventListener('visibilitychange', s, { once: true }); addEventListener('blur', s, { once: true });
  location.href = `x-safari-https://${location.host}${location.pathname}?instalar=1`;
  // o Instagram e o Facebook podem segurar a página: se nada abriu, mostra o caminho manual
  setTimeout(() => { if (!saiu && !document.hidden) guiaIphone(true); }, 2200);
}
// chegou pelo botão: espera a abertura terminar e já mostra o guia
if (/[?&]instalar=1/.test(location.search)) addEventListener('load', () => {
  history.replaceState(null, '', location.pathname);
  if (isStandalone() || !ehIOS()) return;
  const t = setInterval(() => { if (document.getElementById('abre')) return; clearInterval(t); setTimeout(() => ehSafari() ? guiaIphone() : guiaIphone(true), 500); }, 200);
});
async function instalar() {
  if (convInst) return pedeInst();
  if (ehIOS()) return instalarIphone();
  const dentro = dentroDeApp();
  if (ehAndroid()) {
    // dentro do Instagram e parecidos não dá para instalar: abre a mesma página no Chrome
    if (dentro) { location.href = `intent://${location.host}${location.pathname}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(location.href)};end`; return; }
    // o navegador ainda pode estar preparando a instalação: espera um pouco antes de mostrar o caminho manual
    const b = document.querySelectorAll('[data-inst]'); b.forEach(x => { x.style.opacity = .5; });
    for (let i = 0; i < 16 && !convInst; i++) await new Promise(k => setTimeout(k, 250));
    b.forEach(x => { x.style.opacity = ''; });
    if (convInst) return pedeInst();
  }
  const passos = dentro ? [`Toque nos três pontinhos e escolha abrir no Chrome.`, 'Na página aberta lá, toque de novo em Instalar na tela inicial.']
    : ['Abra o menu do navegador, os três pontinhos no canto.', 'Toque em Instalar app ou Adicionar à tela inicial.', 'Confirme em Instalar. Se o ícone da barbearia já está no celular, é só abrir por ele.'];
  let d = document.getElementById('instD'); if (!d) { d = document.createElement('dialog'); d.id = 'instD'; document.body.appendChild(d); }
  d.innerHTML = `<button type="button" class="fx" aria-label="Fechar sem salvar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button><h2>${dentro ? 'Abra no navegador' : 'Instalar no celular'}</h2><ol>${passos.map(p => `<li>${p}</li>`).join('')}</ol><button type="button" class="btn full">Entendi</button>`;
  d.onclick = e => { if (e.target === d || e.target.closest('button')) d.close(); }; d.showModal();
}
document.addEventListener('click', e => { if (e.target.closest('[data-inst]')) instalar(); });

/* ---------- foto de cada serviço: a que o barbeiro enviou ou, sem ela, uma foto de exemplo ---------- */
const EXEMPLO = ['corte', 'corte-tesoura', 'maquina-tesoura', 'disfarcado', 'infantil', 'feminino', 'taliba', 'jaca', 'cabelo-barba', 'pigmentacao', 'corte-pigmentacao', 'reflexo-cor', 'corte-nevou', 'pe-cabelo', 'sobrancelha', 'pai-filho'];
const exemplo = id => `icons/serv/${EXEMPLO.includes(id) ? id : 'padrao'}.webp`;
const fotoServ = (id, fotos, alt) => `<img src="${fotos && fotos[0] ? fotoUrl(fotos[0]) : exemplo(id)}" alt="${alt || ''}" loading="lazy" onerror="this.onerror=null;this.src='${exemplo(id)}'">`;

/* X das janelas: fecha sem salvar nada */
document.addEventListener('click', e => { const b = e.target.closest('.fx'); if (b) b.closest('dialog').close(); });

/* o iPhone ignora o bloqueio de zoom da página: trava o gesto de pinça e o toque duplo por aqui */
['gesturestart', 'gesturechange', 'gestureend'].forEach(t => document.addEventListener(t, e => e.preventDefault(), { passive: false }));
document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
document.addEventListener('dblclick', e => e.preventDefault(), { passive: false });
