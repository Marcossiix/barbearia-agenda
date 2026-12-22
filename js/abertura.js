// Abertura: a logo salta na tela em ouro forte, conta de 0 a 100% e revela o app (GSAP)
(() => {
  let recarga = false; // atualização automática recarrega a página: não repete a abertura
  try { recarga = Date.now() - JSON.parse(sessionStorage.getItem('barb_upd') || '{}').t < 10000; } catch (e) {}
  if (recarga || !window.gsap) { window.abriu = () => {}; return; }
  const G = window.gsap, calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const css = document.createElement('style');
  css.textContent = `#abre{position:fixed;inset:0;z-index:99;background:#0a0a0a;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4vh;overflow:hidden;touch-action:none}
  #abre .lg{position:relative;width:min(84vw,56vh,520px);aspect-ratio:765/680;opacity:0;will-change:transform}
  #abre .lg::before{content:"";position:absolute;inset:-30%;background:radial-gradient(closest-side,rgba(255,176,0,.42),rgba(255,160,0,.13) 55%,transparent);opacity:var(--luz,0)}
  #abre .lg div{position:absolute;inset:0;overflow:hidden}
  #abre .lg img{display:block;width:100%;height:100%}
  #abre .lg img.br{position:absolute;inset:0;filter:brightness(1.7) saturate(.8);-webkit-mask:linear-gradient(105deg,transparent calc(var(--m,-40)*1% - 16%),#000 calc(var(--m,-40)*1%),transparent calc(var(--m,-40)*1% + 16%));mask:linear-gradient(105deg,transparent calc(var(--m,-40)*1% - 16%),#000 calc(var(--m,-40)*1%),transparent calc(var(--m,-40)*1% + 16%))}
  #abre .pc{font:800 clamp(44px,13vw,72px)/1 Figtree,system-ui,sans-serif;font-variant-numeric:tabular-nums;letter-spacing:-.03em;color:#ffc21f;opacity:0}
  #abre .pc small{font-size:.5em;font-weight:700;margin-left:.06em}
  #abre .bx{width:min(60vw,300px);height:6px;border-radius:9px;background:rgba(255,255,255,.12);overflow:hidden;opacity:0}
  #abre .bx i{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,#f4a800,#ffd95e);transform-origin:left;transform:scaleX(0)}
  #abre .fg{position:absolute;left:50%;top:50%;width:7px;height:7px;margin:-3px;border-radius:50%;background:#ffc93c;opacity:0}`;
  document.head.appendChild(css);
  const el = document.createElement('div'); el.id = 'abre'; el.setAttribute('role', 'progressbar'); el.setAttribute('aria-label', 'Abrindo a Vasconcellos Barbearia');
  el.innerHTML = `<div class="lg">${'<span class="fg"></span>'.repeat(18)}<div><img src="icons/logo-ouro.webp" alt=""><img class="br" src="icons/logo-ouro.webp" alt=""></div></div><div class="pc"><span>0</span><small>%</small></div><div class="bx"><i></i></div>`;
  document.body.prepend(el);
  const q = s => el.querySelector(s), lg = q('.lg'), num = q('.pc span'), bar = q('.bx i'), n = { v: 0 };
  const pinta = () => { num.textContent = Math.round(n.v); bar.style.transform = `scaleX(${n.v / 100})`; };
  let pronto = false, contou = false, saiu = false;
  const sai = () => {
    if (saiu) return; saiu = true;
    G.timeline({ onComplete: () => { el.remove(); css.remove(); } })
      .to(n, { v: 100, duration: .35, ease: 'power1.out', onUpdate: pinta })
      .to(q('.pc'), { scale: 1.14, duration: .12, yoyo: true, repeat: 1 }, '>')
      .to([q('.pc'), q('.bx')], { opacity: 0, y: 24, duration: .25, ease: 'power2.in' }, '>.05')
      .to(lg, calmo ? { opacity: 0, duration: .3 } : { scale: 2.1, opacity: 0, duration: .5, ease: 'power2.in' }, '<')
      .to(el, { opacity: 0, duration: .32, ease: 'power1.out' }, '>-.2');
  };
  const tenta = () => { if (pronto && contou) sai(); };
  window.abriu = () => { pronto = true; tenta(); };
  setTimeout(() => { pronto = contou = true; sai(); }, 9000); // internet ruim: nunca prende na abertura
  const comeca = () => {
    const t = G.timeline();
    t.to([q('.pc'), q('.bx')], { opacity: 1, duration: .3 }, .3)
      .to(n, { v: 90, duration: 1.9, ease: 'power1.inOut', onUpdate: pinta, onComplete: () => { contou = true; tenta(); } }, 0);
    if (calmo) { t.to(lg, { opacity: 1, '--luz': 1, duration: .5 }, 0); return; }
    t.set(lg, { y: () => innerHeight * .75, scale: .45, rotation: -7, opacity: 1 }, 0)
      .to(lg, { y: () => -innerHeight * .13, scale: 1.12, rotation: 3, duration: .55, ease: 'power3.out' }, 0)       // salta
      .to(lg, { y: 0, scale: 1, rotation: 0, duration: .3, ease: 'power2.in' }, '>')                                  // cai
      .to(lg, { scaleX: 1.1, scaleY: .88, y: 14, duration: .09, ease: 'power1.out' }, '>')                            // amassa
      .to(lg, { scaleX: 1, scaleY: 1, y: 0, duration: .65, ease: 'elastic.out(1.1,.42)' }, '>')
      .to(lg, { '--luz': 1, duration: .25 }, .86)
      .fromTo(el.querySelectorAll('.fg'), { x: 0, y: 40, opacity: 1, scale: 1 }, { x: i => Math.cos(i / 18 * 6.283) * (150 + i % 3 * 46), y: i => 40 + Math.sin(i / 18 * 6.283) * (120 + i % 4 * 34), opacity: 0, scale: .2, duration: .8, ease: 'power3.out' }, .86)
      .fromTo(q('.br'), { '--m': -30 }, { '--m': 130, duration: .95, ease: 'power1.inOut' }, 1.0);
  };
  const im = q('img'); if (im.complete) comeca(); else { im.onload = comeca; im.onerror = comeca; }
})();
