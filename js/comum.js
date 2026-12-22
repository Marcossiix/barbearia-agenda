// Configuração e utilidades compartilhadas (cliente e barbeiro)
const SB_URL = 'https://psnpfpoyjqjnnxhqiueq.supabase.co';
const SB_KEY = 'sb_publishable_JuZPokhVp1HKvDD-zTDIDA_F2AF4vpP';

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
  const reg = await navigator.serviceWorker.register('sw.js');
  await navigator.serviceWorker.ready;
  let sub = await reg.pushManager.getSubscription();
  if (!sub) {
    const key = await rpc('barb_vapid_public', {});
    sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToU8(key) });
  }
  return sub.toJSON();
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
