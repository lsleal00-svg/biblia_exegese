/* Bíblia & Exegese — Etapa 1 (Gênesis) */
(function () {
  'use strict';
  const D = window.DADOS;
  const $app = document.getElementById('app');
  const $modais = document.getElementById('modal-root');

  // ------------------------------------------------------------------ utilidades
  const h = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignorado */ } }
  };
  let toastTimer;
  function toast(msg, erro) {
    const t = document.getElementById('toast');
    t.textContent = msg; t.className = 'show' + (erro ? ' erro' : '');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.className = ''; }, erro ? 5200 : 2400);
  }
  async function copiar(texto) {
    try { await navigator.clipboard.writeText(texto); }
    catch (e) {
      const ta = document.createElement('textarea'); ta.value = texto; document.body.appendChild(ta);
      ta.select(); try { document.execCommand('copy'); } catch (e2) { /* nada */ } ta.remove();
    }
    toast('Copiado');
  }
  const I = {
    edit: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M14 6l4 4"/></svg>',
    del: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
    copy: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    left: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    right: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    baixar: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 20h14"/></svg>',
    out: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/></svg>',
    info: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
    pencil: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.5 4.5l4 4L8 20H4v-4z"/><path d="M13.5 6.5l4 4"/></svg>',
    eye: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    eyeOff: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18M10.6 5.1A10.4 10.4 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.9 8.4 2 12 2 12s3.6 7 10 7c1.8 0 3.4-.5 4.8-1.3"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>',
    tela: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h18M5 4v11h14V4M12 15v3M8 21l4-3 4 3"/></svg>',
    lista: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01"/></svg>',
    lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    gh: '<svg viewBox="0 0 24 24" aria-hidden="true" class="fill"><path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.6 2.4 1.1 3 .9.1-.7.4-1.1.6-1.4-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.8 1a9.6 9.6 0 0 1 5 0c1.9-1.3 2.8-1 2.8-1 .5 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.9-2.3 4.7-4.6 5 .4.3.7.9.7 1.9v2.8c0 .3.2.6.7.5A10 10 0 0 0 12 2z"/></svg>'
  };

  // ------------------------------------------------------------------ modal
  function modal({ titulo, corpo, botoes = [], largo = false, aoAbrir }) {
    const wrap = document.createElement('div');
    wrap.className = 'modal-fundo';
    wrap.innerHTML = `<div class="modal ${largo ? 'largo' : ''}" role="dialog" aria-modal="true" aria-label="${h(titulo)}">
      <div class="modal-cab"><h2>${h(titulo)}</h2><button class="icone fechar" data-fechar aria-label="Fechar">${I.x}</button></div>
      <div class="modal-corpo">${corpo}</div>
      ${botoes.length ? `<div class="modal-rodape">${botoes.map((b, i) => `<button class="btn ${b.classe || ''}" data-b="${i}">${h(b.texto)}</button>`).join('')}</div>` : ''}
    </div>`;
    const reduz = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    let fechando = false;
    const fechar = () => {
      if (fechando) return; fechando = true;
      document.removeEventListener('keydown', esc);
      if (window.gsap && !reduz) {
        gsap.to(wrap.querySelector('.modal'), { autoAlpha: 0, y: 8, scale: 0.98, duration: 0.16, ease: 'power2.in' });
        gsap.to(wrap, { autoAlpha: 0, duration: 0.18, onComplete: () => wrap.remove() });
      } else wrap.remove();
    };
    const esc = (e) => { if (e.key === 'Escape') fechar(); };
    document.addEventListener('keydown', esc);
    // só fecha ao tocar no fundo se o toque COMEÇOU no fundo: selecionar um texto e soltar o mouse
    // fora da caixa não pode fechar a janela
    let comecouNoFundo = false;
    wrap.addEventListener('pointerdown', (e) => { comecouNoFundo = e.target === wrap; });
    wrap.addEventListener('click', async (e) => {
      if ((e.target === wrap && comecouNoFundo) || e.target.closest('[data-fechar]')) return fechar();
      const b = e.target.closest('[data-b]');
      if (b) {
        const acao = botoes[+b.dataset.b].acao;
        if (!acao) return fechar();
        b.disabled = true;
        try { const r = await acao(wrap); if (r !== false) fechar(); }
        catch (err) { toast(err.message || 'Algo deu errado', true); }
        finally { b.disabled = false; }
      }
    });
    $modais.appendChild(wrap);
    if (window.gsap && !reduz) {
      gsap.fromTo(wrap, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2, ease: 'power2.out' });
      gsap.fromTo(wrap.querySelector('.modal'), { autoAlpha: 0, y: 14, scale: 0.97 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.32, ease: 'expo.out', clearProps: 'transform' });
    }
    if (aoAbrir) aoAbrir(wrap);
    const f = wrap.querySelector('[autofocus]'); if (f) setTimeout(() => f.focus(), 30);
    return { el: wrap, fechar };
  }
  function confirmar(texto, ok = 'Excluir') {
    return new Promise(res => {
      const m = modal({ titulo: 'Confirmar', corpo: `<p>${h(texto)}</p>`, botoes: [
        { texto: 'Cancelar', classe: 'sec', acao: () => res(false) },
        { texto: ok, classe: 'perigo', acao: () => res(true) }] });
      m.el.addEventListener('click', e => { if (e.target === m.el || e.target.closest('[data-fechar]')) res(false); });
    });
  }
  const valor = (el, sel) => (el.querySelector(sel).value || '').trim();

  // ------------------------------------------------------------------ estado
  const S = {
    user: null,
    livros: {},           // dados carregados (gn.json)
    traducoes: [], obras: [],
    celulas: new Map(),   // 'coluna|linha' -> linha
    citacoes: [], blocos: [], mapa: null, mapaNome: null, outrosMapas: [], fotos: [],
    pref: { tituloTexto: 'Texto Bíblico', recolhidas: [] },
    aba: store.get('aba') || 'ep',
    mostrarOriginais: store.get('originais') !== '0'
  };
  const LIVROS = [];
  CANON.forEach(d => d.grupos.forEach(g => g.livros.forEach(l => LIVROS.push({ ...l, divisao: d.id, testamento: d.testamento || 'at' }))));
  const livroPorArquivo = (a) => LIVROS.find(l => l.arquivo === a);

  // ------------------------------------------------------------------ referências bibliográficas
  function refComPagina(referencia, pagina) {
    const base = String(referencia || '').trim().replace(/[.\s]+$/, '');
    return pagina ? `${base}, p. ${String(pagina).trim()}.` : base + '.';
  }
  function textoCitacao(c, obra) {
    const ref = refComPagina(obra ? obra.referencia : '', c.pagina);
    return c.tipo === 'direta' ? `“${c.texto}”\n${ref}` : `${c.texto}\n${ref}`;
  }
  const obraPorId = (id) => S.obras.find(o => o.id === id);

  // ------------------------------------------------------------------ roteamento (#/gn/1/1)
  function rotaAtual() {
    const p = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    // versículo 0 = título do salmo
    if (p[0] && livroPorArquivo(p[0])) return { livro: p[0], cap: +p[1] || 0, ver: /^\d+$/.test(p[2] || '') ? +p[2] : null };
    return { livro: null };
  }
  const ir = (hash) => { if (location.hash !== hash) location.hash = hash; else render(); };
  window.addEventListener('hashchange', () => render());

  // ------------------------------------------------------------------ inicialização
  async function iniciar() {
    if (!D) {
      $app.innerHTML = `<div class="erro-geral"><h1>Não foi possível carregar o Supabase</h1><p>Verifique a conexão com a internet e recarregue a página.</p></div>`;
      return;
    }
    S.user = await D.sessao();
    D.aoMudarSessao(async (u) => {
      const antes = S.user && S.user.id;
      S.user = u;
      if ((u && u.id) !== antes) { if (u) await carregarGlobais(); render(); }
    });
    if (location.search.includes('code=') && D.modo === 'supabase') {
      history.replaceState(null, '', location.pathname + location.hash);
    }
    if (S.user) await carregarGlobais();
    render();
  }

  async function carregarGlobais() {
    try {
      const [t, o] = await Promise.all([
        D.listar('traducoes_usuario', {}, 'ordem'),
        D.listar('obras', {}, 'ordem')
      ]);
      S.traducoes = t; S.obras = o;
      try {
        const pr = await D.listar('preferencias', {}, null);
        if (pr[0] && pr[0].dados) S.pref = { ...S.pref, ...pr[0].dados };
      } catch (e) { /* tabela ainda não criada: usa o padrão */ }
    } catch (e) {
      toast('Erro ao ler seus dados: ' + e.message + ' — confira se o schema.sql foi executado no Supabase.', true);
    }
  }

  async function carregarLivro(arquivo) {
    if (S.livros[arquivo]) return S.livros[arquivo];
    const r = await fetch(`data/livros/${arquivo}.json`);
    if (!r.ok) throw new Error('Não foi possível carregar o livro.');
    S.livros[arquivo] = await r.json();
    return S.livros[arquivo];
  }

  // Cada versículo tem um mapa só. O mapa salvo com nome a partir do versículo é esse mesmo mapa: vista.salvo guarda o elo.
  // Nos registros antigos, sem o elo, vale o salvo mais recente; se os dois diferem, fica o do versículo,
  // a não ser que ele seja só uma versão anterior do salvo (todos os seus desenhos já estão lá).
  function mapaDoVerso(linha, salvos) {
    const ordem = salvos.slice().sort((a, b) => String(b.atualizado_em || b.criado_em || '').localeCompare(String(a.atualizado_em || a.criado_em || '')));
    const elo = linha && linha.vista && linha.vista.salvo, ligado = elo && ordem.find(m => m.id === elo);
    const nome = ligado || ordem[0] || null;
    let mapa = linha;
    if (nome && !ligado) {
      const ids = new Set((nome.elementos || []).map(e => e.id));
      if (((linha && linha.elementos) || []).every(e => ids.has(e.id))) mapa = { ...(linha || {}), vista: nome.vista, elementos: nome.elementos || [] };
    }
    return { mapa, mapaNome: nome, outrosMapas: ordem.filter(m => m !== nome).reverse() };
  }
  async function lerVersiculo(livro, cap, ver) {
    const f = { livro, capitulo: cap, versiculo: ver };
    const [cel, cit, blo] = await Promise.all([
      D.listar('celulas', f, null), D.listar('citacoes', f), D.listar('blocos', f, 'ordem')
    ]);
    const r = { celulas: new Map(cel.map(c => [c.coluna + '|' + c.linha, c])), citacoes: cit, blocos: blo, mapa: null, mapaNome: null, outrosMapas: [], fotos: [] };
    let linhaMapa = null, salvos = [];
    try { linhaMapa = (await D.listar('mapas', f, null))[0] || null; } catch (e) { /* sem mapa */ }
    try { salvos = await D.listar('mapas_salvos', f, null); } catch (e) { /* tabela ausente */ }
    Object.assign(r, mapaDoVerso(linhaMapa, salvos));
    try { r.fotos = await D.listar('fotos', f, 'ordem'); } catch (e) { /* sem fotos */ }
    return r;
  }
  async function carregarVersiculo(livro, cap, ver) { Object.assign(S, await lerVersiculo(livro, cap, ver)); }
  async function salvarPref() {
    try { await D.gravar('preferencias', { dados: S.pref }, []); }
    catch (e) { toast('Não foi possível salvar a preferência: ' + e.message, true); }
  }

  // ------------------------------------------------------------------ render geral
  async function render() {
    desmontarMapa();
    if (!S.user) return telaLogin();
    const r = rotaAtual();
    if (!r.livro) return telaEstante();
    const livro = livroPorArquivo(r.livro);
    if (!livro.ativo) { ir('#/'); return; }
    if (!r.cap || r.ver == null) { telaEstante(); return seletor(livro, r.cap); }
    return telaExegese(livro, r.cap, r.ver);
  }

  // ------------------------------------------------------------------ login
  function telaLogin() {
    $app.innerHTML = `
    <main class="login">
      <div class="login-cartao">
        <img src="img/logo-192.png" alt="" class="login-logo" width="132" height="132">
        <h1>Bíblia <span>&amp;</span> Exegese</h1>
        <p class="login-sub">Estudo do texto hebraico, da Septuaginta e das suas fontes, versículo a versículo.</p>
        <button class="btn github" id="btn-gh">${I.gh} Entrar com GitHub</button>
        <div class="ou"><span>ou com e-mail</span></div>
        <form id="form-login" class="form-login">
          <label>E-mail<input type="email" name="email" autocomplete="email" required></label>
          <label>Senha<input type="password" name="senha" autocomplete="current-password" minlength="6" required></label>
          <div class="login-acoes">
            <button class="btn" type="submit" data-acao="entrar">Entrar</button>
            <button class="btn sec" type="submit" data-acao="criar">Criar conta</button>
          </div>
        </form>
        <p class="login-msg" id="login-msg"></p>
        <button class="btn sec btn-instalar" type="button" data-acao="instalar">${I.baixar} Instalar no celular</button>
      </div>
      <p class="login-rodape">Texto em português: Bíblia Livre (BLIVRE) · CC BY 4.0</p>
    </main>`;
    const msg = (t, erro) => { const m = document.getElementById('login-msg'); m.textContent = t; m.classList.toggle('erro', !!erro); };
    document.getElementById('btn-gh').onclick = async () => {
      try { await D.entrarGithub(); } catch (e) { msg('GitHub: ' + e.message + '. Verifique se o provedor GitHub está ativado no Supabase.', true); }
    };
    let acao = 'entrar';
    document.querySelectorAll('#form-login [data-acao]').forEach(b => b.addEventListener('click', () => { acao = b.dataset.acao; }));
    document.getElementById('form-login').onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      try {
        if (acao === 'criar') {
          const logou = await D.criarConta(fd.get('email'), fd.get('senha'));
          if (!logou) msg('Conta criada. Confirme pelo link enviado ao seu e-mail e depois entre.');
        } else {
          await D.entrarEmail(fd.get('email'), fd.get('senha'));
        }
      } catch (err) { msg(traduzErro(err.message), true); }
    };
  }
  function traduzErro(m) {
    if (/Invalid login/i.test(m)) return 'E-mail ou senha incorretos.';
    if (/Email not confirmed/i.test(m)) return 'Confirme seu e-mail antes de entrar.';
    if (/already registered/i.test(m)) return 'Este e-mail já tem conta. Use "Entrar".';
    return m;
  }

  // diferenças de numeração entre a Bíblia Livre, o texto hebraico e a LXX
  function notaVersificacao(livro, v) {
    const base = notaVersificacaoBase(livro, v);
    // na LXX, Esdras e Neemias formam o livro de 2 Esdras (Neemias = capítulos 11 a 23)
    if ((livro.abrev === 'Ed' || livro.abrev === 'Ne') && v.gr && v.gr.length && !v.lxx_ref) {
      const [c, n] = (v.heb_ref && v.heb_ref !== '—' ? v.heb_ref : `${ctx.cap}:${ctx.ver}`).split(':').map(Number);
      return base + `<p class="nota-vers">Na LXX, ${livro.abrev === 'Ne' ? 'Neemias' : 'Esdras'} faz parte de 2 Esdras: aqui é 2 Esdras ${c + (livro.abrev === 'Ne' ? 10 : 0)}:${n}.</p>`;
    }
    return base;
  }
  function notaVersificacaoBase(livro, v) {
    const ab = h(livro.abrev);
    const lxx = v.lxx_ref ? v.lxx_ref.split('; ').map(r => `${ab} ${h(r)}`).join(' e ') : null;
    if (v.titulo) return `<p class="nota-vers">No texto hebraico, o título é ${ab} ${h(v.heb_ref)}${lxx ? `; na LXX (Rahlfs), ${lxx}` : ''}.</p>`;
    if (v.heb_ref === '—') return `<p class="nota-vers">Este versículo não está no texto hebraico (Códice de Leningrado).</p>`;
    if (v.heb_ref && !lxx) return `<p class="nota-vers">No texto hebraico e na LXX este versículo é ${ab} ${h(v.heb_ref)}.</p>`;
    if (v.heb_ref && lxx) return `<p class="nota-vers">No texto hebraico este versículo é ${ab} ${h(v.heb_ref)}; na LXX (Rahlfs), ${lxx}.</p>`;
    if (lxx) return `<p class="nota-vers">A LXX (Rahlfs) põe este trecho em outra ordem: aqui aparece ${lxx}.</p>`;
    if (!v.gr || !v.gr.length) return `<p class="nota-vers">A LXX (Rahlfs) não traz este versículo.</p>`;
    return '';
  }

  const maiuscula = (t) => t ? t.charAt(0).toUpperCase() + t.slice(1) : t;
  function notaVulgata(livro, v) {
    if (!ctx.dados.lex_la) return '';
    const ab = h(livro.abrev);
    const sl = livro.abrev === 'Sl' ? 'Nos Salmos, o latim é o Saltério iuxta Hebraeos (traduzido por Jerônimo do hebraico)' : '';
    if (!v.la || !v.la.length) return `<p class="nota-vers">${sl ? sl + '; ' : ''}${sl ? 'este' : 'Este'} versículo não está na Vulgata.</p>`;
    const ref = v.la_ref ? `na Vulgata, este versículo é ${ab} ${h(v.la_ref.replace(/; /g, ' e '))}` : '';
    if (!sl && !ref) return '';
    return `<p class="nota-vers">${sl}${sl && ref ? '; ' : ''}${!sl ? maiuscula(ref) : ref}.</p>`;
  }

  // ------------------------------------------------------------------ cabeçalho
  function cabecalho(extra = '') {
    const nome = S.user.user_metadata && (S.user.user_metadata.user_name || S.user.user_metadata.full_name) || S.user.email || '';
    return `<header class="topo">
      <a href="#/" class="marca"><img src="img/logo-64.png" alt="" width="38" height="38"><span>Bíblia <em>&amp;</em> Exegese</span></a>
      <div class="topo-meio">${extra}</div>
      <div class="topo-dir">
        <button class="icone claro" data-acao="instalar" title="Instalar no celular" aria-label="Instalar no celular">${I.baixar}</button>
        <button class="icone claro" data-acao="fontes" title="Fontes e licenças" aria-label="Fontes e licenças">${I.info}</button>
        <span class="usuario" title="${h(S.user.email || '')}">${h(nome)}${D.modo === 'demo' ? ' <small>(demonstração)</small>' : ''}</span>
        <button class="icone claro" data-acao="sair" title="Sair" aria-label="Sair">${I.out}</button>
      </div>
    </header>`;
  }
  function ligarCabecalho() {
    $app.querySelector('[data-acao="sair"]').onclick = async () => { await D.sair(); S.user = null; location.hash = ''; render(); };
    $app.querySelector('[data-acao="fontes"]').onclick = modalFontes;
  }

  // ------------------------------------------------------------------ estante
  function telaEstante() {
    const blocoLivro = (l, cor) => `
      <button class="livro cor-${cor} ${l.ativo ? '' : 'inativo'}" data-livro="${h(l.arquivo || '')}" ${l.ativo ? '' : 'aria-disabled="true"'} title="${h(l.nome)}${l.ativo ? '' : ' — em breve'}">
        <span class="livro-obj" aria-hidden="true">
          <span class="livro-folhas"></span>
          <span class="livro-capa"><span class="livro-moldura"><span class="livro-abrev${l.abrev.length > 2 ? ' longo' : ''}">${h(l.abrev)}</span><span class="livro-orn"></span></span></span>
          ${l.ativo ? '<span class="livro-fita"></span>' : `<span class="livro-cadeado">${I.lock}</span>`}
        </span>
        <span class="livro-nome">${h(l.nome)}</span>
        <span class="livro-heb" ${l.testamento === 'nt' ? 'lang="grc"' : 'lang="he" dir="rtl"'}>${h(l.heb)}</span>
      </button>`;
    const tes = store.get('testamento') === 'nt' ? 'nt' : 'at';
    const intro = tes === 'at'
      ? `<h1>Antigo Testamento</h1>
        <p>Na ordem da Bíblia Hebraica — Torá, Profetas e Escritos. Todos os livros do Antigo Testamento estão disponíveis.</p>`
      : `<h1>Novo Testamento</h1>
        <p>Na ordem das Bíblias tradicionais. Texto da Bíblia Livre com o grego koiné (Nestle-Aland 28) palavra por palavra.</p>`;
    $app.innerHTML = cabecalho() + `
    <main class="estante">
      <nav class="testamentos" role="tablist" aria-label="Testamento">
        <button role="tab" data-tes="at" aria-selected="${tes === 'at'}" class="${tes === 'at' ? 'ativa' : ''}">Antigo Testamento</button>
        <button role="tab" data-tes="nt" aria-selected="${tes === 'nt'}" class="${tes === 'nt' ? 'ativa' : ''}">Novo Testamento</button>
      </nav>
      <section class="estante-intro">${intro}<button class="btn btn-apresentar" data-acao="gerar">${I.tela}Gerar Apresentação</button></section>
      ${CANON.filter(d => (d.testamento || 'at') === tes).map(d => `
        <section class="divisao ${d.cor}">
          <header class="divisao-cab">
            <h2>${h(d.nome)} <span ${d.lang === 'grc' ? 'lang="grc"' : 'lang="he" dir="rtl"'}>${h(d.hebraico)}</span></h2>
            <p>${h(d.subtitulo)}</p>
          </header>
          ${d.grupos.map(g => `
            ${g.titulo ? `<h3 class="grupo-titulo">${h(g.titulo)}</h3>` : ''}
            <div class="prateleira">${g.livros.map(l => blocoLivro(l, g.cor || d.cor)).join('')}</div>
          `).join('')}
        </section>`).join('')}
    </main>`;
    ligarCabecalho();
    $app.querySelector('[data-acao="gerar"]').onclick = modalGerar;
    $app.querySelectorAll('[data-tes]').forEach(b => b.onclick = () => {
      if (b.dataset.tes === tes) return;
      store.set('testamento', b.dataset.tes); telaEstante();
      if (window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches && matchMedia('(hover: hover)').matches)
        gsap.from($app.querySelectorAll('.divisao'), { autoAlpha: 0, y: 10, duration: 0.3, stagger: 0.05, ease: 'power3.out', clearProps: 'all' });
    });
    $app.querySelectorAll('.livro').forEach(b => b.onclick = () => {
      const l = LIVROS.find(x => x.arquivo && x.arquivo === b.dataset.livro);
      if (!l) return toast(`${b.title.replace(' — em breve', '')}: disponível nas próximas etapas.`);
      seletor(l);
    });
  }

  // ------------------------------------------------------------------ seletor capítulo -> versículo
  async function seletor(livro, capInicial) {
    let dados;
    try { dados = await carregarLivro(livro.arquivo); } catch (e) { return toast(e.message, true); }
    const m = modal({ titulo: livro.nome, largo: true, corpo: '<div class="seletor"></div>' });
    const box = m.el.querySelector('.seletor');
    const caps = dados.capitulos;
    const mostrarCaps = () => {
      box.innerHTML = `<p class="seletor-passo">Escolha o <strong>capítulo</strong></p>
        <div class="grade">${caps.map((_, i) => `<button class="num" data-c="${i + 1}">${i + 1}</button>`).join('')}</div>`;
      box.querySelectorAll('[data-c]').forEach(b => b.onclick = () => mostrarVers(+b.dataset.c));
    };
    const mostrarVers = (c) => {
      box.innerHTML = `<p class="seletor-passo"><button class="link" data-voltar>${I.left} Capítulos</button>
        ${h(livro.nome)} ${c} — escolha o <strong>versículo</strong></p>
        <div class="grade">${dados.versiculos[`${c}:0`] ? '<button class="num num-titulo" data-v="0" title="Título do salmo">Título</button>' : ''}${Array.from({ length: caps[c - 1] }, (_, i) => `<button class="num" data-v="${i + 1}">${i + 1}</button>`).join('')}</div>`;
      box.querySelector('[data-voltar]').onclick = mostrarCaps;
      box.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { m.fechar(); ir(`#/${livro.arquivo}/${c}/${b.dataset.v}`); });
    };
    if (capInicial && caps[capInicial - 1]) mostrarVers(capInicial); else mostrarCaps();
  }

  // ------------------------------------------------------------------ exegese
  let ctx = null; // { livro, dados, cap, ver, v (versículo), sigla }
  // No AT cada linha da tabela é uma palavra hebraica (v.he); no NT, uma palavra grega (v.gr).
  const ehNT = () => !!(ctx && ctx.dados.testamento === 'nt');
  const linhas = () => (ehNT() ? ctx.v.gr : ctx.v.he) || [];
  const ptAuto = (r) => (ehNT() ? r[7] : r[8]) || '';
  const palavraOriginal = (r, extra = '') => ehNT()
    ? `<p class="ctx-gr"><span lang="grc">${h(r[0])}</span> <span class="tr">${h(r[1])}</span>${extra}</p>`
    : `<p class="ctx-he"><span lang="he" dir="rtl">${h(r[0])}</span> <span class="tr">${h(r[1])}</span>${extra}</p>`;
  async function telaExegese(livro, cap, ver) {
    $app.innerHTML = cabecalho() + `<main class="exegese"><div class="carregando">Carregando ${h(livro.nome)} ${cap}:${ver}…</div></main>`;
    ligarCabecalho();
    let dados;
    try { dados = await carregarLivro(livro.arquivo); } catch (e) { return toast(e.message, true); }
    const v = dados.versiculos[`${cap}:${ver}`];
    if (!v) { toast('Versículo não encontrado.', true); return ir(`#/${livro.arquivo}/${cap}`); }
    ctx = { livro, dados, cap, ver, v, sigla: livro.abrev };
    store.set('ultimo', location.hash);
    try { await carregarVersiculo(livro.abrev, cap, ver); }
    catch (e) { toast('Erro ao ler os dados do versículo: ' + e.message, true); }
    desenharExegese();
  }

  function vizinho(delta) {
    const { dados, cap, ver } = ctx;
    const inicio = (c) => dados.versiculos[`${c}:0`] ? 0 : 1;   // salmos com título começam no "versículo 0"
    let c = cap, v = ver + delta;
    if (v < inicio(c)) { c -= 1; if (c < 1) return null; v = dados.capitulos[c - 1]; }
    else if (v > dados.capitulos[c - 1]) { c += 1; if (c > dados.capitulos.length) return null; v = inicio(c); }
    return `#/${ctx.livro.arquivo}/${c}/${v}`;
  }

  function desenharExegese() {
    desmontarMapa();
    const { livro, cap, ver, v } = ctx;
    const ant = vizinho(-1), prox = vizinho(1);
    const nt = ehNT();
    const hebVerso = nt ? '' : v.he.map(r => r[0]).join(' ');
    const grVerso = v.gr.map(g => g[0]).join(' ');
    const laVerso = v.la && v.la.length ? maiuscula(v.la.map(x => x[0]).join(' ')) : '';
    $app.innerHTML = cabecalho() + `
    <main class="exegese">
      <div class="ref-barra">
        <a class="icone" ${ant ? `href="${ant}"` : 'aria-disabled="true"'} aria-label="Versículo anterior">${I.left}</a>
        <button class="ref-titulo" data-acao="trocar" title="Escolher capítulo e versículo">${h(livro.nome)} ${cap}${v.titulo ? ' — título' : ':' + ver}</button>
        <a class="icone" ${prox ? `href="${prox}"` : 'aria-disabled="true"'} aria-label="Próximo versículo">${I.right}</a>
      </div>
      <section class="verso">
        ${v.titulo ? '<p class="verso-pt verso-titulo">Título do salmo. <span class="dica">A Bíblia Livre não numera o título; no hebraico ele é o primeiro versículo.</span></p>'
          : `<p class="verso-pt">${h(v.pt)} <span class="sigla">BLIVRE</span></p>`}
        <div class="verso-originais ${S.mostrarOriginais ? '' : 'oculto'}">
          ${nt ? (grVerso ? `<p class="verso-gr" lang="grc">${h(grVerso)} <span class="sigla">NA28</span></p>` : '') +
            (laVerso ? `<p class="verso-la" lang="la">${h(laVerso)} <span class="sigla">VULG</span></p>` : '')
            : `<p class="verso-he" lang="he" dir="rtl">${h(hebVerso)}</p>
          <p class="verso-gr" lang="grc">${h(grVerso)} <span class="sigla">LXX</span></p>
          ${laVerso ? `<p class="verso-la" lang="la">${h(laVerso)} <span class="sigla">VULG</span></p>` : ''}`}
          ${(nt ? '' : notaVersificacao(livro, v)) + notaVulgata(livro, v)}
        </div>
        ${nt && !v.gr.length ? '<p class="nota-vers">Este versículo não está no texto grego da Nestle-Aland 28: a edição crítica o trata como acréscimo de manuscritos posteriores (ele aparece no Texto Majoritário e no Textus Receptus).</p>' : ''}
        ${nt && !v.gr.length && !laVerso ? '' : `<button class="link pequeno" data-acao="originais">${S.mostrarOriginais ? 'Ocultar' : 'Mostrar'} ${nt ? (ctx.dados.lex_la ? (v.gr.length ? 'grego e latim' : 'latim') : 'grego') : (ctx.dados.lex_la ? 'hebraico, grego e latim' : 'hebraico e grego')} do versículo</button>`}
        <div class="verso-acoes"><button class="btn btn-apresentar" data-acao="apresentar">${I.tela}Apresentar</button><button class="btn sec btn-apresentar" data-acao="visualizar">${I.lista}Visualizar</button></div>
      </section>
      <div class="tabela-moldura">
        <div class="rolagem-topo" id="rolagem-topo" aria-hidden="true"><div></div></div>
        <div class="tabela-rolagem" id="tabela-rolagem"><table class="tabela" id="tabela">${tabelaHTML()}</table></div>
      </div>
      <section class="inferior" id="inferior">${inferiorHTML()}</section>
    </main>`;
    ligarCabecalho();
    $app.querySelector('[data-acao="trocar"]').onclick = () => seletor(livro, cap);
    const bOrig = $app.querySelector('[data-acao="originais"]');
    if (bOrig) bOrig.onclick = () => {
      S.mostrarOriginais = !S.mostrarOriginais; store.set('originais', S.mostrarOriginais ? '1' : '0'); desenharExegese();
    };
    const bAp = $app.querySelector('[data-acao="apresentar"]'); bAp.onclick = () => apresentarVerso(bAp);
    const bVis = $app.querySelector('[data-acao="visualizar"]'); bVis.onclick = () => apresentarVerso(bVis, 'lista');
    ligarTabela(); ligarInferior();
    if (S.aba === 'mapa') montarMapa();
    if (S.aba === 'fotos') preencherFotos();
  }

  // ---------------------------------------------- colunas
  const obrasCat = (cat) => S.obras.filter(o => o.categoria === cat);
  function colunas() {
    const W = { texto: 100, he: 108, oc: 46, strong: 106, lxx: 106, obra: 104, vazio: 108, recolhida: 34, conc: 120 };
    const c = [{ k: 'pt', tipo: 'pt', titulo: S.pref.tituloTexto || 'Texto Bíblico', cor: 'amarelo', g: 'info', w: W.texto }];
    S.traducoes.forEach(t => c.push({ k: 'trad:' + t.id, tipo: 'trad', trad: t, titulo: t.nome, cor: 'amarelo2', g: 'info', w: W.texto }));
    const rec = (k) => (S.pref.recolhidas || []).includes(k);
    const add = (k, tipo, titulo, cor, w, g = 'info', extra = {}) => c.push(rec(k)
      ? { k, tipo: 'recolhida', alvo: tipo, titulo, cor, g, w: W.recolhida }
      : { k, tipo, titulo, cor, g, w, recolhivel: true, ...extra });
    if (ehNT()) {
      add('gk', 'gk', 'Grego', 'verde', W.he);
      if (!rec('gk')) c.push({ k: 'ocg', tipo: 'ocg', titulo: '', cor: 'verde', g: 'info', w: W.oc });
      add('sgk', 'sgk', 'Strong Grego', 'azul', W.strong);
      if (ctx.dados.lex_la) {
        add('la', 'la', 'Vulgata', 'vinho', W.lxx);
        add('lla', 'lla', 'Léxico Latino', 'vinho2', W.strong);
      }
    } else {
      add('he', 'he', 'Hebraico', 'verde', W.he);
      if (!rec('he')) c.push({ k: 'oc', tipo: 'oc', titulo: '', cor: 'verde', g: 'info', w: W.oc });
      add('she', 'she', 'Strong Hebraico', 'azul', W.strong);
      add('lxx', 'lxx', 'LXX', 'vermelho', W.lxx);
      add('sgr', 'sgr', 'Strong Grego', 'azul2', W.strong);
      if (ctx.dados.lex_la) {
        add('la', 'la', 'Vulgata', 'vinho', W.lxx);
        add('lla', 'lla', 'Léxico Latino', 'vinho2', W.strong);
      }
    }
    add('conc', 'conc', 'Referências', 'lilas', W.conc, 'conc');
    const dic = obrasCat('dicionario'), com = obrasCat('comentario');
    if (com.length) com.forEach(o => add('obra:' + o.id, 'obra', o.titulo, 'pessego', W.obra, 'com', { obra: o }));
    else c.push({ k: 'vazio-com', tipo: 'vazio', cat: 'comentario', titulo: '', cor: 'pessego', g: 'com', w: W.vazio });
    if (dic.length) dic.forEach(o => add('obra:' + o.id, 'obra', o.titulo, 'rosa', W.obra, 'dic', { obra: o }));
    else c.push({ k: 'vazio-dic', tipo: 'vazio', cat: 'dicionario', titulo: '', cor: 'rosa', g: 'dic', w: W.vazio });
    return c;
  }

  // ---------------------------------------------- dados derivados de cada linha
  const cel = (col, linha) => { const c = S.celulas.get(col + '|' + linha); return c ? c.valor : ''; };
  // traduções portuguesas de um número Strong (como a Bíblia Livre verte o termo no AT)
  const tradHe = (s) => { const e = s && ctx.dados.lex_he[s]; return e && e[4] ? e[4] : []; };
  const tradGr = (k) => { const e = k && ctx.dados.lex_gr[k]; return e && e[4] ? e[4] : []; };
  function gregoDaLinha(i) {
    const r = ctx.v.he[i];
    const idx = r[9];
    const todas = (r[7] || []).map(j => ctx.v.gr[j]);
    const g = idx >= 0 ? ctx.v.gr[idx] : null;
    return { g, idx, todas };
  }
  const chaveGrega = (g) => g[3] || ('L:' + g[2]);
  // Vulgata: palavras latinas de cada linha (AT: r[10] e a principal r[11]; NT: r[9] e r[10])
  const nomeTes = () => ehNT() ? 'NT' : 'AT';
  const lexLa = (l) => (ctx.dados.lex_la || {})[l];
  const tradLa = (l) => {
    const e = lexLa(l); if (!e) return [];
    const t = e[4] && e[4].length ? e[4] : e[5] || [];
    return e[2] === 'nome próprio' ? t.map(maiuscula) : t;
  };
  const lemaLa = (l) => { const e = lexLa(l); return e ? e[0] : String(l || '').replace(/^@/, ''); };
  function latimDaLinha(i) {
    const r = linhas()[i], la = ctx.v.la || [], o = ehNT() ? 9 : 10;
    const ids = r[o] || [], idx = r[o + 1] ?? -1;
    const todas = ids.map(j => la[j]).filter(Boolean);
    const p = idx >= 0 ? la[idx] : null;
    return { p, todas, idx, ids };
  }
  const citacoesCelula = (obraId, linha) => S.citacoes.filter(c => c.secao === 'celula' && c.obra_id === obraId && c.linha === linha);

  // ---------------------------------------------- tabela
  function tabelaHTML() {
    const cols = colunas();
    const conta = (g) => cols.filter(c => c.g === g).length;
    let html = '<colgroup>' + cols.map(c => `<col data-k="${h(c.k)}" style="width:${c.w}px">`).join('') + '</colgroup><thead>';
    // grupo com todas as colunas ocultas: o título some, para a faixa ficar estreita
    const fechado = (g) => cols.filter(c => c.g === g).every(c => c.tipo === 'recolhida');
    const gTit = (g, txt, extra = '') => fechado(g) ? `<span class="sr-only">${txt}</span>` : txt + extra;
    html += `<tr class="grupos">
      <th colspan="${conta('info')}" class="g-info">Informações gerais</th>
      <th colspan="${conta('conc')}" class="g-conc">${gTit('conc', 'Concordância')}</th>
      <th colspan="${conta('com')}" class="g-com">${gTit('com', 'Comentários', ` <button class="mais" data-acao="nova-obra" data-cat="comentario" title="Cadastrar comentário" aria-label="Cadastrar comentário">${I.plus}</button>`)}</th>
      <th colspan="${conta('dic')}" class="g-dic">${gTit('dic', 'Dicionários', ` <button class="mais" data-acao="nova-obra" data-cat="dicionario" title="Cadastrar dicionário ou léxico" aria-label="Cadastrar dicionário">${I.plus}</button>`)}</th>
    </tr><tr class="titulos">`;
    cols.forEach(c => {
      if (c.tipo === 'oc' || c.tipo === 'ocg') return;
      const span = (c.tipo === 'he' || c.tipo === 'gk') ? ' colspan="2"' : '';
      // (quando o hebraico está recolhido, a coluna de ocorrências some junto)
      let inner = h(c.titulo);
      if (c.recolhivel) inner = `<span class="th-titulo">${h(c.titulo)}</span><button class="olho" data-acao="recolher" data-k="${c.k}" title="Ocultar coluna" aria-label="Ocultar a coluna ${h(c.titulo)}">${I.eye}</button>`;
      if (c.tipo === 'recolhida') inner = `<button class="olho reabrir" data-acao="reabrir" data-k="${c.k}" title="Mostrar ${h(c.titulo)}" aria-label="Mostrar a coluna ${h(c.titulo)}">${I.eyeOff}<span class="th-vertical">${h(c.titulo)}</span></button>`;
      if (c.tipo === 'pt') inner = `<button class="th-btn th-pt" data-acao="renomear-pt" title="Toque para renomear a coluna">${h(c.titulo)}</button><button class="mais" data-acao="nova-trad" title="Adicionar uma tradução" aria-label="Adicionar tradução">${I.plus}</button>`;
      const olho = `<button class="olho" data-acao="recolher" data-k="${h(c.k)}" title="Ocultar coluna" aria-label="Ocultar a coluna ${h(c.titulo)}">${I.eye}</button>`;
      if (c.tipo === 'conc') inner = `<span class="th-titulo">Referências</span>${olho}`;
      if (c.tipo === 'trad') inner = `<button class="th-btn" data-acao="editar-trad" data-id="${h(c.trad.id)}" title="Renomear ou excluir">${h(c.titulo)}</button>`;
      if (c.tipo === 'obra') inner = `<button class="th-btn th-btn-olho" data-acao="editar-obra" data-id="${h(c.obra.id)}" title="${h(c.obra.referencia)}">${h(c.titulo)}</button>${olho}`;
      if (c.tipo === 'vazio') inner = `<button class="th-vazio" data-acao="nova-obra" data-cat="${c.cat}">${I.plus} ${c.cat === 'dicionario' ? 'Dicionário' : 'Comentário'}</button>`;
      html += `<th class="c-${c.cor}${c.tipo === 'recolhida' ? ' th-recolhida' : ''}" data-k="${h(c.k)}"${span}>${inner}</th>`;
    });
    html += '</tr></thead><tbody>';
    linhas().forEach((r, i) => {
      html += '<tr>';
      cols.forEach(c => { html += celulaHTML(c, r, i); });
      html += '</tr>';
    });
    if (!linhas().length) html += `<tr><td colspan="${cols.length}" class="cel-semtexto">Sem texto grego para este versículo na Nestle-Aland 28.</td></tr>`;
    html += '</tbody>';
    return html;
  }

  const ln = (txt, cls = '', attrs = '') => `<div class="ln ${cls}" ${attrs}>${txt}</div>`;
  function celulaHTML(c, r, i) {
    const td = (cls, conteudo, extra = '') => `<td class="${cls}" data-col="${h(c.k)}" data-linha="${i}" tabindex="0" ${extra}>${conteudo}</td>`;
    switch (c.tipo) {
      case 'pt': {
        const t = cel('pt', i) || ptAuto(r);
        return td('cel-texto cel-pt', ln(t ? h(t) : '<span class="vazio">—</span>'), `title="Toque para editar"`);
      }
      case 'recolhida':
        return `<td class="cel-recolhida c-${c.cor}" data-acao-td="reabrir" data-k="${h(c.k)}" aria-hidden="true"></td>`;
      case 'trad': {
        const t = cel(c.k, i);
        return td('cel-texto', ln(t ? h(t) : '<span class="vazio">—</span>'));
      }
      case 'he': {
        const raiz = r[3], rl = raiz && ctx.dados.lex_he[raiz];
        const sig = tradHe(raiz).join(', ');
        const raizTxt = raiz && rl
          ? `Raiz: <span lang="he" dir="rtl">${h(rl[0])}</span> ${h(rl[1])}${sig ? ' = ' + h(sig) : ''}`
          : '<span class="vazio">—</span>';
        return td('cel-he sub3', ln(h(r[0]), 'heb', 'lang="he" dir="rtl"') + ln(h(r[1]), 'tr') + ln(raizTxt, 'raiz quebra'));
      }
      case 'gk': {
        const sig = tradGr(r[2]).join(', ');
        return td('cel-he sub3', ln(h(r[0]), 'grc quebra', 'lang="grc"') + ln(h(r[1]), 'tr quebra') +
          ln(`Lema: <span lang="grc">${h(r[3])}</span>${sig ? ' = ' + h(sig) : ''}`, 'raiz quebra'));
      }
      case 'ocg':
        return td('cel-oc', `<span title="${r[5]} vez(es) em ${h(ctx.livro.nome)} / ${r[6]} no Novo Testamento"><b>${r[5]}</b><i>/${r[6]}</i></span>`);
      case 'sgk': {
        const sig = tradGr(r[2]).join(', ');
        return td('cel-strong sub2', ln(`<b class="num-strong">${h(r[2] || '—')}</b> ${h(sig)}`, 'quebra') + ln(h(r[4]), 'morf quebra'));
      }
      case 'oc':
        return td('cel-oc', `<span title="${r[5]} vez(es) em ${h(ctx.livro.nome)} / ${r[6]} no Antigo Testamento"><b>${r[5]}</b><i>/${r[6]}</i></span>`);
      case 'she': {
        const s = r[2], sig = tradHe(s).join(', ');
        return td('cel-strong sub2', ln(`<b class="num-strong">${h(s || '—')}</b> ${h(sig)}`, 'quebra') + ln(h(r[4]), 'morf quebra'));
      }
      case 'lxx': {
        const { g, todas } = gregoDaLinha(i);
        if (!g) return td('cel-gr', ln('<span class="vazio">—</span>'));
        const sig = tradGr(chaveGrega(g)).join(', ');
        return td('cel-gr sub3', ln(h(todas.map(x => x[0]).join(' ')), 'grc quebra', 'lang="grc"') +
          ln(h(todas.map(x => x[1]).join(' ')), 'tr quebra') +
          ln(`Lema: <span lang="grc">${h(g[2])}</span>${sig ? ' = ' + h(sig) : ''}`, 'raiz quebra'));
      }
      case 'sgr': {
        const { g } = gregoDaLinha(i);
        if (!g) return td('cel-strong', ln('<span class="vazio">—</span>'));
        const sig = tradGr(chaveGrega(g)).join(', ');
        return td('cel-strong sub2', ln(`<b class="num-strong">${h(g[3] || 's/ nº')}</b> ${h(sig)}`, 'quebra') + ln(h(g[4]), 'morf quebra'));
      }
      case 'la': {
        const { p, todas } = latimDaLinha(i);
        if (!p) return td('cel-gr', ln('<span class="vazio">—</span>'));
        const sig = tradLa(p[1]).join(', ');
        return td('cel-gr sub2', ln(h(todas.map(x => x[0]).join(' ')), 'quebra lat-orth', 'lang="la"') +
          ln(`Lema: <span lang="la" class="lat-orth">${h(lemaLa(p[1]))}</span>${sig ? ' = ' + h(sig) : ''}`, 'raiz quebra'));
      }
      case 'lla': {
        const { p } = latimDaLinha(i);
        if (!p) return td('cel-strong', ln('<span class="vazio">—</span>'));
        const e = lexLa(p[1]) || [];
        return td('cel-strong sub2', ln(`<b class="lat-orth" lang="la">${h(lemaLa(p[1]))}</b> ${h(tradLa(p[1]).join(', '))}`, 'quebra') +
          ln(h([e[1], e[2]].filter(Boolean).join(' · ')), 'morf quebra'));
      }
      case 'obra': {
        const cs = citacoesCelula(c.obra.id, i);
        if (!cs.length) return td('cel-obra', ln('<span class="mais-cel">+ citação</span>'));
        const p = cs[0];
        return td('cel-obra tem', ln(h(p.tipo === 'direta' ? `“${p.texto}”` : p.texto)) +
          ln(`p. ${h(p.pagina)}${cs.length > 1 ? ` · +${cs.length - 1}` : ''}`, 'morf'));
      }
      case 'conc': {
        const refs = concRefs(i);
        if (!refs.length) return td('cel-conc', ln('<span class="mais-cel">+ adicionar</span>'));
        return td('cel-conc tem', ln(h(refs.map(r => refCurta(r)).join('; ')), 'quebra'));
      }
      case 'vazio':
        return `<td class="cel-vazia"></td>`;
    }
    return '<td></td>';
  }

  function ajustarRolagem() {
    const t = document.getElementById('tabela'), box = document.getElementById('tabela-rolagem');
    const topo = document.getElementById('rolagem-topo');
    if (!t || !box || !topo) return;
    topo.firstElementChild.style.width = t.scrollWidth + 'px';
    topo.classList.toggle('oculto', t.scrollWidth <= box.clientWidth + 1);
    const r1 = t.querySelector('tr.grupos');
    if (r1) t.style.setProperty('--h1', r1.getBoundingClientRect().height + 'px');
  }
  window.addEventListener('resize', ajustarRolagem);
  function ligarTabela() {
    const box = document.getElementById('tabela-rolagem'), topo = document.getElementById('rolagem-topo');
    let sincronizando = false;
    const sync = (de, para) => () => { if (sincronizando) { sincronizando = false; return; } sincronizando = true; para.scrollLeft = de.scrollLeft; };
    box.addEventListener('scroll', sync(box, topo));
    topo.addEventListener('scroll', sync(topo, box));
    ajustarRolagem();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(ajustarRolagem);
    const t = document.getElementById('tabela');
    t.addEventListener('click', aoClicarTabela);
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
      t.addEventListener('mouseover', (e) => { const td = e.target.closest('td.cel-obra.tem'); if (td) dicaCitacao(td); else esconderDicaCit(); });
      t.addEventListener('mouseleave', esconderDicaCit);
      box.addEventListener('scroll', esconderDicaCit, { passive: true });
    }
    t.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('td[data-col]')) aoClicarTabela(e); });
  }
  function atualizarTabela() {
    const t = document.getElementById('tabela');
    if (t) t.innerHTML = tabelaHTML();
    ajustarRolagem();
  }
  function alternarColuna(k, recolher) {
    const t = document.getElementById('tabela');
    const antes = {};
    t.querySelectorAll('col[data-k]').forEach(c => { antes[c.dataset.k] = c.getBoundingClientRect().width; });
    const lista = new Set(S.pref.recolhidas || []);
    if (recolher) lista.add(k); else lista.delete(k);
    S.pref.recolhidas = [...lista];
    atualizarTabela();
    salvarPref();
    const reduz = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!window.gsap || reduz) return;
    const col = t.querySelector(`col[data-k="${k}"]`);
    if (col && antes[k]) gsap.fromTo(col, { width: antes[k] }, { width: col.style.width, duration: 0.34, ease: 'power3.out', onComplete: ajustarRolagem });
    if (!recolher) gsap.from(t.querySelectorAll(`td[data-col="${k}"], th[data-k="${k}"]`), { autoAlpha: 0, x: -6, duration: 0.3, ease: 'power3.out', stagger: 0.012, clearProps: 'all' });
  }
  function modalTituloTexto() {
    modal({
      titulo: 'Título da coluna',
      corpo: `<label class="campo">Título<input id="m-tit" value="${h(S.pref.tituloTexto || 'Texto Bíblico')}" maxlength="40" autofocus></label>
        <p class="dica">Ex.: Bíblia Livre, Tradução literal, Minha tradução.</p>`,
      botoes: [{ texto: 'Restaurar padrão', classe: 'sec esq', acao: async () => { S.pref.tituloTexto = 'Texto Bíblico'; atualizarTabela(); await salvarPref(); } },
        { texto: 'Cancelar', classe: 'sec' },
        { texto: 'Salvar', acao: async (el) => {
          const v = valor(el, '#m-tit'); if (!v) { toast('Escreva um título.', true); return false; }
          S.pref.tituloTexto = v; atualizarTabela(); await salvarPref();
        } }]
    });
  }
  function aoClicarTabela(e) {
    esconderDicaCit();
    const b = e.target.closest('[data-acao]');
    if (b) {
      const a = b.dataset.acao;
      if (a === 'nova-trad') return modalTraducao();
      if (a === 'editar-trad') return modalTraducao(S.traducoes.find(x => x.id === b.dataset.id));
      if (a === 'nova-obra') return modalObraColuna(b.dataset.cat);
      if (a === 'editar-obra') return modalObraColuna(null, obraPorId(b.dataset.id));
      if (a === 'editar-pt') return modalTextoCelula('pt', +b.dataset.linha);
      if (a === 'renomear-pt') return modalTituloTexto();
      if (a === 'recolher' || a === 'reabrir') return alternarColuna(b.dataset.k, a === 'recolher');
      return;
    }
    const tr = e.target.closest('td[data-acao-td="reabrir"]');
    if (tr) return alternarColuna(tr.dataset.k, false);
    const td = e.target.closest('td[data-col]');
    if (!td) return;
    const col = td.dataset.col, i = +td.dataset.linha;
    if (col === 'pt' || col.startsWith('trad:')) return modalTextoCelula(col, i);
    if (col === 'he' || col === 'oc') return modalHebraico(i);
    if (col === 'gk' || col === 'ocg') return modalGregoNT(i);
    if (col === 'sgk') return modalStrongGrNT(i);
    if (col === 'she') return modalStrongHe(i);
    if (col === 'lxx') return modalLxx(i);
    if (col === 'sgr') return modalStrongGr(i);
    if (col === 'la') return modalVulgata(i);
    if (col === 'lla') return modalLexLatino(i);
    if (col === 'conc') return modalConcordancia(i);
    if (col.startsWith('obra:')) return modalCitacoesCelula(obraPorId(col.slice(5)), i);
  }

  const refAtual = () => ({ livro: ctx.sigla, capitulo: ctx.cap, versiculo: ctx.ver });

  // ---------------------------------------------- concordância (referências cruzadas por linha)
  // Cada linha guarda uma lista como ["Gn|2|4", "Is|7|14-16"] na célula 'conc'.
  const livroPorAbrev = (ab) => LIVROS.find(l => l.abrev === ab);
  const ORDEM_BIBLIA = [...(window.ORDEM_AT || []), ...(window.ORDEM_NT || [])];
  const ordemLivro = (ab) => { const i = ORDEM_BIBLIA.indexOf(ab); return i < 0 ? 999 : i; };
  function concRefs(i) {
    let v = cel('conc', i);
    try { v = v ? JSON.parse(v) : []; } catch (e) { v = []; }
    return (Array.isArray(v) ? v : []).map(x => { const [l, c, vs] = String(x).split('|'); return { l, c: +c, v: vs }; })
      .filter(r => r.l && r.c && r.v);
  }
  const vIni = (r) => parseInt(r.v, 10) || 0;
  const ordenarRefs = (rs) => rs.sort((a, b) => ordemLivro(a.l) - ordemLivro(b.l) || a.c - b.c || vIni(a) - vIni(b));
  const refCurta = (r) => `${r.l} ${r.c}:${r.v}`;
  const refLonga = (r) => `${(livroPorAbrev(r.l) || { nome: r.l }).nome} ${r.c}:${r.v}`;
  // textos leves (só o português) de cada livro: data/texto/<arquivo>.json
  const textos = {};
  function carregarTexto(arquivo) {
    // primeiro o arquivo leve (data/texto); se ele não estiver no site, usa o arquivo completo do livro
    const doLivro = () => carregarLivro(arquivo).then(d => ({
      capitulos: d.capitulos, v: Object.fromEntries(Object.entries(d.versiculos).map(([k, x]) => [k, x.pt]))
    }));
    if (!textos[arquivo]) textos[arquivo] = fetch(`data/texto/${arquivo}.json`)
      .then(r => { if (!r.ok) throw new Error('sem texto leve'); return r.json(); })
      .catch(doLivro)
      .catch(e => { delete textos[arquivo]; throw e; });
    return textos[arquivo];
  }
  function versosDaRef(r) {
    const [a, b] = String(r.v).split('-').map(n => parseInt(n, 10));
    const out = []; for (let x = a; x <= (b || a); x++) out.push(x);
    return out;
  }
  async function textoDaRef(r) {
    const l = livroPorAbrev(r.l);
    if (!l || !l.ativo || !l.arquivo) return { aviso: `O texto de ${l ? l.nome : r.l} ainda não foi colocado no aplicativo.` };
    try {
      const t = await carregarTexto(l.arquivo);
      const partes = versosDaRef(r).map(x => t.v[`${r.c}:${x}`]).filter(Boolean);
      if (!partes.length) return { aviso: `${refLonga(r)} não existe na Bíblia Livre.` };
      return { texto: partes.join(' ') };
    } catch (e) { return { aviso: `Não foi possível carregar o texto de ${l.nome}. Confira se data/livros/${l.arquivo}.json está no site.` }; }
  }
  function modalConcordancia(i) {
    const r0 = linhas()[i];
    const ops = (lista) => (lista || []).map(ab => { const l = livroPorAbrev(ab); return l ? `<option value="${h(ab)}">${h(l.nome)}</option>` : ''; }).join('');
    const opcoes = `<optgroup label="Antigo Testamento">${ops(window.ORDEM_AT)}</optgroup><optgroup label="Novo Testamento">${ops(window.ORDEM_NT)}</optgroup>`;
    modal({
      titulo: `Concordância — palavra ${i + 1}`,
      largo: true,
      corpo: `${palavraOriginal(r0, ` <span class="dica">${h(cel('pt', i) || ptAuto(r0))}</span>`)}
        <form class="conc-form" id="conc-form" autocomplete="off">
          <label class="campo">Livro<select id="cf-livro" required><option value="">Escolha o livro…</option>${opcoes}</select></label>
          <label class="campo curto">Capítulo<input id="cf-cap" type="number" min="1" inputmode="numeric" required></label>
          <label class="campo curto">Versículo<input id="cf-ver" inputmode="numeric" placeholder="4 ou 4-6" required></label>
          <button class="btn" type="submit">Salvar</button>
        </form>
        <p class="conc-msg" id="conc-msg" role="status"></p>
        <div class="conc-caixa" id="conc-lista" aria-live="polite"></div>`,
      aoAbrir: (el) => {
        const lista = el.querySelector('#conc-lista'), msg = el.querySelector('#conc-msg');
        const aviso = (t, erro) => { msg.textContent = t; msg.classList.toggle('erro', !!erro); };
        async function desenhar() {
          const rs = ordenarRefs(concRefs(i));
          if (!rs.length) { lista.innerHTML = '<p class="vazio">Nenhum verso nesta linha ainda. Adicione acima.</p>'; return; }
          lista.innerHTML = rs.map(r => `<article class="conc-item" data-ref="${h(r.l + '|' + r.c + '|' + r.v)}">
              <header><b>${h(refLonga(r))}</b><button type="button" class="icone" data-rm title="Remover" aria-label="Remover ${h(refLonga(r))}">${I.del}</button></header>
              <p class="conc-texto"><span class="vazio">carregando…</span></p></article>`).join('');
          for (const r of rs) {
            const t = await textoDaRef(r);
            const p = lista.querySelector(`[data-ref="${CSS.escape(r.l + '|' + r.c + '|' + r.v)}"] .conc-texto`);
            if (p) p.innerHTML = t.texto ? h(t.texto) : `<span class="conc-aviso">${h(t.aviso)}</span>`;
          }
        }
        async function gravar(rs) {
          await salvarCelula('conc', i, rs.length ? JSON.stringify(ordenarRefs(rs).map(r => `${r.l}|${r.c}|${r.v}`)) : '');
        }
        el.querySelector('#conc-form').onsubmit = async (e) => {
          e.preventDefault();
          const l = el.querySelector('#cf-livro').value, c = parseInt(el.querySelector('#cf-cap').value, 10);
          const v = el.querySelector('#cf-ver').value.replace(/\s/g, '').replace(/[–—]/g, '-');
          if (!l || !c || !/^\d+(-\d+)?$/.test(v)) return aviso('Preencha o livro, o capítulo e o versículo (ex.: 4 ou 4-6).', true);
          const [va, vb] = v.split('-').map(Number);
          if (vb && vb <= va) return aviso('No intervalo, o segundo versículo deve ser maior que o primeiro.', true);
          const livro = livroPorAbrev(l);
          if (livro && livro.ativo && livro.arquivo) {
            try {
              const t = await carregarTexto(livro.arquivo);
              if (!t.capitulos[c - 1]) return aviso(`${livro.nome} tem ${t.capitulos.length} capítulos.`, true);
              if ((vb || va) > t.capitulos[c - 1]) return aviso(`${livro.nome} ${c} tem ${t.capitulos[c - 1]} versículos.`, true);
            } catch (err) { /* sem conexão: aceita assim mesmo */ }
          }
          const rs = concRefs(i);
          const nova = { l, c, v };
          if (rs.some(r => r.l === l && r.c === c && r.v === v)) return aviso(`${refLonga(nova)} já está na lista.`, true);
          rs.push(nova);
          try { await gravar(rs); } catch (err) { return aviso('Não foi possível salvar: ' + err.message, true); }
          aviso(`${refLonga(nova)} salvo.`);
          el.querySelector('#conc-form').reset();
          el.querySelector('#cf-livro').focus();
          desenhar();
        };
        lista.addEventListener('click', async (e) => {
          const b = e.target.closest('[data-rm]'); if (!b) return;
          const ref = b.closest('[data-ref]').dataset.ref;
          const rs = concRefs(i).filter(r => `${r.l}|${r.c}|${r.v}` !== ref);
          try { await gravar(rs); } catch (err) { return aviso('Não foi possível remover: ' + err.message, true); }
          aviso('Verso removido.');
          desenhar();
        });
        desenhar();
      },
      botoes: [{ texto: 'Fechar' }]
    });
  }

  // ---------------------------------------------- citação completa ao passar o mouse
  let $dicaCit = null;
  function dicaCitacao(td) {
    const obra = obraPorId(td.dataset.col.slice(5)), i = +td.dataset.linha;
    const cs = citacoesCelula(obra.id, i);
    if (!cs.length) return esconderDicaCit();
    if (!$dicaCit) { $dicaCit = document.createElement('div'); $dicaCit.className = 'dica-cit'; $dicaCit.setAttribute('role', 'tooltip'); document.body.appendChild($dicaCit); }
    $dicaCit.innerHTML = `<p class="dica-cit-obra">${h(obra.titulo)}</p>` + cs.map(c => `<div class="dica-cit-item">
        <p class="cit-texto">${c.tipo === 'direta' ? `“${h(c.texto)}”` : h(c.texto)}</p>
        <p class="cit-ref">${h(refComPagina(obra.referencia, c.pagina))}</p></div>`).join('');
    const r = td.getBoundingClientRect();
    $dicaCit.classList.add('visivel');
    const w = Math.min(420, innerWidth - 24);
    $dicaCit.style.width = w + 'px';
    let x = r.left + r.width / 2 - w / 2; x = Math.max(12, Math.min(x, innerWidth - w - 12));
    const hgt = $dicaCit.offsetHeight;
    let y = r.bottom + 8; if (y + hgt > innerHeight - 12) y = Math.max(12, r.top - hgt - 8);
    $dicaCit.style.left = x + 'px'; $dicaCit.style.top = y + 'px';
  }
  function esconderDicaCit() { if ($dicaCit) $dicaCit.classList.remove('visivel'); }

  // ---------------------------------------------- modais das células
  function chipsVerso() {
    const palavras = ctx.v.pt.split(/\s+/).map(w => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')).filter(Boolean);
    return `<div class="chips" aria-label="Palavras do versículo">${palavras.map(w => `<button type="button" class="chip" data-w="${h(w)}">${h(w)}</button>`).join('')}</div>`;
  }

  function modalTextoCelula(col, i) {
    const r = linhas()[i];
    const ehPt = col === 'pt';
    const nomeCol = ehPt ? (S.pref.tituloTexto || 'Texto Bíblico') : (S.traducoes.find(t => 'trad:' + t.id === col) || {}).nome;
    const proprio = cel(col, i);
    const atual = proprio || (ehPt ? ptAuto(r) : '');
    modal({
      titulo: `${nomeCol} — palavra ${i + 1}`,
      corpo: `${palavraOriginal(r)}
        ${ehPt && !proprio && ptAuto(r) ? '<p class="dica">Correspondência automática com a Bíblia Livre. Você pode corrigir.</p>' : ''}
        <label class="campo">Texto<textarea id="m-txt" rows="3" autofocus>${h(atual)}</textarea></label>
        <p class="dica">Toque nas palavras da Bíblia Livre para inserir:</p>${chipsVerso()}`,
      aoAbrir: (el) => el.querySelectorAll('.chip').forEach(c => c.onclick = () => {
        const ta = el.querySelector('#m-txt'); ta.value = (ta.value.trim() ? ta.value.trim() + ' ' : '') + c.dataset.w; ta.focus();
      }),
      botoes: [
        ...(ehPt && proprio ? [{ texto: 'Voltar ao automático', classe: 'sec esq', acao: () => salvarCelula(col, i, '') }] : []),
        { texto: 'Cancelar', classe: 'sec' },
        { texto: 'Salvar', acao: async (el) => { await salvarCelula(col, i, valor(el, '#m-txt')); } }]
    });
  }
  async function salvarCelula(col, i, val) {
    const linha = await D.gravar('celulas', { ...refAtual(), coluna: col, linha: i, valor: val }, ['livro', 'capitulo', 'versiculo', 'coluna', 'linha']);
    S.celulas.set(col + '|' + i, linha);
    atualizarTabela();
  }

  const listaTrad = (lst) => lst.length
    ? `<p class="trad-lista">${lst.map(x => `<span>${h(x)}</span>`).join('')}</p>`
    : '<p class="vazio">Sem traduções frequentes registradas.</p>';
  const notaTrad = '<p class="dica">Significados do léxico de Strong em português, mais as traduções frequentes da Bíblia Livre no Antigo Testamento.</p>';
  const verbeteEN = (e) => e && (e[2] || e[3]) ? `<details class="verbete"><summary>Verbete original de Strong (1890), em inglês</summary>
      <p><b>Definição:</b> ${h(e[2])}</p><p><b>Como a KJV traduziu:</b> ${h(e[3])}</p></details>` : '';

  function modalHebraico(i) {
    const r = ctx.v.he[i], L = ctx.dados.lex_he;
    const e = L[r[2]], raiz = r[3], er = raiz && L[raiz];
    modal({
      titulo: `Hebraico — palavra ${i + 1}`,
      corpo: `<div class="det-he">
          <p class="grande-he" lang="he" dir="rtl">${h(r[0])}</p>
          <p class="tr grande-tr">${h(r[1])}</p>
          <dl class="ficha">
            <dt>Morfologia</dt><dd>${h(r[4])}</dd>
            <dt>Lema (Strong)</dt><dd>${e ? `<span lang="he" dir="rtl">${h(e[0])}</span> ${h(e[1])} · ${h(r[2])}` : h(r[2])}</dd>
            <dt>Ocorrências</dt><dd>${r[5]} em ${h(ctx.livro.nome)} · ${r[6]} no Antigo Testamento</dd>
            ${er ? `<dt>Raiz</dt><dd><span lang="he" dir="rtl">${h(er[0])}</span> ${h(er[1])} · ${h(raiz)}${raiz === r[2] ? ' (raiz primitiva)' : ''}</dd>` : ''}
          </dl>
          ${er ? `<h3 class="sub">Traduções possíveis da raiz</h3>${listaTrad(tradHe(raiz))}${notaTrad}` : ''}
          ${verbeteEN(er && raiz !== r[2] ? er : e)}
        </div>`,
      botoes: [{ texto: 'Fechar' }]
    });
  }

  function modalStrongHe(i) {
    const r = ctx.v.he[i], e = ctx.dados.lex_he[r[2]];
    if (!r[2]) return toast('Palavra sem número Strong.');
    modal({
      titulo: `Strong ${r[2]}`,
      corpo: `<p class="ctx-he"><span lang="he" dir="rtl">${h(e ? e[0] : r[0])}</span> <span class="tr">${h(e ? e[1] : r[1])}</span></p>
        <dl class="ficha"><dt>Nesta ocorrência</dt><dd><span lang="he" dir="rtl">${h(r[0])}</span> — ${h(r[4])}</dd></dl>
        <h3 class="sub">Traduções</h3>${listaTrad(tradHe(r[2]))}${notaTrad}
        ${verbeteEN(e)}`,
      botoes: [{ texto: 'Fechar' }]
    });
  }

  function modalLxx(i) {
    const r = ctx.v.he[i];
    const { idx, todas } = gregoDaLinha(i);
    const marcadas = new Set(r[7] || []);
    modal({
      titulo: `Septuaginta — palavra ${i + 1}`,
      largo: true,
      corpo: `<p class="ctx-he"><span lang="he" dir="rtl">${h(r[0])}</span> <span class="tr">${h(r[1])}</span></p>
        ${todas.length ? `<p class="grande-gr" lang="grc">${h(todas.map(x => x[0]).join(' '))}</p>
          <dl class="ficha lxx-ficha">${(r[7] || []).map(j => { const g = ctx.v.gr[j]; const t = tradGr(chaveGrega(g));
            return `<dt lang="grc" class="${j === idx ? 'principal' : ''}">${h(g[0])}</dt><dd><i>${h(g[1])}</i> · lema <span lang="grc">${h(g[2])}</span>${g[3] ? ' · ' + h(g[3]) : ''}<br>${h(g[4])}${t.length ? `<br><span class="trad-mini">${h(t.join(', '))}</span>` : ''}</dd>`; }).join('')}</dl>`
          : '<p class="vazio">A LXX não traz palavra correspondente a este termo neste versículo.</p>'}
        <h3 class="sub">Versículo na LXX (Rahlfs)</h3>
        <p class="verso-lxx" lang="grc">${ctx.v.gr.map((g, j) => `<span class="${marcadas.has(j) ? 'marcada' : ''}">${h(g[0])}</span>`).join(' ')}</p>`,
      botoes: [{ texto: 'Fechar' }]
    });
  }

  function modalStrongGr(i) {
    const { g } = gregoDaLinha(i);
    if (!g) return modalLxx(i);
    const chave = chaveGrega(g), e = ctx.dados.lex_gr[chave];
    modal({
      titulo: g[3] ? `Strong ${g[3]}` : `Lema ${g[2]}`,
      corpo: `<p class="ctx-gr" lang="grc">${h(g[2])} <span class="tr">${h(e ? e[1] : '')}</span></p>
        <dl class="ficha"><dt>Nesta ocorrência</dt><dd><span lang="grc">${h(g[0])}</span> (${h(g[1])}) — ${h(g[4])}</dd></dl>
        <h3 class="sub">Traduções</h3>${listaTrad(tradGr(chave))}
        <p class="dica">Significados do léxico de Strong em português (quando o termo tem número Strong).</p>
        ${verbeteEN(e)}`,
      botoes: [{ texto: 'Fechar' }]
    });
  }

  // ---------------------------------------------- Vulgata (AT)
  const notaLa = '<p class="dica">Significados do Lewis & Short em português, mais as traduções da Bíblia Livre que correspondem a este termo no mesmo Testamento.</p>';
  const listaLa = (l) => {
    const e = lexLa(l) || [], np = e[2] === 'nome próprio', base = e[4] || [],
      bl = (e[5] || []).map(x => np ? maiuscula(x) : x).filter(x => !base.includes(x));
    return listaTrad(base.length ? base : bl) + (base.length && bl.length ? `<h3 class="sub">Na Bíblia Livre</h3>${listaTrad(bl)}` : '');
  };
  const verbeteLS = (e) => e && e[3] ? `<details class="verbete"><summary>Verbete de Lewis & Short (1879), em inglês</summary>
      <p><b>${h(e[0])}</b>${e[1] ? ', ' + h(e[1]) : ''}${e[2] ? ' — ' + h(e[2]) : ''}</p><p>${h(e[3])}</p></details>` : '';
  const ENCL = { que: '+ -que (“e”)', ne: '+ -ne (pergunta)', ve: '+ -ve (“ou”)' };
  function fichaLatina(x, principal) {
    const e = lexLa(x[1]) || [];
    return `<dt lang="la" class="lat-orth${principal ? ' principal' : ''}">${h(x[0])}</dt><dd>lema <span lang="la" class="lat-orth">${h(lemaLa(x[1]))}</span>${e[2] ? ' · ' + h(e[2]) : ''}${x[2] ? ' ' + h(ENCL[x[2]] || '') : ''}
      <br>${x[3]} em ${h(ctx.livro.nome)} · ${x[4]} no ${nomeTes()}${tradLa(x[1]).length ? `<br><span class="trad-mini">${h(tradLa(x[1]).join(', '))}</span>` : ''}</dd>`;
  }
  function modalVulgata(i) {
    const r = linhas()[i], la = ctx.v.la || [];
    const { p, todas, idx, ids } = latimDaLinha(i);
    const marcadas = new Set(ids);
    modal({
      titulo: `Vulgata — palavra ${i + 1}`, largo: true,
      corpo: `${palavraOriginal(r)}
        ${todas.length ? `<p class="grande-la" lang="la">${h(todas.map(x => x[0]).join(' '))}</p>
          <dl class="ficha lxx-ficha">${ids.map(j => fichaLatina(la[j], j === idx)).join('')}</dl>
          ${p ? `<h3 class="sub">Significados de <span lang="la" class="lat-orth">${h(lemaLa(p[1]))}</span></h3>${listaLa(p[1])}${notaLa}${verbeteLS(lexLa(p[1]))}` : ''}`
          : '<p class="vazio">A Vulgata não traz palavra correspondente a este termo neste versículo.</p>'}
        <h3 class="sub">Versículo na Vulgata${ctx.livro.abrev === 'Sl' ? ' (Saltério iuxta Hebraeos)' : ''}</h3>
        <p class="verso-lxx verso-lat-lista" lang="la">${la.map((x, j) => `<span class="lat-orth ${marcadas.has(j) ? 'marcada' : ''}">${h(x[0])}</span>`).join(' ')}</p>`,
      botoes: [{ texto: 'Fechar' }]
    });
  }
  function modalLexLatino(i) {
    const { p } = latimDaLinha(i);
    if (!p) return modalVulgata(i);
    const e = lexLa(p[1]) || [];
    modal({
      titulo: `Léxico latino — ${lemaLa(p[1])}`,
      corpo: `<p class="ctx-la" lang="la">${h(lemaLa(p[1]))}${e[1] ? ` <span class="tr">${h(e[1])}</span>` : ''}</p>
        <dl class="ficha">${e[2] ? `<dt>Classe</dt><dd>${h(e[2])}</dd>` : ''}
          <dt>Nesta ocorrência</dt><dd><span lang="la" class="lat-orth">${h(p[0])}</span>${p[2] ? ' ' + h(ENCL[p[2]] || '') : ''}</dd>
          <dt>Ocorrências</dt><dd>${p[3]} em ${h(ctx.livro.nome)} · ${p[4]} no ${ehNT() ? 'Novo' : 'Antigo'} Testamento</dd></dl>
        <h3 class="sub">Significados</h3>${listaLa(p[1])}${notaLa}
        ${verbeteLS(e)}`,
      botoes: [{ texto: 'Fechar' }]
    });
  }

  // ---------------------------------------------- Novo Testamento: grego koiné (NA28)
  const notaTradNT = '<p class="dica">Significados do léxico de Strong em português, mais as traduções frequentes da Bíblia Livre no Novo Testamento.</p>';
  const listaTradNT = (e) => {
    const base = (e && e[4]) || [], bl = ((e && e[5]) || []).filter(x => !base.includes(x));
    return listaTrad(base) + (bl.length ? `<h3 class="sub">Na Bíblia Livre (NT)</h3>${listaTrad(bl)}` : '');
  };
  function modalGregoNT(i) {
    const r = ctx.v.gr[i], e = ctx.dados.lex_gr[r[2]];
    modal({
      titulo: `Grego — palavra ${i + 1}`,
      corpo: `<div class="det-he">
          <p class="grande-gr" lang="grc">${h(r[0])}</p>
          <p class="tr grande-tr">${h(r[1])}</p>
          <dl class="ficha">
            <dt>Morfologia</dt><dd>${h(r[4])}</dd>
            <dt>Lema (Strong)</dt><dd><span lang="grc">${h(r[3])}</span>${e ? ' ' + h(e[1]) : ''} · ${h(r[2] || 's/ nº')}</dd>
            <dt>Ocorrências</dt><dd>${r[5]} em ${h(ctx.livro.nome)} · ${r[6]} no Novo Testamento</dd>
            ${r[8] ? `<dt>Glosa em inglês (TAGNT)</dt><dd>${h(r[8])}</dd>` : ''}
          </dl>
          <h3 class="sub">Traduções possíveis</h3>${listaTradNT(e)}${notaTradNT}
          ${verbeteEN(e)}
        </div>`,
      botoes: [{ texto: 'Fechar' }]
    });
  }
  function modalStrongGrNT(i) {
    const r = ctx.v.gr[i], e = ctx.dados.lex_gr[r[2]];
    if (!r[2]) return toast('Palavra sem número Strong.');
    modal({
      titulo: `Strong ${r[2]}`,
      corpo: `<p class="ctx-gr"><span lang="grc">${h(e ? e[0] : r[3])}</span> <span class="tr">${h(e ? e[1] : '')}</span></p>
        <dl class="ficha"><dt>Nesta ocorrência</dt><dd><span lang="grc">${h(r[0])}</span> (${h(r[1])}) — ${h(r[4])}</dd></dl>
        <h3 class="sub">Traduções</h3>${listaTradNT(e)}${notaTradNT}
        ${verbeteEN(e)}`,
      botoes: [{ texto: 'Fechar' }]
    });
  }

  // ---------------------------------------------- traduções do usuário
  function modalTraducao(t) {
    modal({
      titulo: t ? 'Coluna de tradução' : 'Nova coluna de tradução',
      corpo: `<label class="campo">Nome da tradução<input id="m-nome" value="${h(t ? t.nome : '')}" placeholder="Ex.: Minha tradução, ARA, NVI" autofocus></label>
        <p class="dica">A coluna aparece ao lado de “Texto Bíblico”. Você escreve o texto em cada linha.</p>`,
      botoes: [
        ...(t ? [{ texto: 'Excluir coluna', classe: 'perigo esq', acao: async () => {
          if (!(await confirmar(`Excluir a coluna “${t.nome}”? O texto escrito nela fica guardado, mas deixa de aparecer.`))) return false;
          await D.apagar('traducoes_usuario', t.id);
          S.traducoes = S.traducoes.filter(x => x.id !== t.id); atualizarTabela();
        } }] : []),
        { texto: 'Cancelar', classe: 'sec' },
        { texto: 'Salvar', acao: async (el) => {
          const nome = valor(el, '#m-nome'); if (!nome) { toast('Dê um nome à tradução.', true); return false; }
          if (t) { const n = await D.alterar('traducoes_usuario', t.id, { nome }); Object.assign(t, n); }
          else S.traducoes.push(await D.inserir('traducoes_usuario', { nome, ordem: S.traducoes.length }));
          atualizarTabela();
        } }
      ]
    });
  }

  // ---------------------------------------------- obras (colunas de dicionário/comentário)
  const exemploRef = 'Ex.: NICHOL, Francis D. (ed.). Comentário bíblico adventista do sétimo dia. Tatuí: Casa Publicadora Brasileira, 2011. v. 1';
  function modalObraColuna(cat, o) {
    const categoria = o ? o.categoria : cat;
    const nomeCat = categoria === 'dicionario' ? 'dicionário ou léxico' : categoria === 'comentario' ? 'comentário exegético' : 'obra';
    modal({
      titulo: o ? o.titulo : `Cadastrar ${nomeCat}`,
      corpo: `<label class="campo">Título da obra <small>(nome da coluna)</small><input id="m-tit" value="${h(o ? o.titulo : '')}" placeholder="Ex.: Dicionário Bíblico Adventista" autofocus></label>
        <label class="campo">Referência bibliográfica completa<textarea id="m-ref" rows="3" placeholder="${h(exemploRef)}">${h(o ? o.referencia : '')}</textarea></label>
        <p class="dica">A página é perguntada em cada citação e entra no fim da referência automaticamente.</p>`,
      botoes: [
        ...(o ? [{ texto: 'Excluir', classe: 'perigo esq', acao: async () => {
          if (!(await confirmar(`Excluir “${o.titulo}” e todas as citações feitas dela?`))) return false;
          await D.apagar('obras', o.id);
          S.obras = S.obras.filter(x => x.id !== o.id); S.citacoes = S.citacoes.filter(c => c.obra_id !== o.id);
          atualizarTabela(); atualizarInferior();
        } }] : []),
        { texto: 'Cancelar', classe: 'sec' },
        { texto: 'Salvar', acao: async (el) => {
          const titulo = valor(el, '#m-tit'), referencia = valor(el, '#m-ref');
          if (!titulo || !referencia) { toast('Preencha o título e a referência.', true); return false; }
          if (o) Object.assign(o, await D.alterar('obras', o.id, { titulo, referencia }));
          else S.obras.push(await D.inserir('obras', { titulo, referencia, categoria, ordem: S.obras.length }));
          atualizarTabela(); atualizarInferior();
        } }
      ]
    });
  }

  // ---------------------------------------------- citações
  function cartaoCitacao(c) {
    const o = obraPorId(c.obra_id);
    return `<article class="cartao" data-cit="${h(c.id)}">
      <div class="cartao-acoes"><button class="icone" data-acao="editar-cit" title="Editar" aria-label="Editar">${I.edit}</button>
        <button class="icone" data-acao="apagar-cit" title="Excluir" aria-label="Excluir">${I.del}</button></div>
      <div class="cartao-caixa">
        <button class="icone copiar" data-acao="copiar-cit" title="Copiar citação e referência" aria-label="Copiar">${I.copy}</button>
        <span class="selo ${c.tipo}">Citação ${c.tipo}</span>
        <p class="cit-texto">${c.tipo === 'direta' ? `“${h(c.texto)}”` : h(c.texto)}</p>
        <p class="cit-ref">${h(refComPagina(o ? o.referencia : '(obra excluída)', c.pagina))}</p>
      </div>
    </article>`;
  }
  async function acaoCitacao(acao, id, aoMudar) {
    const c = S.citacoes.find(x => x.id === id); if (!c) return;
    if (acao === 'copiar-cit') return copiar(textoCitacao(c, obraPorId(c.obra_id)));
    if (acao === 'editar-cit') return modalCitacao({ citacao: c, aoSalvar: aoMudar });
    if (acao === 'apagar-cit') {
      if (!(await confirmar('Excluir esta citação?'))) return;
      try { await D.apagar('citacoes', id); } catch (e) { return toast(e.message, true); }
      S.citacoes = S.citacoes.filter(x => x.id !== id); aoMudar();
    }
  }

  function modalCitacoesCelula(o, i) {
    const r = linhas()[i];
    const m = modal({
      titulo: o.titulo, largo: true,
      corpo: `${palavraOriginal(r, ` · palavra ${i + 1}`)}<div class="lista-cit"></div>`,
      botoes: [{ texto: 'Fechar', classe: 'sec' }, { texto: '+ Adicionar citação', acao: () => {
        modalCitacao({ secao: 'celula', linha: i, obraFixa: o, aoSalvar: () => { atualizarTabela(); desenhar(); } });
        return false;
      } }]
    });
    const box = m.el.querySelector('.lista-cit');
    const desenhar = () => {
      const cs = citacoesCelula(o.id, i);
      box.innerHTML = cs.length ? cs.map(cartaoCitacao).join('') : '<p class="vazio">Nenhuma citação desta obra para esta palavra.</p>';
    };
    desenhar();
    box.addEventListener('click', e => {
      const b = e.target.closest('[data-acao]'); if (!b) return;
      acaoCitacao(b.dataset.acao, b.closest('[data-cit]').dataset.cit, () => { atualizarTabela(); desenhar(); });
    });
  }

  // Pergunta sempre obra (ou só página e tipo, quando a obra já existe), tipo e página.
  function modalCitacao({ secao, linha = null, obraFixa = null, categoria = 'geral', citacao = null, aoSalvar }) {
    const editando = !!citacao;
    const obraInicial = editando ? obraPorId(citacao.obra_id) : obraFixa;
    const lista = S.obras.filter(o => o.categoria === categoria);
    const escolherObra = !obraInicial;
    modal({
      titulo: editando ? 'Editar citação' : 'Nova citação',
      largo: true,
      corpo: `
        ${escolherObra ? `
          <label class="campo">Obra
            <select id="m-obra">
              ${lista.map(o => `<option value="${h(o.id)}">${h(o.titulo)}</option>`).join('')}
              <option value="__nova" ${lista.length ? '' : 'selected'}>＋ Nova obra…</option>
            </select></label>
          <div id="m-nova" class="${lista.length ? 'oculto' : ''}">
            <label class="campo">Título da obra<input id="m-tit" placeholder="${categoria === 'ep' ? 'Ex.: Patriarcas e Profetas' : 'Ex.: História de Israel'}"></label>
            <label class="campo">Referência bibliográfica completa<textarea id="m-ref" rows="2" placeholder="${categoria === 'ep' ? 'Ex.: WHITE, Ellen G. Patriarcas e profetas. Tatuí: Casa Publicadora Brasileira, 2007' : h(exemploRef)}"></textarea></label>
          </div>` : `<p class="obra-fixa"><b>${h(obraInicial.titulo)}</b><br><span>${h(obraInicial.referencia)}</span></p>`}
        <div class="linha-campos">
          <fieldset class="campo tipo"><legend>Tipo de citação</legend>
            <label><input type="radio" name="m-tipo" value="direta" ${!editando || citacao.tipo === 'direta' ? 'checked' : ''}> Direta</label>
            <label><input type="radio" name="m-tipo" value="indireta" ${editando && citacao.tipo === 'indireta' ? 'checked' : ''}> Indireta</label>
          </fieldset>
          <label class="campo pagina">Página<input id="m-pag" value="${h(editando ? citacao.pagina : '')}" placeholder="Ex.: 215" inputmode="text"></label>
        </div>
        <label class="campo">Texto da citação<textarea id="m-texto" rows="6">${h(editando ? citacao.texto : '')}</textarea></label>
        <p class="previa-ref" id="m-previa"></p>`,
      aoAbrir: (el) => {
        const sel = el.querySelector('#m-obra');
        const previa = () => {
          let ref = '';
          if (obraInicial) ref = obraInicial.referencia;
          else if (sel.value === '__nova') ref = valor(el, '#m-ref');
          else ref = (obraPorId(sel.value) || {}).referencia;
          el.querySelector('#m-previa').textContent = ref ? 'Referência: ' + refComPagina(ref, valor(el, '#m-pag') || '__') : '';
        };
        if (sel) sel.onchange = () => { el.querySelector('#m-nova').classList.toggle('oculto', sel.value !== '__nova'); previa(); };
        el.addEventListener('input', previa); previa();
        const foco = el.querySelector(obraInicial ? '#m-pag' : (lista.length ? '#m-pag' : '#m-tit')); if (foco) setTimeout(() => foco.focus(), 30);
      },
      botoes: [{ texto: 'Cancelar', classe: 'sec' }, { texto: 'Salvar', acao: async (el) => {
        const tipo = el.querySelector('input[name="m-tipo"]:checked').value;
        const pagina = valor(el, '#m-pag'), texto = valor(el, '#m-texto');
        if (!pagina) { toast('Informe a página.', true); return false; }
        if (!texto) { toast('Escreva o texto da citação.', true); return false; }
        if (editando) {
          Object.assign(citacao, await D.alterar('citacoes', citacao.id, { tipo, pagina, texto }));
        } else {
          let obra = obraInicial;
          if (!obra) {
            const sel = el.querySelector('#m-obra').value;
            if (sel === '__nova') {
              const titulo = valor(el, '#m-tit'), referencia = valor(el, '#m-ref');
              if (!titulo || !referencia) { toast('Informe o título e a referência da obra.', true); return false; }
              obra = await D.inserir('obras', { titulo, referencia, categoria, ordem: S.obras.length });
              S.obras.push(obra);
            } else obra = obraPorId(sel);
          }
          S.citacoes.push(await D.inserir('citacoes', { ...refAtual(), obra_id: obra.id, secao, linha, tipo, pagina, texto }));
        }
        if (aoSalvar) aoSalvar();
      } }]
    });
  }

  // ---------------------------------------------- seção inferior
  const ABAS = [
    { id: 'ep', titulo: 'Espírito de Profecia' },
    { id: 'teoricos', titulo: 'Teóricos' },
    { id: 'contexto', titulo: 'Contexto Histórico' },
    { id: 'mapa', titulo: 'Mapa' },
    { id: 'fotos', titulo: 'Fotos' },
    { id: 'aplicacao', titulo: 'Aplicação' }
  ];
  const TIPOS_BLOCO = { ano: 'Ano', rei: 'Rei', cidade: 'Cidade', regiao: 'Região', tribo: 'Tribo', profetas: 'Profetas', personalizado: 'Personalizado' };
  const tituloBloco = (b) => b.titulo_tipo === 'personalizado' ? (b.titulo || 'Sem título') : TIPOS_BLOCO[b.titulo_tipo] || b.titulo;

  function inferiorHTML() {
    let corpo = '';
    if (S.aba === 'ep') {
      const cs = S.citacoes.filter(c => c.secao === 'ep');
      corpo = `<div class="lista-cit">${cs.map(cartaoCitacao).join('') || '<p class="vazio">Nenhuma citação do Espírito de Profecia neste versículo.</p>'}</div>
        <button class="btn add" data-acao="nova-cit" data-secao="ep">${I.plus} Adicionar citação do Espírito de Profecia</button>`;
    } else if (S.aba === 'teoricos') {
      const cs = S.citacoes.filter(c => c.secao === 'teoricos');
      corpo = `<div class="lista-cit">${cs.map(cartaoCitacao).join('') || '<p class="vazio">Nenhuma citação de teóricos neste versículo.</p>'}</div>
        <button class="btn add" data-acao="nova-cit" data-secao="teoricos">${I.plus} Adicionar citação de teórico</button>`;
    } else if (S.aba === 'contexto') {
      const blocos = S.blocos.filter(b => b.secao === 'contexto');
      const ano = blocos.find(b => b.titulo_tipo === 'ano');
      const outros = blocos.filter(b => b.titulo_tipo !== 'ano');
      const bloco = (b, fixo) => `<article class="bloco ${fixo ? 'fixo' : ''}" ${b ? `data-bloco="${h(b.id)}"` : 'data-bloco="novo-ano"'}>
          <header><h4>${h(b ? tituloBloco(b) : 'Ano')}</h4>
            <span class="bloco-acoes">${b ? `<button class="icone" data-acao="copiar-bloco" title="Copiar" aria-label="Copiar">${I.copy}</button>` : ''}
            <button class="icone" data-acao="editar-bloco" title="Editar" aria-label="Editar">${I.edit}</button>
            ${!fixo ? `<button class="icone" data-acao="apagar-bloco" title="Excluir" aria-label="Excluir">${I.del}</button>` : ''}</span></header>
          <p>${b && b.conteudo ? h(b.conteudo) : '<span class="vazio">Toque em editar para preencher.</span>'}</p>
        </article>`;
      const cs = S.citacoes.filter(c => c.secao === 'contexto');
      corpo = `<h3 class="sub">Blocos de informação</h3>
        <div class="blocos">${bloco(ano, true)}${outros.map(b => bloco(b, false)).join('')}
          <button class="bloco novo" data-acao="novo-bloco">${I.plus}<span>Adicionar bloco</span></button></div>
        <h3 class="sub">Citações teóricas</h3>
        <div class="lista-cit">${cs.map(cartaoCitacao).join('') || '<p class="vazio">Nenhuma citação de contexto histórico.</p>'}</div>
        <button class="btn add" data-acao="nova-cit" data-secao="contexto">${I.plus} Adicionar citação teórica</button>`;
    } else if (S.aba === 'mapa') {
      corpo = `<div class="mapa-wrap" id="mapa-wrap"></div>`;
    } else if (S.aba === 'fotos') {
      corpo = `<div class="fotos">${S.fotos.map(f => `<figure class="foto" data-foto="${h(f.id)}">
          <button class="foto-img" data-acao="ver-foto" aria-label="Ampliar ${h(f.legenda || 'foto')}"><img alt="${h(f.legenda || '')}" data-caminho="${h(f.caminho)}"></button>
          <figcaption>${f.legenda ? h(f.legenda) : '<span class="vazio">Sem legenda</span>'}</figcaption>
          <div class="foto-acoes"><button class="icone" data-acao="editar-foto" title="Editar legenda" aria-label="Editar legenda">${I.edit}</button>
            <button class="icone" data-acao="apagar-foto" title="Excluir" aria-label="Excluir foto">${I.del}</button></div>
        </figure>`).join('')}
        <button class="foto foto-nova" data-acao="nova-foto">${I.plus}<span>Inserir foto</span></button></div>`;
    } else {
      const bs = S.blocos.filter(b => b.secao === 'aplicacao');
      corpo = `<div class="lista-cit">${bs.map(b => `<article class="cartao" data-bloco="${h(b.id)}">
          <div class="cartao-acoes"><button class="icone" data-acao="editar-bloco" title="Editar" aria-label="Editar">${I.edit}</button>
            <button class="icone" data-acao="apagar-bloco" title="Excluir" aria-label="Excluir">${I.del}</button></div>
          <div class="cartao-caixa"><button class="icone copiar" data-acao="copiar-bloco" title="Copiar" aria-label="Copiar">${I.copy}</button>
            ${b.titulo ? `<h4>${h(b.titulo)}</h4>` : ''}<p class="cit-texto">${h(b.conteudo)}</p></div>
        </article>`).join('') || '<p class="vazio">Nenhum comentário homilético neste versículo.</p>'}</div>
        <button class="btn add" data-acao="novo-aplicacao">${I.plus} Adicionar comentário homilético</button>`;
    }
    return `<nav class="abas" role="tablist">${ABAS.map(a => `<button role="tab" aria-selected="${S.aba === a.id}" class="${S.aba === a.id ? 'ativa' : ''}" data-aba="${a.id}">${a.titulo}</button>`).join('')}</nav>
      <div class="aba-corpo">${corpo}</div>`;
  }
  let mapaAtual = null;
  function desmontarMapa() { if (mapaAtual) { try { mapaAtual.destruir(); } catch (e) { /* já removido */ } mapaAtual = null; } }
  function montarMapa() {
    const el = document.getElementById('mapa-wrap');
    if (!el || !window.MapaExegese) return;
    const ref = refAtual(), v0 = ctx.v, agora = () => new Date().toISOString();
    let vinculo = S.mapaNome, atual = S.mapa;
    // a gravação pode terminar depois que outro versículo já está na tela
    const naTela = () => { if (ctx && ctx.v === v0) { S.mapa = atual; S.mapaNome = vinculo; } };
    async function gravarVerso(vista, elementos) {
      atual = { ...(atual || {}), vista: { ...vista, salvo: vinculo ? vinculo.id : null }, elementos };
      naTela();
      await D.gravar('mapas', { ...ref, vista: atual.vista, elementos }, ['livro', 'capitulo', 'versiculo']);
    }
    // mapa com nome de OUTRO versículo, editado daqui: o mapa daquele versículo acompanha
    async function levarAoVerso(m, r) {
      const f = { livro: m.livro, capitulo: m.capitulo, versiculo: m.versiculo };
      const [linhas, salvos] = await Promise.all([D.listar('mapas', f, null), D.listar('mapas_salvos', f, null)]);
      const dele = mapaDoVerso(linhas[0], salvos).mapaNome;
      if (dele && dele.id === m.id) await D.gravar('mapas', { ...f, vista: { ...r.vista, salvo: m.id }, elementos: r.elementos }, ['livro', 'capitulo', 'versiculo']);
    }
    mapaAtual = MapaExegese.montar(el, {
      vista: S.mapa && S.mapa.vista, elementos: (S.mapa && S.mapa.elementos) || [],
      ref, refTexto: `${ref.livro} ${ref.capitulo}:${ref.versiculo}`,
      mapas: {
        // o mapa com nome deste versículo: é o mesmo mapa, e as alterações vão para os dois registros
        vinculo: () => vinculo,
        listar: () => D.listar('mapas_salvos', {}, null),
        criar: async (r) => {
          const novo = await D.inserir('mapas_salvos', { ...r, atualizado_em: agora() });
          if (r.livro) { vinculo = { ...r, ...novo }; await gravarVerso(r.vista, r.elementos); }
          return novo;
        },
        atualizar: async (id, r, m) => {
          const x = await D.alterar('mapas_salvos', id, { ...r, atualizado_em: agora() });
          if (vinculo && vinculo.id === id) { vinculo = { ...vinculo, ...r }; naTela(); }
          else if (r.elementos && m && m.livro) await levarAoVerso(m, r);
          return x;
        },
        apagar: async (id) => {
          await D.apagar('mapas_salvos', id);
          if (vinculo && vinculo.id === id) { vinculo = null; naTela(); }
        }
      },
      nomeArquivo: `mapa-${ref.livro}-${ref.capitulo}-${ref.versiculo}`.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(),
      salvar: async ({ vista, elementos }) => {
        await gravarVerso(vista, elementos);
        if (vinculo) {
          vinculo = { ...vinculo, vista, elementos }; naTela();
          await D.alterar('mapas_salvos', vinculo.id, { vista, elementos, atualizado_em: agora() });
        }
      }
    });
  }
  function atualizarInferior() {
    desmontarMapa();
    const el = document.getElementById('inferior'); if (!el) return;
    el.innerHTML = inferiorHTML();
    if (S.aba === 'mapa') montarMapa();
    if (S.aba === 'fotos') preencherFotos();
  }

  function ligarInferior() {
    document.getElementById('inferior').addEventListener('click', async (e) => {
      const aba = e.target.closest('[data-aba]');
      if (aba) { if (S.aba === aba.dataset.aba) return; S.aba = aba.dataset.aba; store.set('aba', S.aba); return atualizarInferior(); }
      if (e.target.closest('#mapa-wrap')) return;
      const b = e.target.closest('[data-acao]'); if (!b) return;
      const a = b.dataset.acao;
      if (a === 'nova-cit') {
        const secao = b.dataset.secao;
        return modalCitacao({ secao, categoria: secao === 'ep' ? 'ep' : 'geral', aoSalvar: atualizarInferior });
      }
      if (a.endsWith('-cit')) return acaoCitacao(a, b.closest('[data-cit]').dataset.cit, atualizarInferior);
      if (a === 'nova-foto') return modalFoto();
      if (a.endsWith('-foto')) {
        const f = S.fotos.find(x => x.id === b.closest('[data-foto]').dataset.foto); if (!f) return;
        if (a === 'ver-foto') return verFoto(f);
        if (a === 'editar-foto') return modalFoto(f);
        if (a === 'apagar-foto') {
          if (!(await confirmar('Excluir esta foto?'))) return;
          try { await D.apagar('fotos', f.id); await D.fotoApagar(f.caminho); } catch (err) { return toast(err.message, true); }
          S.fotos = S.fotos.filter(x => x.id !== f.id); return atualizarInferior();
        }
      }
      if (a === 'novo-bloco') return modalBloco({ secao: 'contexto' });
      if (a === 'novo-aplicacao') return modalBloco({ secao: 'aplicacao' });
      const el = b.closest('[data-bloco]'); if (!el) return;
      const id = el.dataset.bloco;
      if (id === 'novo-ano') return modalBloco({ secao: 'contexto', tipoFixo: 'ano' });
      const bl = S.blocos.find(x => x.id === id);
      if (a === 'editar-bloco') return modalBloco({ bloco: bl, secao: bl.secao });
      if (a === 'copiar-bloco') return copiar((bl.secao === 'contexto' ? tituloBloco(bl) + ': ' : (bl.titulo ? bl.titulo + '\n' : '')) + bl.conteudo);
      if (a === 'apagar-bloco') {
        if (!(await confirmar('Excluir este bloco?'))) return;
        try { await D.apagar('blocos', id); } catch (err) { return toast(err.message, true); }
        S.blocos = S.blocos.filter(x => x.id !== id); atualizarInferior();
      }
    });
  }

  // ---------------------------------------------- fotos do versículo
  const urlsFotos = new Map();   // caminho -> url (links assinados valem algumas horas)
  async function urlFoto(caminho) {
    if (!urlsFotos.has(caminho)) urlsFotos.set(caminho, D.fotoUrl(caminho).catch(e => { urlsFotos.delete(caminho); throw e; }));
    return urlsFotos.get(caminho);
  }
  function preencherFotos() {
    document.querySelectorAll('#inferior img[data-caminho]').forEach(async img => {
      try { img.src = await urlFoto(img.dataset.caminho); } catch (e) { img.closest('.foto').classList.add('falhou'); }
    });
  }
  // reduz a foto (lado maior até 1800 px, JPEG) antes de enviar
  async function prepararFoto(arquivo) {
    const url = URL.createObjectURL(arquivo);
    try {
      const img = await new Promise((ok, falha) => { const i = new Image(); i.onload = () => ok(i); i.onerror = falha; i.src = url; });
      const max = D.modo === 'demo' ? 1200 : 1800, k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const cv = document.createElement('canvas');
      cv.width = Math.round(img.naturalWidth * k); cv.height = Math.round(img.naturalHeight * k);
      const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(img, 0, 0, cv.width, cv.height);
      return await new Promise(ok => cv.toBlob(ok, 'image/jpeg', D.modo === 'demo' ? 0.78 : 0.86));
    } finally { URL.revokeObjectURL(url); }
  }
  function modalFoto(foto = null) {
    let arquivo = null;
    modal({
      titulo: foto ? 'Editar legenda' : 'Inserir foto',
      corpo: `${foto ? '' : `<label class="foto-escolher" id="m-escolher">
            <input type="file" id="m-arq" accept="image/*" hidden>
            <span class="foto-previa" id="m-previa">${I.plus}<span>Escolher foto</span></span></label>`}
        <label class="campo">Legenda<input id="m-leg" maxlength="160" value="${h(foto ? foto.legenda : '')}" placeholder="Ex.: Ruínas de Siquém (Tell Balata)"></label>`,
      aoAbrir: (el) => {
        const inp = el.querySelector('#m-arq'); if (!inp) return el.querySelector('#m-leg').focus();
        inp.onchange = () => {
          arquivo = inp.files[0]; if (!arquivo) return;
          const pv = el.querySelector('#m-previa');
          pv.innerHTML = `<img alt="Prévia" src="${URL.createObjectURL(arquivo)}">`; pv.classList.add('com-foto');
          el.querySelector('#m-leg').focus();
        };
      },
      botoes: [{ texto: 'Cancelar', classe: 'sec' }, { texto: 'Salvar', acao: async (el) => {
        const legenda = valor(el, '#m-leg');
        if (foto) {
          Object.assign(foto, await D.alterar('fotos', foto.id, { legenda }));
          return atualizarInferior();
        }
        if (!arquivo) { toast('Escolha uma foto.', true); return false; }
        if (!/^image\//.test(arquivo.type)) { toast('Esse arquivo não é uma imagem.', true); return false; }
        const btn = el.querySelector('.modal-rodape .btn:last-child');
        if (btn) { btn.disabled = true; btn.textContent = 'Enviando…'; }
        try {
          const blob = await prepararFoto(arquivo);
          const caminho = await D.fotoEnviar(blob);
          S.fotos.push(await D.inserir('fotos', { ...refAtual(), caminho, legenda, ordem: S.fotos.length }));
        } catch (err) {
          if (btn) { btn.disabled = false; btn.textContent = 'Salvar'; }
          toast('Não foi possível enviar a foto: ' + (err.message || err) + (D.modo === 'demo' ? ' (no modo demonstração o espaço do navegador é pequeno)' : ''), true);
          return false;
        }
        atualizarInferior();
      } }]
    });
  }
  async function verFoto(f) {
    let url = ''; try { url = await urlFoto(f.caminho); } catch (e) { return toast('Não foi possível abrir a foto.', true); }
    modal({
      titulo: f.legenda || 'Foto', largo: true,
      corpo: `<figure class="foto-grande"><img src="${h(url)}" alt="${h(f.legenda || '')}">${f.legenda ? `<figcaption>${h(f.legenda)}</figcaption>` : ''}</figure>`,
      botoes: [{ texto: 'Fechar' }]
    });
  }

  function modalBloco({ bloco = null, secao, tipoFixo = null }) {
    const ehContexto = secao === 'contexto';
    const tipo = bloco ? bloco.titulo_tipo : (tipoFixo || (ehContexto ? 'rei' : 'personalizado'));
    const fixoAno = tipo === 'ano';
    modal({
      titulo: ehContexto ? (fixoAno ? 'Ano' : (bloco ? 'Editar bloco' : 'Novo bloco de informação')) : (bloco ? 'Editar comentário homilético' : 'Novo comentário homilético'),
      largo: !ehContexto,
      corpo: `${ehContexto && !fixoAno ? `<label class="campo">Título do bloco<select id="m-tipo">
            ${Object.entries(TIPOS_BLOCO).filter(([k]) => k !== 'ano').map(([k, v]) => `<option value="${k}" ${k === tipo ? 'selected' : ''}>${v}</option>`).join('')}
          </select></label>` : ''}
        <label class="campo ${ehContexto && tipo !== 'personalizado' ? 'oculto' : ''}" id="m-titwrap">${ehContexto ? 'Título personalizado' : 'Título (opcional)'}
          <input id="m-tit" value="${h(bloco ? bloco.titulo : '')}"></label>
        <label class="campo">${fixoAno ? 'Ano / período' : 'Conteúdo'}<textarea id="m-cont" rows="${ehContexto ? 4 : 8}" autofocus placeholder="${fixoAno ? 'Ex.: c. 1450 a.C. (data tradicional do Êxodo)' : ''}">${h(bloco ? bloco.conteudo : '')}</textarea></label>`,
      aoAbrir: (el) => {
        const s = el.querySelector('#m-tipo');
        if (s) s.onchange = () => el.querySelector('#m-titwrap').classList.toggle('oculto', s.value !== 'personalizado');
      },
      botoes: [{ texto: 'Cancelar', classe: 'sec' }, { texto: 'Salvar', acao: async (el) => {
        const s = el.querySelector('#m-tipo');
        const titulo_tipo = fixoAno ? 'ano' : (s ? s.value : 'personalizado');
        const titulo = el.querySelector('#m-tit') ? valor(el, '#m-tit') : '';
        const conteudo = valor(el, '#m-cont');
        if (!conteudo) { toast('Escreva o conteúdo.', true); return false; }
        if (titulo_tipo === 'personalizado' && ehContexto && !titulo) { toast('Dê um título ao bloco.', true); return false; }
        if (bloco) Object.assign(bloco, await D.alterar('blocos', bloco.id, { titulo_tipo, titulo, conteudo }));
        else S.blocos.push(await D.inserir('blocos', { ...refAtual(), secao, titulo_tipo, titulo, conteudo, ordem: S.blocos.length }));
        atualizarInferior();
      } }]
    });
  }

  // ------------------------------------------------------------------ apresentar em slides
  // Entra somente o que foi escrito pelo usuário. Ordem dentro do versículo: cada palavra (comentários e dicionários,
  // com as referências logo abaixo da palavra) e, depois, os slides do versículo inteiro.
  // cor = faixa do topo; claro = fundo do slide
  const SECOES = {
    referencias: { nome: 'Referências', cor: '#4b3c86', claro: '#f6f3fc' },
    comentario: { nome: 'Comentários', cor: '#8a4512', claro: '#fdf5ec' },
    dicionario: { nome: 'Dicionários', cor: '#7a2e60', claro: '#fcf3f9' },
    ep: { nome: 'Espírito de Profecia', cor: '#1f4b7d', claro: '#f1f6fc' },
    teoricos: { nome: 'Teóricos', cor: '#2f5f36', claro: '#f2f8f1' },
    contexto: { nome: 'Contexto Histórico', cor: '#5b541a', claro: '#f9f7e9' },
    mapa: { nome: 'Mapa', cor: '#125a60', claro: '#eef8f8' },
    fotos: { nome: 'Fotos', cor: '#424955', claro: '#f4f5f7' },
    aplicacao: { nome: 'Aplicação', cor: '#98203a', claro: '#fdf2f3' }
  };
  const semPonto = (t) => String(t || '').replace(/[\s,.;·:׃]+$/, '');

  // slides de um versículo já carregado em ctx e S (não espera nada: quem chama garante os dados)
  function slidesDoVerso() {
    const { v, cap, ver, livro } = ctx, slides = [], idioma = ehNT() ? 'grc' : 'he';
    const verso = {
      ref: `${livro.nome} ${cap}${v.titulo ? ' (título)' : ':' + ver}`,
      texto: v.titulo && !v.pt ? linhas().map(r => r[0]).join(' ') : v.pt, idioma: v.titulo && !v.pt ? idioma : null
    };
    const cit = (c) => {
      const o = obraPorId(c.obra_id);
      return { obra: o ? o.titulo : '', texto: c.tipo === 'direta' ? `“${c.texto.trim()}”` : c.texto.trim(), fonte: refComPagina(o ? o.referencia : '(obra excluída)', c.pagina) };
    };
    const coms = obrasCat('comentario'), dics = obrasCat('dicionario');
    linhas().forEach((r, i) => {
      const refs = ordenarRefs(concRefs(i)).map(refCurta).join('; ');
      const cits = (obras) => obras.flatMap(o => citacoesCelula(o.id, i));
      const cc = cits(coms), cd = cits(dics);
      if (!refs && !cc.length && !cd.length) return;
      const palavra = { i, pt: cel('pt', i) || ptAuto(r), orig: semPonto(r[0]), tr: r[1], idioma, refs };
      cc.forEach(c => slides.push({ verso, palavra, sec: 'comentario', ...cit(c) }));
      cd.forEach(c => slides.push({ verso, palavra, sec: 'dicionario', ...cit(c) }));
      if (!cc.length && !cd.length) slides.push({ verso, palavra, sec: 'referencias' });
    });
    const citacoes = (sec) => S.citacoes.filter(c => c.secao === sec).forEach(c => slides.push({ verso, sec, ...cit(c) }));
    citacoes('ep'); citacoes('teoricos');
    const comTexto = (sec) => S.blocos.filter(b => b.secao === sec && (b.conteudo || '').trim());
    const blocos = comTexto('contexto').sort((a, b) => (b.titulo_tipo === 'ano') - (a.titulo_tipo === 'ano'));
    if (blocos.length) slides.push({ verso, sec: 'contexto', blocos: blocos.map(b => ({ titulo: tituloBloco(b), texto: b.conteudo.trim() })) });
    citacoes('contexto');
    // um mapa por versículo (o com nome é o mesmo mapa); outros salvos aqui com nome próprio vêm depois
    if (window.MapaExegese) {
      const mp = (m, obra) => slides.push({ verso, sec: 'mapa', obra, mapa: { vista: m.vista, elementos: (m.elementos || []).map(e => ({ ...e })) } });
      if (S.mapa && (S.mapa.elementos || []).length) mp(S.mapa, S.mapaNome ? S.mapaNome.nome : '');
      S.outrosMapas.filter(m => (m.elementos || []).length).forEach(m => mp(m, m.nome));
    }
    S.fotos.forEach(f => slides.push({ verso, sec: 'fotos', foto: { caminho: f.caminho, legenda: f.legenda || '' } }));
    comTexto('aplicacao').forEach(b => slides.push({ verso, sec: 'aplicacao', obra: b.titulo || '', texto: b.conteudo.trim() }));
    return slides;
  }

  // vários versículos, na ordem recebida: [{ livro, cap, ver }]
  async function slidesDaLista(lista, aviso) {
    const slides = [], vazios = [];
    for (let k = 0; k < lista.length; k++) {
      const { livro, cap, ver } = lista[k];
      aviso(`Preparando ${k + 1} de ${lista.length}…`);
      const dados = await carregarLivro(livro.arquivo), v = dados.versiculos[`${cap}:${ver}`];
      const lido = await lerVersiculo(livro.abrev, cap, ver);
      // usa as mesmas funções da tela do versículo, com os dados deste, e devolve os da tela em seguida
      const ctx0 = ctx, S0 = { celulas: S.celulas, citacoes: S.citacoes, blocos: S.blocos, mapa: S.mapa, mapaNome: S.mapaNome, outrosMapas: S.outrosMapas, fotos: S.fotos };
      let s;
      try { ctx = { livro, dados, cap, ver, v, sigla: livro.abrev }; Object.assign(S, lido); s = slidesDoVerso(); }
      finally { ctx = ctx0; Object.assign(S, S0); }
      if (s.length) slides.push(...s); else vazios.push(`${livro.abrev} ${cap}:${ver}`);
    }
    return { slides, vazios };
  }

  async function apresentarVerso(botao, como = 'slides') {
    if (apresentando) return;
    const hash = location.hash;
    botao.disabled = true;
    try {
      if (mapaAtual && mapaAtual.gravar) await mapaAtual.gravar();   // alteração do mapa ainda não gravada
      if (location.hash !== hash) return;   // mudou de versículo enquanto carregava
      const slides = como === 'lista' ? soTexto(slidesDoVerso()) : slidesDoVerso();
      if (!slides.length) return toast(`Ainda não há ${como === 'lista' ? 'texto seu para visualizar' : 'nada seu para apresentar'} neste versículo.`);
      if (como === 'lista') abrirVisualizar(slides, botao); else abrirApresentacao(slides, botao);
    } catch (e) { toast('Não foi possível abrir: ' + e.message, true); }
    finally { botao.disabled = false; }
  }

  // ---------------------------------------------- exportar em PowerPoint
  const scripts = {};
  const carregarScript = (src) => scripts[src] || (scripts[src] = new Promise((ok, falha) => {
    const s = document.createElement('script'); s.src = src; s.onload = ok;
    s.onerror = () => { delete scripts[src]; s.remove(); falha(new Error(`o arquivo ${src} não está no site`)); };
    document.head.appendChild(s);
  }));
  function nomeArquivo(refs) {
    return (refs.length === 1 ? refs[0] : `${refs[0]} e mais ${refs.length - 1}`).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').toLowerCase();
  }
  function baixar(blob, nome) {
    const url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = nome; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 20000);
  }
  const refsDe = (slides) => [...new Set(slides.map(s => s.verso.ref))];
  let exportando = false;
  async function exportar(botao, programa, gerar) {
    if (exportando) return;
    exportando = true; botao.disabled = true; toast(`Gerando o ${programa}…`);
    try {
      const falhas = await gerar() || [];
      if (falhas.length) toast(`${programa} salvo, mas faltou: ` + falhas.join('; '), true); else toast(`${programa} salvo`);
    } catch (e) { toast(`Não foi possível gerar o ${programa}: ` + e.message, true); }
    finally { exportando = false; botao.disabled = false; }
  }
  // ---------------------------------------------- escolher o que entra no arquivo (tudo vem marcado)
  // cada item = seção + nome da obra (ou do bloco de contexto); mapa, fotos e aplicação são um item só
  const itemDe = (s, b) => `${s.sec}|${b ? 'bloco|' + b.titulo : s.sec === 'mapa' || s.sec === 'fotos' || s.sec === 'aplicacao' ? '' : s.obra || ''}`;
  function filtrarSlides(slides, fora) {
    const semRefs = fora.has('referencias|'), novas = new Map(), out = [];
    const nova = (p) => { if (!novas.has(p)) novas.set(p, semRefs ? { ...p, refs: '' } : p); return novas.get(p); };
    const feitas = new Set();
    slides.forEach((s, i) => {
      if (s.palavra) {
        const p = nova(s.palavra);
        if (s.sec !== 'referencias' && !fora.has(itemDe(s))) { out.push({ ...s, palavra: p }); feitas.add(p); }
        // a palavra ficou sem comentários e dicionários, mas ainda tem as referências
        const ultima = !slides[i + 1] || slides[i + 1].palavra !== s.palavra;
        if (ultima && !feitas.has(p) && p.refs) out.push({ verso: s.verso, palavra: p, sec: 'referencias' });
      } else if (s.blocos) {
        const blocos = s.blocos.filter(b => !fora.has(itemDe(s, b)));
        if (blocos.length) out.push({ ...s, blocos });
      } else if (!fora.has(itemDe(s))) out.push(s);
    });
    return out;
  }
  let escolhendo = false;
  function escolherConteudo(slides, programa) {
    if (escolhendo) return Promise.resolve(null);
    // seção -> itens, na ordem da apresentação
    const secs = new Map(Object.keys(SECOES).map(k => [k, new Map()]));
    const conta = (sec, chave, nome) => { const m = secs.get(sec), x = m.get(chave) || { nome, n: 0 }; x.n++; m.set(chave, x); };
    const vistas = new Set();
    slides.forEach(s => {
      if (s.palavra && s.palavra.refs && !vistas.has(s.palavra)) { vistas.add(s.palavra); conta('referencias', 'referencias|', SECOES.referencias.nome); }
      if (s.sec === 'referencias') return;
      if (s.blocos) s.blocos.forEach(b => conta(s.sec, itemDe(s, b), b.titulo)); else conta(s.sec, itemDe(s), s.obra || SECOES[s.sec].nome);
    });
    const caixa = (attr, nome, cls = '') => `<label class="esc-item ${cls}"><input type="checkbox" checked ${attr}><span>${nome}</span></label>`;
    const bloco = (sec) => {
      const itens = [...secs.get(sec)]; if (!itens.length) return '';
      const unico = ['referencias', 'mapa', 'fotos', 'aplicacao'].includes(sec);
      const cab = caixa(unico ? `data-item="${h(itens[0][0])}"` : `data-secao="${sec}"`, h(SECOES[sec].nome), 'esc-secao');
      return `<div class="esc-grupo" style="--s:${SECOES[sec].cor}">${cab}${unico ? '' : itens.map(([k, x]) => caixa(`data-item="${h(k)}"`, `${h(x.nome)}${x.n > 1 ? ` <small>(${x.n})</small>` : ''}`)).join('')}</div>`;
    };
    const palavras = ['referencias', 'comentario', 'dicionario'].map(bloco).join('');
    const gerais = ['ep', 'teoricos', 'contexto', 'mapa', 'fotos', 'aplicacao'].map(bloco).join('');
    return new Promise(res => {
      escolhendo = true;
      const antes = document.activeElement, el = document.createElement('div');
      el.className = 'modal-fundo esc-fundo';
      el.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-label="O que entra no ${h(programa)}">
        <div class="modal-cab"><h2>O que entra no ${h(programa)}</h2><button class="icone" data-esc="nao" aria-label="Fechar">${I.x}</button></div>
        <div class="modal-corpo"><p class="dica">Desmarque o que não deve aparecer. Vale só para este arquivo.</p>
          ${palavras ? `<h3 class="sub">Palavras</h3>${palavras}` : ''}${gerais ? `<h3 class="sub">Informações gerais</h3>${gerais}` : ''}</div>
        <div class="modal-rodape"><button class="btn sec" data-esc="nao">Cancelar</button><button class="btn" data-esc="sim">Gerar ${h(programa)}</button></div></div>`;
      // dentro da apresentação, para aparecer também em tela cheia
      const base = document.querySelector('.ap, .vis') || document.body, irmaos = [...base.children].filter(x => !x.inert);
      irmaos.forEach(x => { x.inert = true; });
      base.appendChild(el);
      const itens = [...el.querySelectorAll('[data-item]')], ok = el.querySelector('[data-esc="sim"]');
      const fim = (r) => {
        if (!escolhendo) return;
        escolhendo = false;
        window.removeEventListener('keydown', tecla, true); window.removeEventListener('popstate', voltar);
        irmaos.forEach(x => { x.inert = false; }); el.remove();
        if (antes && antes.isConnected && antes.focus) antes.focus({ preventScroll: true });
        res(r);
      };
      const voltar = () => fim(null);
      const tecla = (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); fim(null); } };
      window.addEventListener('keydown', tecla, true); window.addEventListener('popstate', voltar);
      el.addEventListener('change', (e) => {
        const g = e.target.closest('.esc-grupo'), mae = g.querySelector('[data-secao]');
        if (mae) {
          const filhos = [...g.querySelectorAll('[data-item]')];
          if (e.target === mae) filhos.forEach(x => { x.checked = mae.checked; });
          const n = filhos.filter(x => x.checked).length;
          mae.checked = n === filhos.length; mae.indeterminate = n > 0 && n < filhos.length;
        }
        ok.disabled = !itens.some(x => x.checked);
      });
      el.addEventListener('click', (e) => {
        const b = e.target.closest('[data-esc]'); if (!b) return;
        fim(b.dataset.esc === 'sim' ? filtrarSlides(slides, new Set(itens.filter(x => !x.checked).map(x => x.dataset.item))) : null);
      });
      ok.focus({ preventScroll: true });
    });
  }

  async function exportarPptx(todos, botao) {
    const slides = await escolherConteudo(todos, 'PowerPoint');
    if (slides) await exportar(botao, 'PowerPoint', () => criarPptx(slides));
  }
  async function exportarDocx(todos, botao) {
    const slides = await escolherConteudo(soTexto(todos), 'Word');
    if (slides) await exportar(botao, 'Word', () => criarDocx(slides));
  }
  async function criarPptx(slides) {
    await Promise.all([carregarScript('vendor/pptxgen.bundle.js'), carregarScript('js/pptx.js')]);
    const refs = refsDe(slides), { blob, falhas } = await window.gerarPptx(slides, { secoes: SECOES, urlFoto, titulo: refs.join('; ') });
    baixar(blob, `apresentacao-${nomeArquivo(refs)}.pptx`);
    return falhas;
  }
  async function criarDocx(slides) {
    await Promise.all([carregarScript('vendor/docx.iife.js'), carregarScript('js/docx-exportar.js')]);
    const refs = refsDe(slides);
    baixar(await window.gerarDocx(agrupar(slides), { secoes: SECOES, titulo: refs.join('; ') }), `estudo-${nomeArquivo(refs)}.docx`);
  }

  // ---------------------------------------------- visualizar: o mesmo conteúdo dos slides em lista, para estudo
  // sem mapas e sem fotos; na mesma ordem da apresentação
  const soTexto = (slides) => slides.filter(s => !s.mapa && !s.foto);
  function agrupar(slides) {
    const versos = [];
    soTexto(slides).forEach(s => {
      let v = versos[versos.length - 1];
      if (!v || v.verso !== s.verso) versos.push(v = { verso: s.verso, palavras: [], geral: [] });
      let onde = v.geral;
      if (s.palavra) {
        let p = v.palavras[v.palavras.length - 1];
        if (!p || p.palavra !== s.palavra) v.palavras.push(p = { palavra: s.palavra, secoes: [] });
        onde = p.secoes;
        if (s.sec === 'referencias') return;   // as referências já estão na própria palavra
      }
      let g = onde[onde.length - 1];
      if (!g || g.sec !== s.sec) onde.push(g = { sec: s.sec, itens: [] });
      if (s.blocos) g.itens.push(...s.blocos.map(b => ({ obra: b.titulo, texto: b.texto }))); else g.itens.push({ obra: s.obra, texto: s.texto, fonte: s.fonte });
    });
    return versos;
  }
  const langAttr = (id) => id === 'he' ? 'lang="he" dir="rtl"' : id === 'grc' ? 'lang="grc"' : '';
  function listaHTML(slides) {
    const secao = (g, tag) => `<section class="vis-sec" style="--s:${SECOES[g.sec].cor}"><${tag}>${h(SECOES[g.sec].nome)}</${tag}><ul>${g.itens.map(it =>
      `<li>${it.obra ? `<b>${h(it.obra)}</b>` : ''}<p>${h(it.texto)}</p>${it.fonte ? `<small>${h(it.fonte)}</small>` : ''}</li>`).join('')}</ul></section>`;
    return agrupar(slides).map(v => `<article class="vis-verso">
      <h2>${h(v.verso.ref)}</h2><p class="vis-texto" ${langAttr(v.verso.idioma)}>${h(v.verso.texto)}</p>
      ${v.palavras.map(({ palavra: p, secoes }) => `<section class="vis-palavra">
        <h3>${p.pt ? `${h(p.pt)} ` : ''}<span class="vis-orig" ${langAttr(p.idioma)}>${h(p.orig)}</span> <i>${h(p.tr)}</i></h3>
        ${p.refs ? `<p class="vis-refs">${h(p.refs)}</p>` : ''}${secoes.map(g => secao(g, 'h4')).join('')}</section>`).join('')}
      ${v.geral.length ? `<div class="vis-geral"><h3>Informações gerais do versículo</h3>${v.geral.map(g => secao(g, 'h4')).join('')}</div>` : ''}
    </article>`).join('');
  }
  function abrirVisualizar(slides, botao) {
    if (apresentando) return;
    apresentando = true;
    const el = document.createElement('div');
    el.className = 'vis'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Visualizar');
    el.innerHTML = `<header class="vis-topo"><h1>Visualizar</h1><button class="btn sec pequeno" data-vis="docx">${I.baixar}Gerar texto</button>
      <button class="icone claro" data-vis="sair" title="Fechar" aria-label="Fechar">${I.x}</button></header>
      <div class="vis-rolagem" tabindex="0"><div class="vis-folha">${listaHTML(slides)}</div></div>`;
    document.body.appendChild(el);
    document.body.classList.add('apresentando'); $app.inert = true; $modais.inert = true;
    const tecla = (e) => {
      if (escolhendo) return;
      if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); sair(); }
      else if (e.key === 'Delete' || e.key === 'Backspace') e.stopImmediatePropagation();   // não chega ao mapa que está por baixo
    };
    function fechar() {
      window.removeEventListener('keydown', tecla, true); window.removeEventListener('popstate', fechar);
      apresentando = false;
      el.remove(); document.body.classList.remove('apresentando'); $app.inert = false; $modais.inert = false;
      if (botao.isConnected) botao.focus({ preventScroll: true });
    }
    const sair = () => { if (history.state && history.state.apresentacao) history.back(); else fechar(); };
    history.pushState({ apresentacao: true }, '');
    window.addEventListener('popstate', fechar);
    window.addEventListener('keydown', tecla, true);
    el.addEventListener('click', (e) => {
      const b = e.target.closest('[data-vis]'); if (!b) return;
      if (b.dataset.vis === 'sair') sair(); else exportarDocx(slides, b);
    });
    el.querySelector('.vis-rolagem').focus({ preventScroll: true });
  }

  // ---------------------------------------------- tela de slides
  function slideHTML(s) {
    const p = s.palavra, lang = (id) => id === 'he' ? 'lang="he" dir="rtl"' : id === 'grc' ? 'lang="grc"' : '';
    const cab = p
      ? `<div class="ap-palavra">${p.pt ? `<h2>${h(p.pt)}</h2>` : ''}<p class="ap-original"><span class="ap-orig" ${lang(p.idioma)}>${h(p.orig)}</span> <span class="ap-translit">${h(p.tr)}</span></p></div>
        ${p.refs ? `<p class="ap-refs">${h(p.refs).replace(/(\S+) (\d)/g, '$1&nbsp;$2')}</p>` : ''}`
      : `<div class="ap-verso"><p ${lang(s.verso.idioma)}>${h(s.verso.texto)}</p><span>${h(s.verso.ref)}</span></div>`;
    const topo = `<header class="ap-cab ${p ? '' : 'do-verso'}">${cab}</header>`;
    if (s.sec === 'referencias') return topo;
    let corpo, tipo = 'rola';
    if (s.mapa) { tipo = 'de-mapa'; corpo = '<div class="ap-mapa"></div>'; }
    else if (s.foto) { tipo = 'de-foto'; corpo = `<div class="ap-miolo"><figure class="ap-foto"><img alt="${h(s.foto.legenda)}">${s.foto.legenda ? `<figcaption>${h(s.foto.legenda)}</figcaption>` : ''}</figure></div>`; }
    else if (s.blocos) corpo = `<div class="ap-miolo"><dl class="ap-blocos ${s.blocos.length > 1 ? 'varios' : ''}">${s.blocos.map(b => `<div><dt>${h(b.titulo)}</dt><dd>${h(b.texto)}</dd></div>`).join('')}</dl></div>`;
    else corpo = `<div class="ap-miolo"><p class="ap-texto">${h(s.texto)}</p>${s.fonte ? `<p class="ap-ref">${h(s.fonte)}</p>` : ''}</div>`;
    return `${topo}<div class="ap-secao"><b>${h(SECOES[s.sec].nome)}</b>${s.obra ? `<span>${h(s.obra)}</span>` : ''}</div><div class="ap-corpo ${tipo}">${corpo}</div>`;
  }

  let apresentando = false;
  function abrirApresentacao(slides, botao) {
    if (apresentando) return;
    apresentando = true;
    const versos = [];   // { verso, ini } na ordem dos slides
    slides.forEach((s, i) => { if (!versos.length || versos[versos.length - 1].verso !== s.verso) versos.push({ verso: s.verso, ini: i }); });
    const versoDe = (i) => versos.findLastIndex ? versos.findLastIndex(x => x.ini <= i) : versos.filter(x => x.ini <= i).length - 1;

    const el = document.createElement('div');
    el.className = 'ap'; el.tabIndex = -1;
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Apresentação');
    el.innerHTML = `<div class="ap-progresso"><i></i></div><div class="ap-palco" aria-live="polite"></div>
      <nav class="ap-barra" aria-label="Seções">
        ${versos.length > 1 ? `<select class="ap-versos" aria-label="Ir para o versículo">${versos.map((x, k) => `<option value="${k}">${h(x.verso.ref)}</option>`).join('')}</select>` : `<span class="ap-pe-ref">${h(versos[0].verso.ref)}</span>`}
        <div class="ap-secoes"></div></nav>
      <footer class="ap-pe"><div><button class="btn sec pequeno" data-ap="pptx" title="Exportar em PowerPoint">${I.baixar}PPTX</button></div>
        <div class="ap-nav"><button class="icone" data-ap="ant" aria-label="Slide anterior">${I.left}</button><span class="ap-conta"></span><button class="icone" data-ap="prox" aria-label="Próximo slide">${I.right}</button></div>
        <div class="ap-fim">${document.fullscreenEnabled ? '<button class="icone" data-ap="tela" title="Tela cheia" aria-label="Tela cheia"><svg viewBox="0 0 24 24"><path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5"/></svg></button>' : ''}<button class="icone" data-ap="sair" title="Sair da apresentação" aria-label="Sair da apresentação">${I.x}</button></div></footer>`;
    document.body.appendChild(el);
    document.body.classList.add('apresentando'); $app.inert = true; $modais.inert = true;
    const palco = el.querySelector('.ap-palco'), $secoes = el.querySelector('.ap-secoes'), $versos = el.querySelector('.ap-versos');
    let n = 0, mapaSlide = null, versoNaBarra = -1;

    // indicador: as seções do versículo atual; as de cada palavra ficam juntas, com a palavra na frente
    function barra() {
      const vi = versoDe(n), ini = versos[vi].ini, fim = vi + 1 < versos.length ? versos[vi + 1].ini : slides.length;
      if (vi !== versoNaBarra) {
        versoNaBarra = vi;
        const grupos = [];
        for (let i = ini; i < fim; i++) {
          const s = slides[i];
          let g = grupos[grupos.length - 1];
          if (!g || g.palavra !== s.palavra) grupos.push(g = { palavra: s.palavra, secs: [] });
          const u = g.secs[g.secs.length - 1];
          if (u && u.sec === s.sec) u.fim = i; else g.secs.push({ sec: s.sec, ini: i, fim: i });
        }
        $secoes.innerHTML = grupos.map(g => `<div class="ap-grupo">${g.palavra ? `<span>${h(g.palavra.pt || g.palavra.orig)}</span>` : ''}${g.secs.map(u =>
          `<button type="button" data-ini="${u.ini}" data-fim="${u.fim}" style="--s:${SECOES[u.sec].cor}">${h(SECOES[u.sec].nome)}${u.fim > u.ini ? ` <i>${u.fim - u.ini + 1}</i>` : ''}</button>`).join('')}</div>`).join('');
        if ($versos) $versos.value = vi;
      }
      $secoes.querySelectorAll('button').forEach(b => {
        const on = n >= +b.dataset.ini && n <= +b.dataset.fim;
        if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
        if (on) { const r = b.getBoundingClientRect(), c = $secoes.getBoundingClientRect(); $secoes.scrollLeft += r.left + r.width / 2 - c.left - c.width / 2; }
      });
    }
    // a maior letra que cabe na caixa; abaixo do mínimo, a caixa rola
    function caber(caixa, min, max) {
      let a = min, b = max;
      caixa.style.fontSize = max + 'px';
      if (caixa.scrollHeight <= caixa.clientHeight + 1) return;
      while (b - a > 0.5) { const m = (a + b) / 2; caixa.style.fontSize = m + 'px'; if (caixa.scrollHeight <= caixa.clientHeight + 1) a = m; else b = m; }
      caixa.style.fontSize = a + 'px';
    }
    function ajustar() {
      const cab = palco.querySelector('.ap-cab'), corpo = palco.querySelector('.ap-corpo'); if (!cab) return;
      const lado = Math.min(innerWidth * 0.62, innerHeight), cel = innerWidth < 700;
      if (cab.classList.contains('do-verso')) caber(cab, cel ? 14 : 17, Math.max(cel ? 19 : 22, Math.min(36, lado * 0.038)));
      else caber(cab, cel ? 26 : 30, Math.max(cel ? 34 : 36, Math.min(corpo ? 78 : 110, lado * (corpo ? 0.085 : 0.13))));
      if (corpo && corpo.classList.contains('rola')) {
        caber(corpo, cel ? 17 : 21, Math.max(cel ? 23 : 26, Math.min(60, lado * 0.058)));
        corpo.classList.toggle('sobra', corpo.scrollHeight > corpo.clientHeight + 2);
      }
    }
    function limparMapa() { if (mapaSlide) { try { mapaSlide.destruir(); } catch (e) { /* já removido */ } mapaSlide = null; } }
    function mostrar(i, sentido = 0) {
      if (i < 0 || i >= slides.length) return;
      n = i; limparMapa();
      const s = slides[i], cor = SECOES[s.sec];
      palco.innerHTML = `<article class="ap-slide ${s.sec === 'referencias' ? 'so-palavra' : ''} ${sentido > 0 ? 'vai' : sentido < 0 ? 'volta' : ''}" style="--s:${cor.cor};--sc:${cor.claro}">${slideHTML(s)}</article>`;
      el.querySelector('.ap-conta').textContent = `${i + 1} de ${slides.length}`;
      el.querySelector('.ap-progresso i').style.transform = `scaleX(${(i + 1) / slides.length})`;
      el.querySelector('[data-ap="ant"]').disabled = i === 0;
      el.querySelector('[data-ap="prox"]').disabled = i === slides.length - 1;
      barra(); ajustar();
      if (s.mapa) mapaSlide = MapaExegese.montar(palco.querySelector('.ap-mapa'), { leitura: true, vista: s.mapa.vista, elementos: s.mapa.elementos });
      if (s.foto) {
        const img = palco.querySelector('.ap-foto img');
        urlFoto(s.foto.caminho).then(u => { img.src = u; }).catch(() => { img.replaceWith('Não foi possível abrir a foto.'); });
      }
    }
    // no teclado e no passador de slides, um texto maior que a tela desce antes de trocar de slide
    function andar(d, rolar) {
      const c = palco.querySelector('.ap-corpo.sobra');
      if (rolar && c) {
        const falta = d > 0 ? c.scrollHeight - c.clientHeight - c.scrollTop : c.scrollTop;
        if (falta > 4) { c.scrollBy({ top: d * c.clientHeight * 0.8, behavior: 'smooth' }); return; }
      }
      mostrar(n + d, d);
    }
    const tecla = (e) => {
      if (escolhendo) return;   // a janela de escolha tem as próprias teclas
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key;
      if (e.target === $versos && k !== 'Escape') return;   // a lista de versículos usa as próprias teclas
      const noBotao = e.target.closest && e.target.closest('button, a');
      let acao = null;
      if (k === 'ArrowRight' || k === 'ArrowDown' || k === 'PageDown' || (k === ' ' && !noBotao)) acao = () => andar(1, true);
      else if (k === 'ArrowLeft' || k === 'ArrowUp' || k === 'PageUp') acao = () => andar(-1, true);
      else if (k === 'Home') acao = () => mostrar(0, -1);
      else if (k === 'End') acao = () => mostrar(slides.length - 1, 1);
      else if (k === 'Escape') acao = sair;
      else if (k === 'Delete' || k === 'Backspace') acao = () => {};
      if (acao) { e.preventDefault(); e.stopImmediatePropagation(); acao(); }
    };
    let tq = null;
    palco.addEventListener('touchstart', (e) => {
      tq = e.touches.length === 1 && !e.target.closest('.ap-mapa') ? [e.touches[0].clientX, e.touches[0].clientY] : null;
    }, { passive: true });
    palco.addEventListener('touchend', (e) => {
      if (!tq) return;
      const dx = e.changedTouches[0].clientX - tq[0], dy = e.changedTouches[0].clientY - tq[1]; tq = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) andar(dx < 0 ? 1 : -1);
    }, { passive: true });
    let tr = null;
    const redim = () => { clearTimeout(tr); tr = setTimeout(ajustar, 80); };
    function fechar() {
      if (!apresentando) return;
      apresentando = false;
      window.removeEventListener('keydown', tecla, true);
      window.removeEventListener('resize', redim); window.removeEventListener('popstate', fechar);
      clearTimeout(tr); limparMapa();
      if (document.fullscreenElement === el) document.exitFullscreen().catch(() => {});
      el.remove(); document.body.classList.remove('apresentando'); $app.inert = false; $modais.inert = false;
      if (botao.isConnected) botao.focus({ preventScroll: true });
    }
    // o "voltar" do celular fecha a apresentação em vez de sair da tela
    const sair = () => { if (history.state && history.state.apresentacao) history.back(); else fechar(); };
    history.pushState({ apresentacao: true }, '');
    window.addEventListener('popstate', fechar);
    window.addEventListener('keydown', tecla, true);
    window.addEventListener('resize', redim);
    if ($versos) $versos.onchange = () => { const i = versos[+$versos.value].ini; $versos.blur(); el.focus({ preventScroll: true }); mostrar(i, i > n ? 1 : -1); };
    el.addEventListener('click', (e) => {
      const sec = e.target.closest('[data-ini]');
      if (sec) { const i = +sec.dataset.ini; return mostrar(i, i >= n ? 1 : -1); }
      const b = e.target.closest('[data-ap]'); if (!b) return;
      const a = b.dataset.ap;
      if (a === 'ant') andar(-1);
      if (a === 'prox') andar(1);
      if (a === 'sair') sair();
      if (a === 'pptx') exportarPptx(slides, b);
      if (a === 'tela') (document.fullscreenElement ? document.exitFullscreen() : el.requestFullscreen()).catch(() => {});
    });
    el.focus({ preventScroll: true });
    mostrar(0);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (apresentando) ajustar(); });
  }

  // ---------------------------------------------- tela inicial: gerar apresentação com vários versículos
  let escolhidos = [];   // na ordem em que foram tocados; fica guardado enquanto o app está aberto
  function modalGerar() {
    const ops = (lista) => (lista || []).map(ab => { const l = livroPorAbrev(ab); return l && l.ativo && l.arquivo ? `<option value="${h(ab)}">${h(l.nome)}</option>` : ''; }).join('');
    const m = modal({
      titulo: 'Gerar apresentação', largo: true,
      corpo: `<div class="ger-campos">
          <label class="campo">Livro<select id="g-livro"><option value="">Escolha o livro…</option><optgroup label="Antigo Testamento">${ops(window.ORDEM_AT)}</optgroup><optgroup label="Novo Testamento">${ops(window.ORDEM_NT)}</optgroup></select></label>
          <label class="campo">Capítulo<select id="g-cap" disabled><option value="">—</option></select></label></div>
        <div id="g-vers"><p class="dica">Escolha o livro e o capítulo e toque nos versículos. A apresentação segue a ordem em que você tocar.</p></div>
        <h3 class="sub">Ordem da apresentação</h3><ol class="ger-lista" id="g-lista"></ol>`,
      botoes: [{ texto: 'Exportar PPTX', classe: 'sec', acao: () => gerar(0, 'pptx') }, { texto: 'Exportar DOCX', classe: 'sec', acao: () => gerar(1, 'docx') },
        { texto: 'Visualizar', classe: 'sec', acao: () => gerar(2, 'lista') }, { texto: 'Apresentar', acao: () => gerar(3, 'slides') }]
    });
    m.el.classList.add('modal-gerar');
    const q = (s) => m.el.querySelector(s), $l = q('#g-livro'), $c = q('#g-cap'), $v = q('#g-vers'), $lista = q('#g-lista');
    const botoes = [...m.el.querySelectorAll('.modal-rodape .btn')];
    const chave = (x) => `${x.livro.abrev}|${x.cap}|${x.ver}`;
    const nomeV = (x) => `${x.livro.nome} ${x.cap}${x.ver === 0 ? ' (título)' : ':' + x.ver}`;
    function listar() {
      $lista.innerHTML = escolhidos.length ? escolhidos.map((x, i) => `<li><span>${h(nomeV(x))}</span><button type="button" class="icone" data-tira="${i}" title="Tirar" aria-label="Tirar ${h(nomeV(x))}">${I.x}</button></li>`).join('')
        : '<li class="vazio">Nenhum versículo escolhido.</li>';
      botoes.forEach(b => { b.disabled = !escolhidos.length; });
      const ordem = new Map(escolhidos.map((x, i) => [chave(x), i + 1]));
      $v.querySelectorAll('[data-v]').forEach(b => {
        const o = ordem.get(`${$l.value}|${$c.value}|${b.dataset.v}`);
        b.classList.toggle('escolhido', !!o); b.setAttribute('aria-pressed', !!o);
        b.querySelector('i').textContent = o || '';
      });
    }
    $l.onchange = async () => {
      $c.disabled = true; $c.innerHTML = '<option value="">—</option>'; $v.innerHTML = '';
      const ab = $l.value; if (!ab) return;
      $v.innerHTML = '<p class="dica">Carregando…</p>';
      try {
        const d = await carregarLivro(livroPorAbrev(ab).arquivo); if ($l.value !== ab) return;
        $c.innerHTML = '<option value="">Escolha…</option>' + d.capitulos.map((_, i) => `<option value="${i + 1}">${i + 1}</option>`).join('');
        $c.disabled = false; $v.innerHTML = '';
        if (d.capitulos.length === 1) { $c.value = '1'; $c.onchange(); }
      } catch (e) { $v.innerHTML = `<p class="dica">${h(e.message)}</p>`; }
    };
    $c.onchange = async () => {
      const ab = $l.value, cap = +$c.value; if (!cap) { $v.innerHTML = ''; return; }
      const d = S.livros[livroPorAbrev(ab).arquivo];
      const num = (v, t) => `<button type="button" class="num ${v ? '' : 'num-titulo'}" data-v="${v}" aria-pressed="false">${t}<i></i></button>`;
      $v.innerHTML = `<div class="grade">${d.versiculos[`${cap}:0`] ? num(0, 'Título') : ''}${Array.from({ length: d.capitulos[cap - 1] }, (_, i) => num(i + 1, i + 1)).join('')}</div>
        <p class="dica ger-legenda" hidden><span></span> versículos com anotações suas</p>`;
      listar();
      // destaca os versículos que têm conteúdo
      const f = { livro: ab, capitulo: cap };
      const ler = (t) => D.listar(t, f, null).catch(() => []);
      const [ce, ci, bl, mp, fo] = await Promise.all(['celulas', 'citacoes', 'blocos', 'mapas', 'fotos'].map(ler));
      if ($l.value !== ab || +$c.value !== cap) return;
      const tem = new Set([...ce.filter(x => x.coluna === 'conc' && x.valor), ...ci, ...bl.filter(x => (x.conteudo || '').trim()), ...mp.filter(x => (x.elementos || []).length), ...fo].map(x => +x.versiculo));
      $v.querySelectorAll('[data-v]').forEach(b => b.classList.toggle('tem', tem.has(+b.dataset.v)));
      $v.querySelector('.ger-legenda').hidden = !tem.size;
    };
    $v.onclick = (e) => {
      const b = e.target.closest('[data-v]'); if (!b) return;
      const x = { livro: livroPorAbrev($l.value), cap: +$c.value, ver: +b.dataset.v };
      const i = escolhidos.findIndex(y => chave(y) === chave(x));
      if (i >= 0) escolhidos.splice(i, 1); else escolhidos.push(x);
      listar();
    };
    $lista.onclick = (e) => { const b = e.target.closest('[data-tira]'); if (b) { escolhidos.splice(+b.dataset.tira, 1); listar(); } };
    async function gerar(k, como) {
      const b = botoes[k], nome = b.textContent;
      botoes.forEach(x => { x.disabled = true; });
      try {
        const lista = escolhidos.slice(), texto = como === 'lista' || como === 'docx';
        const { slides: todos, vazios } = await slidesDaLista(lista, (t) => { b.textContent = t; });
        const slides = texto ? soTexto(todos) : todos;
        if (texto) { const com = new Set(slides.map(s => s.verso)); new Set(todos.map(s => s.verso)).forEach(v => { if (!com.has(v)) vazios.push(`${v.ref} (só tem mapa ou foto)`); }); }
        if (!m.el.isConnected) return false;
        if (!slides.length) { toast('Os versículos escolhidos ainda não têm nada seu para mostrar.', true); return false; }
        if (vazios.length) toast(`Sem anotações, ficou de fora: ${vazios.join('; ')}`);
        if (como === 'pptx') { b.textContent = nome; await exportarPptx(slides, b); }
        else if (como === 'docx') { b.textContent = nome; await exportarDocx(slides, b); }
        else if (como === 'lista') abrirVisualizar(slides, b); else abrirApresentacao(slides, b);
      } finally { b.textContent = nome; setTimeout(() => botoes.forEach(x => { x.disabled = !escolhidos.length; })); }
      return false;   // a janela continua aberta: ao sair dos slides, a seleção está ali
    }
    listar();
  }

  // ------------------------------------------------------------------ fontes e licenças
  function modalFontes() {
    modal({
      titulo: 'Fontes e licenças', largo: true,
      corpo: `<div class="fontes">
        <h3>Texto em português</h3>
        <p>Todas as Escrituras em português citadas são da <b>Bíblia Livre (BLIVRE)</b>, Copyright © Diego Santos, Mario Sérgio e Marco Teles, http://sites.google.com/site/biblialivre/ — fevereiro de 2018. Licença Creative Commons Atribuição 4.0 (CC BY 4.0). Reprodução permitida desde que devidamente mencionados fonte e autores. Texto obtido de eBible.org (porbr2018).</p>
        <h3>Texto hebraico</h3>
        <p><b>Westminster Leningrad Codex</b> (domínio público), com lemas e morfologia da <b>Open Scriptures Hebrew Bible</b> (OSHB), licença CC BY 4.0. A descrição morfológica em português e a transliteração foram geradas a partir desses códigos.</p>
        <h3>Septuaginta</h3>
        <p>Edição de <b>Rahlfs (1935)</b>, dados do projeto CenterBLC/LXX (licença MIT). Todas as palavras do versículo grego aparecem na tabela; a distribuição delas pelas linhas hebraicas foi feita por alinhamento estatístico calculado sobre todo o AT.</p>
        <h3>Vulgata latina</h3>
        <p>No Antigo e no Novo Testamento, texto latino de Jerônimo do módulo “Latin Vulgate” do projeto SWORD/CrossWire, de domínio público (via scrollmapper/bible_databases). Nos <b>Salmos</b> entra o <b>Saltério iuxta Hebraeos</b>, que Jerônimo traduziu diretamente do hebraico (e não o Galicano, feito a partir da LXX). Numeração conferida pela tabela TVTMS do STEPBible (CC BY). Lemas pelo simplemma (MIT); a distribuição das palavras latinas pelas linhas hebraicas (AT) e gregas (NT) foi feita por alinhamento estatístico.</p>
        <p><b>Lewis & Short, A Latin Dictionary</b> (1879), domínio público, edição digital do Perseus Digital Library (CC BY-SA). Os significados em português foram vertidos do verbete; o verbete original, em inglês, aparece na janela de detalhes.</p>
        <h3>Novo Testamento grego</h3>
        <p>Texto da <b>Nestle-Aland 28</b> a partir do <b>TAGNT</b> (Translators Amalgamated Greek New Testament), de STEPBible.org / Tyndale House, Cambridge, licença CC BY 4.0, com número Strong e morfologia de cada palavra; só entram as palavras que estão na NA28. A palavra portuguesa de cada linha vem de alinhamento estatístico entre o grego e a Bíblia Livre em todo o Novo Testamento.</p>
        <h3>Léxico</h3>
        <p><b>Strong’s Exhaustive Concordance</b> (1890), hebraico e grego, em domínio público (Open Scriptures). As traduções possíveis de cada termo são os significados do Strong vertidos para o português, somados às traduções mais frequentes da Bíblia Livre. O verbete original, em inglês, aparece na janela de detalhes.</p>
        <h3>Correspondência com o português</h3>
        <p>A palavra portuguesa de cada linha da coluna “Texto Bíblico” foi distribuída por alinhamento estatístico entre o texto hebraico e a Bíblia Livre em todo o Antigo Testamento. Toda palavra do versículo aparece em alguma linha; a correspondência de cada linha pode ser corrigida.</p>
        <h3>Mapa</h3>
        <p>Imagens de satélite © Esri, Maxar e Earthstar Geographics (camada “Satélite”), e NASA Blue Marble, de domínio público (camada “Relevo”). Mapa feito com Leaflet (licença BSD).</p>
        <h3>Contagens</h3>
        <p>Ocorrências contadas por lema (número Strong) no livro e em todo o Antigo Testamento hebraico; no Novo Testamento, no livro e em todo o NT grego.</p>
      </div>`,
      botoes: [{ texto: 'Fechar' }]
    });
  }

  iniciar().catch(e => { console.error(e); toast(e.message, true); });
})();
