/* Gera o texto de estudo em Word (A4, editável). Carregado só na hora de exportar.
   gerarDocx(versos, { secoes, titulo }) -> Blob; "versos" vem de agrupar(), em app.js */
(function () {
  'use strict';
  const FONTE = 'Times New Roman';   // tem hebraico com vogais, grego e os sinais da transliteração
  const hex = (c) => c.replace('#', '').toUpperCase();
  const limpo = (t) => String(t == null ? '' : t).replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');

  window.gerarDocx = async function (versos, { secoes, titulo }) {
    const X = window.docx, { Paragraph, TextRun, HeadingLevel, AlignmentType } = X;
    const t = (text, o = {}) => new TextRun({ text: limpo(text), font: FONTE, ...o });
    const original = (text, idioma, tam) => t(text, idioma === 'he'
      ? { rightToLeft: true, size: tam, sizeComplexScript: tam, bold: false, language: { bidirectional: 'he-IL' } }
      : { size: tam, bold: false, language: { value: 'el-GR' } });
    const filhos = [];
    const secao = (g, nivel) => {
      const c = secoes[g.sec];
      filhos.push(new Paragraph({ heading: nivel, children: [t(c.nome, { color: hex(c.cor) })] }));
      g.itens.forEach(it => {
        const linhas = limpo(it.texto).split('\n').filter(x => x.trim());
        if (it.obra) filhos.push(new Paragraph({ numbering: { reference: 'lista', level: 0 }, keepNext: true, spacing: { before: 100, after: 20 }, children: [t(it.obra, { bold: true })] }));
        linhas.forEach((l, k) => filhos.push(new Paragraph({
          ...(k === 0 && !it.obra ? { numbering: { reference: 'lista', level: 0 } } : { indent: { left: 357 } }),
          alignment: AlignmentType.JUSTIFIED, spacing: { after: 60, line: 300 }, keepNext: !!it.fonte && k === linhas.length - 1, children: [t(l)]
        })));
        if (it.fonte) filhos.push(new Paragraph({ indent: { left: 357 }, spacing: { after: 160 }, children: [t(it.fonte, { size: 20, color: '57422E' })] }));
      });
    };
    versos.forEach((v, i) => {
      filhos.push(new Paragraph({ heading: HeadingLevel.HEADING_1, pageBreakBefore: i > 0, children: [t(v.verso.ref)] }));
      filhos.push(new Paragraph({ spacing: { after: 200, line: 300 }, bidirectional: v.verso.idioma === 'he', children: [v.verso.idioma ? original(v.verso.texto, v.verso.idioma, 28) : t(v.verso.texto, { italics: true })] }));
      v.palavras.forEach(({ palavra: p, secoes: ss }) => {
        filhos.push(new Paragraph({ heading: HeadingLevel.HEADING_2, children: [
          ...(p.pt ? [t(p.pt + '   ')] : []), original(p.orig, p.idioma, 34), t('   ' + p.tr, { italics: true, bold: false, size: 24 })] }));
        if (p.refs) filhos.push(new Paragraph({ spacing: { after: 100 }, keepNext: ss.length > 0, children: [t(p.refs, { color: hex(secoes.referencias.cor) })] }));
        ss.forEach(g => secao(g, HeadingLevel.HEADING_3));
      });
      if (v.geral.length) {
        filhos.push(new Paragraph({ heading: HeadingLevel.HEADING_2, children: [t('Informações gerais do versículo')] }));
        v.geral.forEach(g => secao(g, HeadingLevel.HEADING_3));
      }
    });
    const tit = (size, before, after, extra = {}) => ({ run: { font: FONTE, size, bold: true, color: '24180D' }, paragraph: { spacing: { before, after }, keepNext: true, ...extra } });
    const doc = new X.Document({
      title: titulo, creator: 'Bíblia & Exegese',
      styles: { default: {
        document: { run: { font: FONTE, size: 24, language: { value: 'pt-BR' } } },
        heading1: tit(36, 0, 80),
        heading2: tit(30, 320, 60, { border: { top: { style: X.BorderStyle.SINGLE, size: 4, color: 'C9B48F', space: 8 } } }),
        heading3: tit(24, 160, 40)
      } },
      numbering: { config: [{ reference: 'lista', levels: [{ level: 0, format: X.LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 357, hanging: 357 } } } }] }] },
      sections: [{
        properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1418, bottom: 1418, left: 1418, right: 1418 } } },
        footers: { default: new X.Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [X.PageNumber.CURRENT], font: FONTE, size: 20 })] })] }) },
        children: filhos
      }]
    });
    return X.Packer.toBlob(doc);
  };
})();
