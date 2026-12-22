// Ilustrações dos serviços (desenho próprio, em SVG): cada serviço ganha um retrato de acordo com o corte
const ARTE = (() => {
  const SK = '#d8b071', SK2 = '#b98f50', HR = '#17120a', G = '#e3bd5b';
  const base = (o = {}) => `<path d="M22 124c3-24 26-33 58-33s55 9 58 33z" fill="#2b2415"/><path d="M58 93c6 9 38 9 44 0" fill="none" stroke="${G}" stroke-width="2"/>
    <path d="M70 72h20v20c-5 6-15 6-20 0z" fill="${SK2}"/><circle cx="56" cy="58" r="6" fill="${SK2}"/><circle cx="104" cy="58" r="6" fill="${SK2}"/>
    <path d="M57 42h46v20c0 15-10 25-23 25S57 77 57 62z" fill="${SK}"/>` + (o.noFace ? '' : `<path d="M66 53q5-3 9 0M85 53q5-3 9 0" stroke="${HR}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <circle cx="71" cy="59" r="2" fill="${HR}"/><circle cx="89" cy="59" r="2" fill="${HR}"/><path d="M80 59v8h-3" stroke="${SK2}" stroke-width="2" fill="none"/><path d="M73 75q7 4 14 0" stroke="${HR}" stroke-width="2" fill="none" stroke-linecap="round"/>`);
  const top = (c = HR) => `<path d="M56 50c-7-25 9-36 28-35 17 1 26 13 20 35-2-8-4-12-8-14-11 4-22 3-29-1-6 3-9 7-11 15z" fill="${c}"/>`;
  const curto = `<path d="M56 52c-4-22 8-31 24-31s28 9 24 31c-2-8-4-11-8-13-10 2-22 2-32 0-4 2-6 5-8 13z" fill="${HR}"/>`;
  const degrade = `<path d="M56 60V44c3-6 8-8 8-8v12zM104 60V44c-3-6-8-8-8-8v12z" fill="${HR}" opacity=".45"/>`;
  const barba = `<path d="M57 58c2 6 6 9 11 9 8-3 16-3 24 0 5 0 9-3 11-9v6c0 17-10 27-23 27S57 81 57 64z" fill="${HR}"/><path d="M74 75q6 3 12 0" stroke="${SK}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  const maq = `<g transform="translate(116 22) rotate(18)"><rect x="0" y="10" width="17" height="42" rx="7" fill="${G}"/><path d="M1 10h15l-2-7H3z" fill="#f4e3b0"/><path d="M4 3V-1M8.500 3V-1M13 3V-1" stroke="#f4e3b0" stroke-width="2"/><rect x="6" y="20" width="5" height="10" rx="2.500" fill="${HR}"/></g>`;
  const tes = `<g transform="translate(128 38) rotate(-28)" fill="none" stroke="${G}" stroke-width="4" stroke-linecap="round"><path d="M-6 10L8-26M6 10L-8-26"/><circle cx="-9" cy="17" r="7"/><circle cx="9" cy="17" r="7"/></g>`;
  const gota = `<path d="M128 18c8 11 12 17 12 24a12 12 0 0 1-24 0c0-7 4-13 12-24z" fill="${G}"/>`;
  const S = {
    corte: () => base() + curto + maq,
    'corte-tesoura': () => base() + top() + tes,
    'maquina-tesoura': () => base() + degrade + top() + tes + `<g transform="translate(-112 4)">${maq}</g>`,
    disfarcado: () => base() + degrade + top(),
    infantil: () => `<g transform="translate(16 20) scale(.8)">${base()}<path d="M55 54c-5-26 9-37 25-37s30 11 25 37c-6-6-12-8-18-6-6-3-10-3-14 0-6-2-12 0-18 6z" fill="${HR}"/></g>`,
    feminino: () => `<path d="M46 98c-6-46-2-82 34-82s40 36 34 82c-10 6-58 6-68 0z" fill="${HR}"/>` + base() + `<path d="M56 58c-3-24 6-36 24-36s27 12 24 36c-4-12-12-18-20-22-8 8-20 10-28 22z" fill="${HR}"/>`,
    taliba: () => base() + degrade + curto + barba,
    jaca: () => base() + degrade + `<path d="M58 40c0-16 9-24 22-24s22 8 22 24c-12-4-32-4-44 0z" fill="${HR}"/>` + [66, 73, 80, 87, 94].map(x => `<circle cx="${x}" cy="${x % 2 ? 24 : 29}" r="2" fill="${SK2}"/>`).join(''),
    'cabelo-barba': () => base() + degrade + top() + barba,
    pigmentacao: () => base() + curto + `<path d="M56 60V44c3-6 8-8 8-8v12zM104 60V44c-3-6-8-8-8-8v12z" fill="${HR}"/>` + gota,
    'corte-pigmentacao': () => base() + degrade + curto + gota + `<g transform="translate(-96 0)">${tes}</g>`,
    'reflexo-cor': () => base() + degrade + top() + `<path d="M64 34c2-8 5-12 9-15M75 37c1-9 3-14 7-19M87 37c0-8 1-12 4-17" stroke="${G}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    'corte-nevou': () => base() + degrade + top('#f6efdc'),
    'pe-cabelo': () => base({ noFace: true }) + `<path d="M56 60c-5-28 8-40 24-40s29 12 24 40c-2 10-6 16-8 18-10 3-22 3-32 0-2-2-6-8-8-18z" fill="${HR}"/><path d="M64 80h32" stroke="${G}" stroke-width="2.500"/><g transform="translate(108 74) rotate(-20)"><rect x="0" y="0" width="34" height="8" rx="2" fill="#f4e3b0"/><rect x="30" y="1" width="6" height="26" rx="3" fill="${G}"/></g>`,
    sobrancelha: () => `<path d="M26 44c26-22 74-26 108-4-34-10-74-8-104 10z" fill="${HR}" stroke="${G}" stroke-width="2"/><path d="M32 78c26-28 70-28 96 0-26 24-70 24-96 0z" fill="#f4e3b0"/><circle cx="80" cy="76" r="17" fill="#7a5a1c"/><circle cx="80" cy="76" r="8" fill="${HR}"/><circle cx="86" cy="70" r="3" fill="#fff"/>`,
    'pai-filho': () => `<g transform="translate(-24 0) scale(.95)">${base()}${degrade}${top()}${barba}</g><g transform="translate(62 42) scale(.68)">${base()}<path d="M55 54c-5-26 9-37 25-37s30 11 25 37c-6-6-12-8-18-6-6-3-10-3-14 0-6-2-12 0-18 6z" fill="${HR}"/></g>`
  };
  return id => `<svg viewBox="0 0 160 124" aria-hidden="true">${(S[id] || S.disfarcado)()}</svg>`;
})();
const ICO = (() => {
  const w = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  return {
    home: w('<path d="M4 11l8-7 8 7v8a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 19z"/><path d="M9.500 20v-6h5v6"/>'),
    star: w('<path d="M12 3.500l2.600 5.300 5.900.9-4.300 4.100 1 5.800L12 16.900l-5.200 2.700 1-5.800L3.500 9.700l5.900-.9z"/>'),
    user: w('<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c1-4 4-6 7.500-6s6.500 2 7.500 6"/>'),
    search: w('<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>'),
    back: w('<path d="M15 5l-7 7 7 7"/>'),
    chat: w('<path d="M4 20l1.300-4A8 8 0 1 1 8.500 19z"/>'),
    cal: w('<rect x="4" y="5.500" width="16" height="15" rx="3"/><path d="M4 10.500h16M8.500 3v4M15.500 3v4"/>'),
    cut: w('<circle cx="6" cy="7" r="3"/><circle cx="6" cy="17" r="3"/><path d="M8.500 8.500L20 18M8.500 15.500L20 6"/>'),
    plus: w('<path d="M12 5.500v13M5.500 12h13"/>'),
    go: w('<path d="M4 6l6 6-6 6M12 6l6 6-6 6"/>')
  };
})();
