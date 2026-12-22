// Aba ADM: só é carregada quando quem entrou é o administrador do app. O banco confere o papel em toda ação.
window.montaAdm = ({ $, rpc, esc, toast, token, getShop, saveShop, money }) => {
  const nav = document.querySelector('nav.pillnav');
  nav.insertAdjacentHTML('beforeend', `<button data-v="adm" aria-label="ADM"><i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3l7.500 3v5.500c0 4.500-3 8-7.500 9.500-4.500-1.500-7.500-5-7.500-9.500V6z"/><path d="M9 12l2.200 2.200L15.200 10" stroke-linecap="round"/></svg></i><span>ADM</span></button>`);
  nav.classList.add('seis');
  $('v-aj').insertAdjacentHTML('afterend', `<div class="view" id="v-adm"><div class="wrap pg"><h1>Administração</h1>
    <p class="mute" style="margin:0">Só o seu usuário vê esta aba.</p>
    <div class="secnav" id="admnav">${[['serv', 'Serviços'], ['txt', 'Tela do cliente'], ['ace', 'Acessos'], ['wa', 'WhatsApp'], ['bkp', 'Backup'], ['zer', 'Zerar agendamentos']].map(([k, l], i) => `<button type="button" data-adm="${k}" aria-pressed="${!i}">${l}</button>`).join('')}</div>
    <div id="admBody" style="margin-top:14px"></div></div></div>`);
  const body = $('admBody');
  let tab = 'serv', info = null, sv = [], aberto = -1;
  const F = (id, l, v, x = '') => `<div class="field"><label for="${id}">${l}</label><input class="inp" id="${id}" value="${esc(v ?? '')}" ${x}></div>`;
  const falha = e => { const x = $('admErr'); if (x) x.textContent = e.message; else toast(e.message); };

  function lerServ() {
    if (aberto < 0 || !$('sNome')) return true;
    const n = $('sNome').value.trim(), a = +$('sMin').value, b = +$('sMax').value, p = $('sPreco').value.replace(/[^\d,.]/g, '').replace(',', '.');
    const erro = n.length < 2 ? 'Escreva o nome do serviço.' : !(a >= 5 && b >= a && b <= 480) ? 'Confira os tempos: o máximo precisa ser igual ou maior que o mínimo.' : a % 5 || b % 5 ? 'Use tempos de 5 em 5 minutos.' : p !== '' && isNaN(+p) ? 'Confira o preço.' : '';
    if (erro) { $('admErr').textContent = erro; return false; }
    const s = sv[aberto];
    if (s.max !== b || s.reserva > b || s.reserva < a) s.reserva = b;
    Object.assign(s, { nome: n, cat: $('sCat').value.trim() || 'Serviços', min: a, max: b, preco: p === '' ? null : +p });
    return true;
  }
  function serv() {
    const cats = [...new Set(sv.map(s => s.cat).filter(Boolean))];
    body.innerHTML = `<p class="small" style="margin:0 0 12px">Crie, renomeie ou retire serviços. A mudança aparece para os clientes quando você salva.</p>` +
      sv.map((s, i) => i !== aberto ? `<button type="button" class="plsum" data-ab="${i}"><span><b>${esc(s.nome)}</b><span class="small">${esc(s.cat || 'Serviços')}, ${s.min} a ${s.max} min</span></span><span class="num" style="color:var(--brass2);font-weight:700">${s.preco != null ? money(s.preco) : ''}</span></button>` :
        `<div class="svcset">${F('sNome', 'Nome', s.nome, 'maxlength="40"')}${F('sCat', 'Categoria', s.cat, 'maxlength="24" list="cats"')}<datalist id="cats">${cats.map(c => `<option value="${esc(c)}">`).join('')}</datalist>
        <div class="tres">${F('sMin', 'Mínimo (min)', s.min, 'inputmode="numeric"')}${F('sMax', 'Máximo (min)', s.max, 'inputmode="numeric"')}${F('sPreco', 'Preço', s.preco != null ? String(s.preco).replace('.', ',') : '', 'inputmode="decimal"')}</div>
        <div class="two"><button type="button" class="btn ghost" data-sobe="${i}" ${i ? '' : 'disabled'}>Subir</button><button type="button" class="btn warn" data-tira="${i}">Retirar</button></div></div>`).join('') +
      `<button type="button" class="btn ghost full" id="sNovo">Adicionar serviço</button><p class="err" id="admErr" role="alert"></p><button type="button" class="btn full" id="sSalva">Salvar serviços</button>`;
  }
  function txt() {
    const t = info.textos || {};
    body.innerHTML = F('tTit', 'Título da tela de boas-vindas', t.titulo, 'maxlength="60" placeholder="Seu corte com hora marcada"') + F('tSub', 'Frase embaixo do título', t.sub, 'maxlength="140" placeholder="Escolha o serviço, o dia e o horário."') +
      F('tAv', 'Aviso no início do app (vazio não aparece)', t.aviso, 'maxlength="140" placeholder="Ex.: dia 25 não abrimos"') +
      `<div class="field"><label for="tDes">Serviço em destaque</label><select class="inp" id="tDes">${getShop().services.map(s => `<option value="${esc(s.id)}" ${(t.destaque || 'cabelo-barba') === s.id ? 'selected' : ''}>${esc(s.nome)}</option>`).join('')}</select></div>
      <p class="err" id="admErr" role="alert"></p><button type="button" class="btn full" id="tSalva">Salvar textos</button>`;
  }
  function ace() {
    body.innerHTML = `<p class="small" style="margin:0 0 12px">Contas do barbeiro. Se ele esquecer a senha, gere um link: com o mesmo usuário, a senha é trocada.</p>` +
      (info.usuarios.length ? info.usuarios.map(u => `<div class="wastate" style="margin-bottom:8px"><span><b>${esc(u.usuario)}</b><span class="small" style="display:block">${u.ativo ? (u.ultimo_acesso ? 'Entrou em ' + new Date(u.ultimo_acesso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : 'Nunca entrou') : 'Bloqueado'}</span></span><button type="button" class="chip" data-at="${esc(u.id)}" data-on="${u.ativo ? 0 : 1}">${u.ativo ? 'Bloquear' : 'Liberar'}</button></div>`).join('') : '<div class="closed" style="margin:0 0 12px">O barbeiro ainda não criou a conta dele.</div>') +
      `<button type="button" class="btn full" id="aLink" style="margin-top:8px">Gerar link de acesso</button><div id="aOut"></div><p class="err" id="admErr" role="alert"></p>`;
  }
  function wa() {
    const w = info.whats || {};
    body.innerHTML = `<p class="small" style="margin:0 0 12px">Evolution API que envia a confirmação e o lembrete. O QR code continua em Ajustes, WhatsApp.</p>` + F('wUrl', 'Endereço', w.url, 'inputmode="url"') + F('wIns', 'Instância', w.instancia) + F('wKey', 'Chave (vazio mantém a atual)', '', 'autocomplete="off"') +
      `<p class="err" id="admErr" role="alert"></p><button type="button" class="btn full" id="wSalva">Salvar conexão</button>` +
      `<div class="dc" style="margin-top:22px"><h3>Criar a conexão certa</h3><p style="margin:8px 0 14px">Cria uma instância nova no canal Baileys, que gera QR code e código, e já troca aqui no app. A chave geral é usada uma vez e não fica guardada.</p>` +
      F('wNova', 'Nome da instância nova', 'VASCONCELLOS-BARBEARIA', 'maxlength="40" autocapitalize="characters" autocorrect="off" spellcheck="false"') + F('wGeral', 'Chave geral da Evolution', '', 'type="password" autocomplete="off"') +
      `<p class="err" id="wErr" role="alert"></p><button type="button" class="btn full" id="wCria">Criar e conectar no app</button></div>`;
  }
  let copia = null;
  // conexão caiu no meio: espera e tenta de novo (zerar duas vezes dá no mesmo)
  const insiste = async (fn, a) => { for (let i = 0; ; i++) { try { return await rpc(fn, a); } catch (e) { if (i > 1 || !/Sem conexão/.test(e.message)) throw e; await new Promise(k => setTimeout(k, 1200)); } } };
  /* backup: o arquivo é preparado ao abrir a aba, porque o iPhone só abre o menu de salvar logo depois do toque */
  async function bkp() {
    body.innerHTML = '<p class="small">Preparando o backup…</p>';
    try { copia = await insiste('barb_adm_copia', { p_token: token() }); } catch (e) { body.innerHTML = `<p class="err">${esc(e.message)}</p>`; return; }
    if (tab !== 'bkp') return;
    copia.barbearia = getShop();
    const li = (t, l) => `<li><span>${t}</span><b class="num">${(l || []).length}</b></li>`;
    body.innerHTML = `<div class="dc"><h3>O que entra no backup</h3><ul class="dleg" style="border:0;margin-top:6px;padding:0">${li('Agendamentos e histórico', copia.agendamentos)}${li('Clientes cadastrados', copia.clientes)}${li('Clientes no plano mensal', copia.plano_mensal)}${li('Serviços e preços', copia.barbearia.services)}</ul></div>
      <p class="small" style="margin:14px 0">O arquivo tem nome e telefone dos clientes. Guarde em um lugar só seu.</p>
      <p class="err" id="admErr" role="alert"></p><button type="button" class="btn full" id="bFaz">Fazer backup</button>`;
  }
  async function guardaCopia() {
    const nome = `backup-barbearia-${todaySP()}.json`, txt = JSON.stringify(copia, null, 2), f = new File([txt], nome, { type: 'application/json' });
    // iPhone: abre o menu para salvar em Arquivos ou mandar para alguém
    if (ehIOS() && navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch (e) { if (e.name !== 'AbortError') toast('Não foi possível salvar o backup'); } return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = nome; document.body.append(a); a.click(); a.remove(); toast('Backup baixado');
  }
  async function zer() {
    body.innerHTML = '<p class="small">Contando o que existe hoje…</p>';
    try { copia = await rpc('barb_adm_copia', { p_token: token() }); } catch (e) { body.innerHTML = `<p class="err">${esc(e.message)}</p>`; return; }
    if (tab !== 'zer') return;
    const ag = (copia.agendamentos || []).length, cl = (copia.clientes || []).length, pl = (copia.plano_mensal || []).length;
    body.innerHTML = `<div class="dc"><h3>Zerar agendamentos</h3><p class="gr num">${ag}</p><p>${ag === 1 ? 'agendamento, contando' : 'agendamentos, contando'} o histórico e os números do Dashboard</p></div>
      <div class="dc"><h3>Continua como está</h3><p style="margin-top:8px">Preços, serviços, fotos, planos, horários, clientes, logo, textos, WhatsApp e acessos.</p></div>
      ${ag || cl || pl ? `${cl || pl ? `<label class="planbox" style="display:flex;gap:12px;align-items:center;margin:14px 0"><input type="checkbox" id="zCli" style="width:22px;height:22px;flex:none;accent-color:#f5b01b"><span>Apagar também os clientes de teste<small style="display:block;opacity:.7">${cl} na aba Clientes, ${pl} no plano mensal</small></span></label>` : ''}
      <p class="small" style="margin:14px 0">Não dá para desfazer.</p>${F('zPal', 'Digite ZERAR para liberar o botão', '', 'autocomplete="off" autocapitalize="characters" maxlength="10"')}
      <p class="err" id="admErr" role="alert"></p><button type="button" class="btn full" id="zVai" disabled style="--gold-grad:#c8402f;color:#fff">Zerar agendamentos</button>` : '<div class="closed">Já está zerado. Pronto para entregar.</div>'}`;
    if (!$('zPal')) return;
    const comCli = () => !!($('zCli') && $('zCli').checked);
    const conf = () => { $('zVai').disabled = $('zPal').value.trim().toUpperCase() !== 'ZERAR' || !(ag || comCli()); $('zVai').textContent = comCli() ? 'Zerar agendamentos e clientes' : 'Zerar agendamentos'; };
    $('zPal').oninput = conf; if ($('zCli')) $('zCli').onchange = conf;
  }
  const draw = () => ({ serv, txt, ace, wa, bkp, zer })[tab]();
  async function abre() {
    body.innerHTML = '<p class="small">Carregando…</p>';
    try { info = await rpc('barb_adm_info', { p_token: token() }); sv = JSON.parse(JSON.stringify(getShop().services)); aberto = -1; draw(); } catch (e) { body.innerHTML = `<p class="err">${esc(e.message)}</p>`; }
  }
  $('admnav').onclick = e => { const b = e.target.closest('[data-adm]'); if (!b || !info) return; tab = b.dataset.adm; $('admnav').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); };
  body.onclick = async e => {
    const b = e.target.closest('button'); if (!b) return; const D = b.dataset;
    try {
      if (D.ab) { if (lerServ()) { aberto = +D.ab; serv(); } }
      else if (D.sobe) { if (lerServ()) { const i = +D.sobe; [sv[i - 1], sv[i]] = [sv[i], sv[i - 1]]; aberto = i - 1; serv(); } }
      else if (D.tira) {
        if (sv.length < 2) throw new Error('Precisa ficar pelo menos um serviço.');
        if (!D.c) { D.c = 1; b.textContent = 'Toque de novo'; return; }
        sv.splice(+D.tira, 1); aberto = -1; serv();
      }
      else if (b.id === 'sNovo') { if (lerServ()) { sv.push({ id: 's' + Date.now().toString(36), cat: sv.length ? sv[sv.length - 1].cat : 'Serviços', nome: '', min: 40, max: 50, reserva: 50, preco: null }); aberto = sv.length - 1; serv(); $('sNome').focus(); } }
      else if (b.id === 'sSalva') {
        if (!lerServ()) return;
        const ids = new Set(sv.map(s => s.id));
        await saveShop({ services: sv, planos: (getShop().planos || []).map(p => ({ ...p, cobre: (p.cobre || []).filter(x => ids.has(x)) })) });
        sv = JSON.parse(JSON.stringify(getShop().services)); aberto = -1; serv(); toast('Serviços salvos');
      }
      else if (b.id === 'tSalva') { const t = { titulo: $('tTit').value.trim(), sub: $('tSub').value.trim(), aviso: $('tAv').value.trim(), destaque: $('tDes').value }; await rpc('barb_adm_textos', { p_token: token(), p_textos: t }); info.textos = t; toast('Textos salvos'); }
      else if (D.at) { await rpc('barb_adm_ativo', { p_token: token(), p_id: D.at, p_ativo: D.on === '1' }); info = await rpc('barb_adm_info', { p_token: token() }); ace(); toast(D.on === '1' ? 'Acesso liberado' : 'Acesso bloqueado'); }
      else if (b.id === 'aLink') {
        const r = await rpc('barb_adm_convite', { p_token: token() }), um = info.usuarios.length === 1 ? '&u=' + encodeURIComponent(info.usuarios[0].usuario) : '', u = new URL('bem-vindo.html#k=' + r.codigo + um, location.href).href, nb = getShop().barbeiro, msg = `Olá${nb ? ', ' + nb : ''}! 💈\n\nO app da *${getShop().name}* está pronto para você.\n\nToque no link, conheça o painel e crie a sua senha. O link é só seu, vale 7 dias e funciona uma vez:\n${u}`;
        $('aOut').innerHTML = `<div class="svcset" style="margin-top:12px"><p class="small" style="margin:0 0 8px">Vale por 7 dias e uma vez só. Mande apenas para o barbeiro.</p><p style="margin:0 0 12px;word-break:break-all;color:var(--brass2)">${esc(u)}</p><div class="two"><button type="button" class="btn" id="aCopia">Copiar</button><a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(msg)}">WhatsApp</a></div></div>`;
        $('aCopia').onclick = ev => { ev.stopPropagation(); navigator.clipboard.writeText(u).then(() => toast('Link copiado'), () => toast('Segure o link para copiar')); };
      }
      else if (b.id === 'wSalva') { await rpc('barb_adm_whats', { p_token: token(), p_url: $('wUrl').value, p_instancia: $('wIns').value, p_chave: $('wKey').value }); $('wKey').value = ''; $('admErr').textContent = ''; toast('Conexão salva'); }
      else if (b.id === 'wCria') {
        const g = $('wGeral').value.trim(), er = $('wErr'); er.textContent = ''; if (!g) { er.textContent = 'Cole a chave geral da Evolution.'; return; }
        b.disabled = true; b.textContent = 'Criando…';
        let d; try { d = await (await fetch(SB_URL + '/functions/v1/barb-evo-criar', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SB_KEY }, body: JSON.stringify({ token: token(), nome: $('wNova').value.trim(), chave: g }) })).json(); } catch (e) { d = { error: 'Sem conexão com a internet. Tente de novo.' }; }
        b.disabled = false; b.textContent = 'Criar e conectar no app';
        if (!d.ok) { er.textContent = d.error || 'Não foi possível criar.'; return; }
        info = await rpc('barb_adm_info', { p_token: token() }); toast('Instância criada. Agora conecte o número.');
        document.querySelector('nav [data-v=aj]').click(); document.querySelector('[data-go=whats]').click(); $('waRe').click();
      }
      else if (b.id === 'bFaz') await guardaCopia();
      else if (b.id === 'zVai') {
        const cli = !!($('zCli') && $('zCli').checked), txt = b.textContent; b.disabled = true; b.textContent = 'Apagando…';
        try {
          const r = await insiste('barb_adm_zerar', { p_token: token(), p_palavra: $('zPal').value, p_clientes: cli });
          toast(`Agenda zerada: ${r.agendamentos} agendamentos${cli ? ` e ${r.clientes} clientes` : ''} apagados`); await zer(); document.dispatchEvent(new Event('visibilitychange'));
        } catch (er) { b.disabled = false; b.textContent = txt; throw er; }
      }
    } catch (er) { falha(er); }
  };
  return abre;
};
