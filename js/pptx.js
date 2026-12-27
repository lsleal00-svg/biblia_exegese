/* Exporta a apresentação em PowerPoint (texto editável). Carregado só na hora de exportar.
   gerarPptx(slides, { secoes, urlFoto, titulo }) -> { blob, falhas } */
(function () {
  'use strict';
  const L = 13.333, A = 7.5, M = 0.7, W = L - 2 * M;   // polegadas (16:9)
  const TEXTO = 'Georgia', ORIG = 'Times New Roman', UI = 'Calibri';
  const hex = (c) => c.replace('#', '').toUpperCase();
  const limpo = (t) => String(t == null ? '' : t).replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');
  const lapis = document.createElement('canvas').getContext('2d');
  const largura = (t, pt, fonte, estilo = '') => { lapis.font = `${estilo} ${pt * 10}px ${fonte}, serif`; return lapis.measureText(t).width / 720; };

  function contarLinhas(texto, pt, larg, fonte) {
    let n = 0;
    const esp = largura(' ', pt, fonte);
    for (const par of texto.split('\n')) {
      let x = 0; n++;
      for (const p of par.split(' ')) {
        const w = largura(p, pt, fonte);
        if (x && x + esp + w > larg) { n++; x = w; } else x += (x ? esp : 0) + w;
      }
    }
    return n;
  }
  // 5% de folga: a fonte do computador que abrir o arquivo pode ser um pouco mais larga
  const altura = (t, pt, larg, fonte) => contarLinhas(t, pt, larg * 0.95, fonte) * pt * 1.24 / 72;
  function maiorLetra(alt, min, max) { for (let pt = max; pt > min; pt--) if (alt(pt) <= 0) return pt; return min; }

  // divide um texto que não cabe nem na menor letra
  function partes(texto, cabe) {
    const out = []; let resto = texto;
    while (resto) {
      if (cabe(resto)) { out.push(resto); break; }
      let a = 1, b = resto.length;
      while (b - a > 1) { const m = (a + b) >> 1; if (cabe(resto.slice(0, m))) a = m; else b = m; }
      let corte = Math.max(resto.lastIndexOf('. ', a) + 1, resto.lastIndexOf('\n', a));
      if (corte < a * 0.5) corte = resto.lastIndexOf(' ', a);
      if (corte < 1) corte = a;
      out.push(resto.slice(0, corte).trim()); resto = resto.slice(corte).trim();
    }
    return out;
  }
  const comoDataUrl = (blob) => new Promise((ok, falha) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = falha; r.readAsDataURL(blob); });
  async function lerFoto(url) {
    const r = await fetch(url); if (!r.ok) throw new Error('foto');
    let data = await comoDataUrl(await r.blob());
    const img = await new Promise((ok, falha) => { const i = new Image(); i.onload = () => ok(i); i.onerror = falha; i.src = data; });
    if (!/^data:image\/(png|jpe?g)/.test(data)) {   // o PowerPoint não abre webp etc.
      const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight; c.getContext('2d').drawImage(img, 0, 0); data = c.toDataURL('image/png');
    }
    return { data, w: img.naturalWidth, h: img.naturalHeight };
  }

  window.gerarPptx = async function (slides, { secoes, urlFoto, titulo }) {
    const falhas = [];
    // 1) altura do topo e páginas de cada slide (textos muito longos continuam no seguinte)
    const paginas = [];
    for (const s of slides) {
      const p = s.palavra, topo = {};
      if (p) {
        topo.refsPt = p.refs ? maiorLetra(pt => altura(p.refs, pt, W, UI) - 0.95, 11, 20) : 0;
        topo.refsH = p.refs ? altura(p.refs, topo.refsPt, W, UI) + 0.08 : 0;
        const linha = (pt) => largura(limpo(p.pt), pt, TEXTO, 'bold') + largura(p.orig, pt * 0.86, ORIG) + largura(p.tr, pt * 0.5, ORIG, 'italic') + 0.8 - W;
        topo.pt = maiorLetra(linha, 18, 40);
        topo.h = 1.15 + (topo.refsH ? topo.refsH + 0.1 : 0);
      } else {
        const t = limpo(s.verso.texto);
        topo.pt = maiorLetra(pt => altura(t, pt, W, s.verso.idioma ? ORIG : TEXTO) - 1.5, 11, 24);
        topo.th = altura(t, topo.pt, W, s.verso.idioma ? ORIG : TEXTO) + 0.05;
        topo.h = topo.th + 0.75;
      }
      const y = topo.h + 0.7, hc = 6.7 - y;
      const add = (x) => paginas.push({ s, topo, y, hc, ...x });
      if (s.texto) {
        const fonte = limpo(s.fonte), ptF = (pt) => Math.max(11, Math.round(pt * 0.6));
        const falta = (t, pt) => altura(t, pt, W, TEXTO) + (fonte ? altura(fonte, ptF(pt), W, UI) + pt / 72 : 0) - hc;
        const ps = partes(limpo(s.texto), t => falta(t, 14) <= 0);
        ps.forEach((t, k) => { const pt = maiorLetra(x => falta(t, x), 14, 30); add({ texto: t, pt, fonte, ptF: ptF(pt), parte: ps.length > 1 ? ` (${k + 1} de ${ps.length})` : '' }); });
      } else if (s.blocos) {
        const col = s.blocos.length > 1 ? 2 : 1, wc = col === 2 ? (W - 0.6) / 2 : W;
        const hb = (b, pt) => altura(limpo(b.titulo), pt, wc, TEXTO) + altura(limpo(b.texto), pt, wc, TEXTO) + 0.3;
        const linhas = []; for (let i = 0; i < s.blocos.length; i += col) linhas.push(s.blocos.slice(i, i + col));
        const total = (ls, pt) => ls.reduce((a, l) => a + Math.max(...l.map(b => hb(b, pt))), 0);
        // fileiras que não cabem juntas passam para outro slide
        const grupos = [[]];
        linhas.forEach(l => { const g = grupos[grupos.length - 1]; if (g.length && total([...g, l], 14) > hc) grupos.push([l]); else g.push(l); });
        grupos.forEach((g, k) => add({ fileiras: g, wc, hb, pt: maiorLetra(pt => total(g, pt) - hc, 9, 26), parte: grupos.length > 1 ? ` (${k + 1} de ${grupos.length})` : '' }));
      } else add({});
    }

    // 2) seções de cada versículo, para o indicador no pé do slide
    const indices = new Map();
    paginas.forEach((pg, i) => {
      const { s } = pg;
      if (!indices.has(s.verso)) indices.set(s.verso, []);
      const l = indices.get(s.verso), u = l[l.length - 1];
      if (u && u.sec === s.sec && u.palavra === s.palavra) u.fim = i;
      else l.push({ sec: s.sec, palavra: s.palavra, ini: i, fim: i, nome: (s.palavra ? (s.palavra.pt || s.palavra.orig) + ': ' : '') + secoes[s.sec].nome });
    });

    // 3) desenho
    const pp = new window.PptxGenJS();
    pp.defineLayout({ name: 'EXEGESE', width: L, height: A }); pp.layout = 'EXEGESE';
    pp.title = titulo; pp.theme = { headFontFace: TEXTO, bodyFontFace: TEXTO };
    const nomes = new Map();
    [...indices.keys()].forEach((v, k) => { const t = `${k + 1}. ${v.ref}`; nomes.set(v, t); pp.addSection({ title: t }); });
    for (let i = 0; i < paginas.length; i++) {
      const pg = paginas[i], { s, topo, y, hc } = pg, c = secoes[s.sec], cor = hex(c.cor), so = s.sec === 'referencias';
      const sl = pp.addSlide({ sectionTitle: nomes.get(s.verso) });
      sl.background = { color: so ? cor : hex(c.claro) };
      if (!so) sl.addShape('rect', { x: 0, y: 0, w: L, h: topo.h, fill: { color: cor }, line: { color: cor, width: 0 } });
      const p = s.palavra, dy = so ? Math.max(0, (6.6 - topo.h) / 2) : 0;
      if (p) {
        const he = p.idioma === 'he', runs = [];
        if (p.pt) runs.push({ text: limpo(p.pt) + '   ', options: { fontFace: TEXTO, bold: true, fontSize: topo.pt, color: 'FFFFFF' } });
        runs.push({ text: p.orig, options: { fontFace: ORIG, fontSize: Math.round(topo.pt * 0.86), color: 'F3D58C', lang: he ? 'he-IL' : 'el-GR' } });
        runs.push({ text: '   ' + p.tr, options: { fontFace: ORIG, italic: true, fontSize: Math.round(topo.pt * 0.5), color: 'F3E7CF' } });
        sl.addText(runs, { x: M, y: dy + 0.15, w: W, h: 0.95, align: 'center', valign: 'middle', margin: 0 });
        if (p.refs) sl.addText(p.refs, { x: M, y: dy + 1.1, w: W, h: topo.refsH, align: 'center', valign: 'top', margin: 0, fontFace: UI, fontSize: topo.refsPt, color: 'FFFFFF' });
      } else {
        sl.addText(limpo(s.verso.texto), { x: M, y: 0.18, w: W, h: topo.th, align: 'center', valign: 'middle', margin: 0, fontFace: s.verso.idioma ? ORIG : TEXTO, fontSize: topo.pt, color: 'FFFFFF' });
        sl.addText(s.verso.ref, { x: M, y: 0.2 + topo.th, w: W, h: 0.42, align: 'center', valign: 'middle', margin: 0, fontFace: TEXTO, bold: true, fontSize: 17, color: 'F3D58C' });
      }
      if (!so) sl.addText([{ text: c.nome + (pg.parte || ''), options: { bold: true, color: cor } }, ...(s.obra ? [{ text: '   ' + limpo(s.obra), options: { color: '57422E' } }] : [])],
        { x: M, y: topo.h + 0.14, w: W, h: 0.42, valign: 'middle', margin: 0, fontFace: UI, fontSize: 17 });

      if (pg.texto) {
        const runs = [];
        const ls = pg.texto.split('\n');
        ls.forEach((t, k) => runs.push({ text: t, options: { fontFace: TEXTO, fontSize: pg.pt, color: '24180D', breakLine: k < ls.length - 1 || !!pg.fonte } }));
        if (pg.fonte) runs.push({ text: pg.fonte, options: { fontFace: UI, fontSize: pg.ptF, color: '57422E', paraSpaceBefore: Math.round(pg.pt * 0.6) } });
        sl.addText(runs, { x: M, y, w: W, h: hc, align: 'left', valign: 'middle', margin: 0 });
      } else if (pg.fileiras) {
        const alturas = pg.fileiras.map(l => Math.max(...l.map(b => pg.hb(b, pg.pt))));
        let yy = y + Math.max(0, (hc - alturas.reduce((a, b) => a + b, 0)) / 2);
        pg.fileiras.forEach((l, k) => {
          l.forEach((b, j) => sl.addText([{ text: limpo(b.titulo), options: { bold: true, color: cor, breakLine: true } }, { text: limpo(b.texto), options: { color: '24180D' } }],
            { x: M + j * (pg.wc + 0.6), y: yy, w: pg.wc, h: alturas[k] - 0.1, valign: 'top', margin: 0, fontFace: TEXTO, fontSize: pg.pt }));
          yy += alturas[k];
        });
      } else if (s.mapa) {
        try {
          const r = await window.MapaExegese.imagem(s.mapa, Math.round(W * 96), Math.round(hc * 96));
          sl.addImage({ data: r.data, x: M, y, w: W, h: hc, altText: 'Mapa' });
          if (r.semFundo) falhas.push(`o fundo do mapa de ${s.verso.ref}`);
        } catch (e) { falhas.push(`o mapa de ${s.verso.ref}`); }
        const cs = s.mapa.elementos.filter(e => e.tipo === 'comentario' && e.texto);
        if (cs.length) sl.addNotes('Comentários do mapa:\n' + cs.map(e => '- ' + limpo(e.texto)).join('\n'));
      } else if (s.foto) {
        const leg = limpo(s.foto.legenda), hf = hc - (leg ? 0.5 : 0);
        try {
          const f = await lerFoto(await urlFoto(s.foto.caminho)), k = Math.min(W / f.w, hf / f.h);
          sl.addImage({ data: f.data, x: (L - f.w * k) / 2, y: y + (hf - f.h * k) / 2, w: f.w * k, h: f.h * k, altText: leg || 'Foto' });
        } catch (e) { falhas.push(`uma foto de ${s.verso.ref}`); }
        if (leg) sl.addText(leg, { x: M, y: y + hf + 0.05, w: W, h: 0.42, align: 'center', valign: 'middle', margin: 0, fontFace: TEXTO, fontSize: 16, color: '24180D' });
      }

      // indicador de seções: cada etiqueta leva ao slide (no modo de apresentação do PowerPoint)
      const lista = indices.get(s.verso), at = lista.findIndex(x => i >= x.ini && i <= x.fim);
      const wr = p ? largura(s.verso.ref, 12, TEXTO, 'bold') + 0.35 : 0, x0 = M + wr, disp = L - M - x0;
      if (p) sl.addText(s.verso.ref, { x: M, y: 6.92, w: wr, h: 0.32, valign: 'middle', margin: 0, fontFace: TEXTO, bold: true, fontSize: 12, color: so ? 'FFFFFF' : '57422E' });
      const w = lista.map(x => Math.min(4, largura(limpo(x.nome), 11, UI) * 1.12 + 0.35));
      let a = at, b = at, soma = w[at];
      for (let mudou = true; mudou;) {   // mostra o máximo de vizinhas que cabe
        mudou = false;
        if (b + 1 < lista.length && soma + w[b + 1] + 0.1 <= disp) { soma += w[++b] + 0.1; mudou = true; }
        if (a > 0 && soma + w[a - 1] + 0.1 <= disp) { soma += w[--a] + 0.1; mudou = true; }
      }
      for (let k = a, x = x0; k <= b; x += w[k++] + 0.1) {
        const on = k === at, cs = hex(secoes[lista[k].sec].cor);
        sl.addText(limpo(lista[k].nome), { shape: 'roundRect', rectRadius: 0.16, x, y: 6.92, w: w[k], h: 0.32, align: 'center', valign: 'middle', margin: 0, wrap: false, fontFace: UI, fontSize: 11, bold: on,
          color: on !== so ? 'FFFFFF' : cs, fill: { color: on !== so ? cs : 'FFFFFF' }, line: { color: so ? 'FFFFFF' : cs, width: 1 } });
        if (!on) sl.addShape('rect', { x, y: 6.92, w: w[k], h: 0.32, fill: { color: 'FFFFFF', transparency: 100 }, line: { color: 'FFFFFF', width: 0, transparency: 100 }, hyperlink: { slide: lista[k].ini + 1, tooltip: limpo(lista[k].nome) } });
      }
    }
    return { blob: await pp.write({ outputType: 'blob' }), falhas };
  };
})();
