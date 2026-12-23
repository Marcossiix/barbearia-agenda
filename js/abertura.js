// Abertura: ferramentas de barbeiro entram, a logo salta em ouro forte e o poste de barbeiro enche até 100% (GSAP)
(() => {
  let recarga = false; // atualização automática recarrega a página: não repete a abertura
  try { recarga = Date.now() - JSON.parse(sessionStorage.getItem('barb_upd') || '{}').t < 10000; } catch (e) {}
  if (recarga || !window.gsap) { window.abriu = () => {}; return; }
  const G = window.gsap, calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const css = document.createElement('style');
  css.textContent = `#abre{position:fixed;inset:0;z-index:99;background:#0a0a0a;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4vh;overflow:hidden;touch-action:none}
  #abre .lg{position:relative;width:min(84vw,56vh,520px);aspect-ratio:765/680;opacity:0;will-change:transform}
  #abre .fr{position:absolute;left:50%;top:50%;opacity:0;will-change:transform}#abre .fr svg{display:block;width:100%;height:auto;overflow:visible}
  #abre .lg div{position:absolute;inset:0;overflow:hidden}
  #abre .lg img{display:block;width:100%;height:100%}
  #abre .lg img.br{position:absolute;inset:0;filter:brightness(1.7) saturate(.8);-webkit-mask:linear-gradient(105deg,transparent calc(var(--m,-40)*1% - 16%),#000 calc(var(--m,-40)*1%),transparent calc(var(--m,-40)*1% + 16%));mask:linear-gradient(105deg,transparent calc(var(--m,-40)*1% - 16%),#000 calc(var(--m,-40)*1%),transparent calc(var(--m,-40)*1% + 16%))}
  #abre .pc{font:500 14px/1 Figtree,system-ui,sans-serif;font-variant-numeric:tabular-nums;letter-spacing:.08em;color:#d9c48a;opacity:0}
  #abre .pc small{font-size:1em;font-weight:500;margin-left:.1em}
  #abre .pe{display:flex;flex-direction:column;align-items:center;gap:12px}
  #abre .bx{width:min(44vw,190px);height:7px;border-radius:9px;background:rgba(255,255,255,.09);overflow:hidden;opacity:0}
  #abre .bx i{display:block;height:100%;width:0;border-radius:9px;background:repeating-linear-gradient(115deg,#ffc93c 0 8px,#8a5f05 8px 13px,#fff1c4 13px 18px,#8a5f05 18px 23px);background-size:200% 100%;background-position:var(--p,0px) 0}
  #abre .fg{position:absolute;left:50%;top:50%;width:14px;height:2px;border-radius:2px;background:#e9b23a;opacity:0}`;
  document.head.appendChild(css);
  const dentes = (n, x0, dx, y0, y1) => Array.from({ length: n }, (_, i) => `<rect x="${x0 + i * dx}" y="${y0}" width="${dx * .5}" height="${y1 - y0}" rx="1"/>`).join('');
  const ouro = `<defs><linearGradient id="ou" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9a6"/><stop offset=".45" stop-color="#f7b71e"/><stop offset="1" stop-color="#a86f06"/></linearGradient></defs>`;
  const F = {
    tesoura: `<svg viewBox="0 0 100 130">${ouro}<g fill="url(#ou)"><g class="l1"><path d="M47 52 40 3c8 14 13 32 14 50l-4 6z"/><path d="M47 52l7 4-13 30-7-3z"/><path fill-rule="evenodd" d="M34 80a17 17 0 1 0 .1 0zm0 8a9.500 9.500 0 1 1-.1 0z"/></g><g class="l2"><path d="M53 52 60 3c-8 14-13 32-14 50l4 6z"/><path d="M53 52l-7 4 13 30 7-3z"/><path fill-rule="evenodd" d="M66 80a17 17 0 1 0 .1 0zm0 8a9.500 9.500 0 1 1-.1 0z"/></g><circle cx="50" cy="53" r="4.200" fill="#5b3c02"/><circle cx="50" cy="53" r="1.800" fill="#ffe9a6"/></g></svg>`,
    pente: `<svg viewBox="0 0 150 46">${ouro}<g fill="url(#ou)"><path d="M6 4h138a5 5 0 0 1 5 5v7H1V9a5 5 0 0 1 5-5z"/><rect x="1" y="14" width="7" height="30" rx="2"/><rect x="142" y="14" width="7" height="30" rx="2"/>${dentes(14, 12, 4.4, 15, 42)}${dentes(19, 76, 3.4, 15, 42)}</g></svg>`,
    navalha: `<svg viewBox="0 0 160 70">${ouro}<g><path fill="url(#ou)" d="M3 40c22 16 52 22 84 12l4-9C60 50 32 44 9 28c-7-3-12 7-6 12z"/><g class="lam"><path fill="url(#ou)" d="M84 40l10 12 60-24c5-3 5-14 0-20z"/><path fill="#fff4cf" opacity=".75" d="M94 52l60-24c2-1 3-4 3-6L90 47z"/></g><circle cx="88" cy="46" r="4" fill="#5b3c02"/><circle cx="88" cy="46" r="1.700" fill="#ffe9a6"/></g></svg>`,
    maquina: `<svg viewBox="0 0 64 140">${ouro}<g fill="url(#ou)"><path d="M12 24h40l3 26c0 20-5 32-6 52-1 14-5 26-17 26s-16-12-17-26c-1-20-6-32-6-52z"/><path d="M9 14h46v8H9z"/>${dentes(9, 9.500, 5.1, 3, 14)}<path d="M32 128c0 6 3 8 7 11" fill="none" stroke="#c98d10" stroke-width="3" stroke-linecap="round"/></g><rect x="26" y="50" width="12" height="24" rx="6" fill="#5b3c02"/><rect class="bt" x="28.500" y="53" width="7" height="9" rx="3.500" fill="#ffe9a6"/><path d="M20 88h24M21 95h22M22 102h20" stroke="#7a5205" stroke-width="2.400" stroke-linecap="round"/></svg>`
  };
  // onde cada uma pousa, em fração da tela a partir do centro
  const alto = innerHeight > innerWidth, L = Math.min(innerWidth, 460), Lx = alto ? Math.min(innerWidth, 860) : 620, A = Math.min(innerHeight, 900);
  const P = alto ? { tesoura: [-.3, -.335, -24, .24], pente: [.27, -.345, 16, .33], navalha: [-.25, .335, -14, .36], maquina: [.32, .325, 20, .145] }
    : { tesoura: [-.62, -.24, -24, .15], pente: [.64, -.27, 16, .27], navalha: [-.64, .26, -14, .29], maquina: [.62, .24, 20, .1] };
  const el = document.createElement('div'); el.id = 'abre'; el.setAttribute('role', 'progressbar'); el.setAttribute('aria-label', 'Abrindo a Vasconcellos Barbearia');
  el.innerHTML = Object.keys(F).map(n => `<div class="fr" data-f="${n}" style="width:${Math.round(L * P[n][3])}px">${F[n]}</div>`).join('') +
    `<div class="lg">${'<span class="fg"></span>'.repeat(22)}<div><img src="icons/logo-ouro.webp" alt=""><img class="br" src="icons/logo-ouro.webp" alt=""></div></div><div class="pe"><div class="bx"><i></i></div><div class="pc"><span>0</span><small>%</small></div></div>`;
  document.body.prepend(el);
  const q = s => el.querySelector(s), lg = q('.lg'), num = q('.pc span'), bar = q('.bx i'), n = { v: 0 };
  const pinta = () => { num.textContent = Math.round(n.v); bar.style.width = n.v + '%'; };
  const fr = [...el.querySelectorAll('.fr')], nf = i => P[fr[i].dataset.f], px = i => nf(i)[0] * Lx, py = i => nf(i)[1] * A;
  let pronto = false, contou = false, saiu = false;
  const sai = () => {
    if (saiu) return; saiu = true;
    G.timeline({ onComplete: () => { el.remove(); css.remove(); } }).timeScale(rapida ? 1.6 : 1)
      .to(n, { v: 100, duration: .35, ease: 'power1.out', onUpdate: pinta })
      .to([q('.pc'), q('.bx')], { opacity: 0, y: 10, duration: .22, ease: 'power2.in' }, '>.05')
      .to(fr, calmo ? { opacity: 0, duration: .3 } : { x: i => px(i) * 2.6, y: i => py(i) * 1.9, rotation: '+=70', opacity: 0, duration: .45, ease: 'power2.in' }, '<')
      .to(lg, calmo ? { opacity: 0, duration: .3 } : { scale: 1.35, opacity: 0, duration: .34, ease: 'power2.in' }, '<')
      .to(el, { opacity: 0, duration: .32, ease: 'power1.out' }, '>-.06');
  };
  const tenta = () => { if (pronto && contou) sai(); };
  window.abriu = () => { pronto = true; tenta(); };
  setTimeout(() => { pronto = contou = true; sai(); }, 9000); // internet ruim: nunca prende na abertura
  // nas próximas vezes a abertura passa mais rápida
  let rapida = false; try { rapida = !!localStorage.getItem('barb_viu'); localStorage.setItem('barb_viu', '1'); } catch (e) {}
  const comeca = () => {
    const t = G.timeline(); if (rapida) t.timeScale(1.8);
    t.to([q('.pc'), q('.bx')], { opacity: 1, duration: .3 }, .3)
      .to(n, { v: 90, duration: 1.6, ease: 'power1.inOut', onUpdate: pinta, onComplete: () => { contou = true; tenta(); } }, 0);
    G.set(fr, { xPercent: -50, yPercent: -50 });
    // aparelho com "reduzir movimento": a mesma abertura, sem saltos nem giros
    if (calmo) {
      if (rapida) t.timeScale(1.3);
      t.fromTo(lg, { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'power2.out' }, 0)
        .fromTo(fr, { x: i => px(i) * 1.22, y: i => py(i) * 1.12, rotation: i => nf(i)[2], opacity: 0 }, { x: px, y: py, opacity: 1, duration: .7, ease: 'power2.out', stagger: .14 }, .25)
        .to(q('.l1'), { rotation: 14, svgOrigin: '50 53', duration: .26, yoyo: true, repeat: 5, ease: 'sine.inOut' }, .5)
        .to(q('.l2'), { rotation: -14, svgOrigin: '50 53', duration: .26, yoyo: true, repeat: 5, ease: 'sine.inOut' }, .5)
        .to(bar, { '--p': '-60px', duration: 2.4, ease: 'none' }, 0)
        .fromTo(q('.br'), { '--m': -30 }, { '--m': 130, duration: 1.1, ease: 'power1.inOut' }, .8);
      return;
    }
    t.set(lg, { y: () => innerHeight * .75, scale: .45, rotation: -7, opacity: 1 }, 0)
      .to(lg, { y: () => -innerHeight * .13, scale: 1.12, rotation: 3, duration: .55, ease: 'power3.out' }, 0)       // salta
      .to(lg, { y: 0, scale: 1, rotation: 0, duration: .3, ease: 'power2.in' }, '>')                                  // cai
      .to(lg, { scaleX: 1.1, scaleY: .88, y: 14, duration: .09, ease: 'power1.out' }, '>')                            // amassa
      .to(lg, { scaleX: 1, scaleY: 1, y: 0, duration: .65, ease: 'elastic.out(1.1,.42)' }, '>')
      // cabelo cortado se espalha quando a logo pousa
      .fromTo(el.querySelectorAll('.fg'), { x: i => (i % 5 - 2) * 22, y: 60, rotation: i => i * 47, opacity: 1, scaleX: i => .5 + i % 3 * .35 }, { x: i => Math.cos(i * 2.4) * (120 + i % 4 * 38), y: i => 190 + i % 5 * 34, rotation: i => i * 47 + 260, opacity: 0, duration: 1.05, ease: 'power1.in', immediateRender: false }, .86)
      // ferramentas voam dos cantos, giram e pousam em volta
      .fromTo(fr, { x: i => px(i) * 3, y: i => py(i) * 1.7, rotation: i => nf(i)[2] + (i % 2 ? 200 : -200), scale: 1.5, opacity: 0 }, { x: px, y: py, rotation: i => nf(i)[2], scale: 1, opacity: 1, duration: .85, ease: 'back.out(1.5)', stagger: .11 }, .12)
      .to(q('.l1'), { rotation: 17, svgOrigin: '50 53', duration: .13, yoyo: true, repeat: 11, ease: 'sine.inOut' }, .25)
      .to(q('.l2'), { rotation: -17, svgOrigin: '50 53', duration: .13, yoyo: true, repeat: 11, ease: 'sine.inOut' }, .25)
      .from(q('.lam'), { rotation: -150, svgOrigin: '88 46', duration: .6, ease: 'back.out(1.6)' }, .7)
      .to(q('[data-f=maquina] svg'), { x: 1.4, duration: .035, yoyo: true, repeat: 25 }, 1)
      .to(q('[data-f=pente] svg'), { x: 9, duration: .3, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 1)
      .to(bar, { '--p': '-92px', duration: 2.4, ease: 'none' }, 0)
      .fromTo(q('.br'), { '--m': -30 }, { '--m': 130, duration: .95, ease: 'power1.inOut' }, 1.0);
  };
  const im = q('img'); if (im.complete) comeca(); else { im.onload = comeca; im.onerror = comeca; }
})();
