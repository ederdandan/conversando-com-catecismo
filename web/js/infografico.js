// Infográfico de um roteiro (SVG 1080 px de largura, altura conforme o texto), gerado dos dados:
// tema, objetivo, pontos do Iluminar com os §, analogias, Bíblia e compromisso. Sem DOM, exceto baixarPng.
import { esc } from './html.js';

const L = 1080, M = 72, LARG = L - 2 * M;
const COR = { fundo: '#fbf8f3', ouro: '#e6b61c', sobreOuro: '#3d2b16', texto: '#2b2420', suave: '#6d625a', acento: '#7a5410', caixa: '#f8ecc6', linha: '#e6ddd2' };
const SERIF = "Georgia, 'Palatino Linotype', 'Times New Roman', serif";
const SANS = "'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

// Quebra em linhas pela largura. Com medir(texto, tam, fonte, peso) mede de verdade (canvas, no navegador);
// sem ele, estima pela largura média das letras (conservador: sobra é melhor que corte).
let medir = null;
export function usarMedidor(fn) { medir = fn; }
const largura = (t, tam, fonte, peso, fator) => (medir ? medir(t, tam, fonte, peso) : t.length * tam * fator);
export function quebrar(texto, larg, tam, fator = 0.53, fonte = SANS, peso = 400) {
  const linhas = [];
  let atual = '';
  for (const p of String(texto).split(/\s+/).filter(Boolean)) {
    if (!atual) atual = p;
    else if (largura(`${atual} ${p}`, tam, fonte, peso, fator) <= larg) atual += ` ${p}`;
    else { linhas.push(atual); atual = p; }
  }
  if (atual) linhas.push(atual);
  return linhas;
}

// Medidor com canvas (o navegador mede com as mesmas fontes que vão desenhar o SVG).
export function medidorCanvas() {
  const ctx = document.createElement('canvas').getContext('2d');
  return (t, tam, fonte, peso) => { ctx.font = `${peso} ${tam}px ${fonte}`; return ctx.measureText(t).width; };
}

const faixas = (lista = []) => lista.map(([a, b]) => (b > a ? `${a}–${b}` : `${a}`)).join(', ');

export function svgInfografico(d, trilha, enc) {
  const tema = d.porTema.get(enc.tema);
  const r = tema.roteiros[trilha.publico];
  const pub = d.publicos.find((p) => p.id === trilha.publico);
  const partes = [];
  let y = 0;
  const texto = (linhas, x, tam, { cor = COR.texto, fonte = SANS, peso = 400, alt = 1.32 } = {}) => {
    const out = linhas.map((l, i) => `<tspan x="${x}" y="${y + tam + i * tam * alt}">${esc(l)}</tspan>`).join('');
    partes.push(`<text font-family="${fonte}" font-size="${tam}" font-weight="${peso}" fill="${cor}">${out}</text>`);
    y += tam + (linhas.length - 1) * tam * alt;
  };
  const rotulo = (t, cor = COR.acento) => { texto([t.toUpperCase()], M, 24, { cor, peso: 700 }); y += 14; };

  // Cabeçalho dourado
  const titulo = quebrar(tema.titulo, LARG, 58, 0.55, SERIF, 700);
  const sobre = quebrar(`${pub.titulo} · ${trilha.titulo} · Encontro ${enc.n}`.toUpperCase(), LARG, 26, 0.68, SANS, 700);
  const altCab = 64 + 26 + (sobre.length - 1) * 26 * 1.32 + 24 + 58 + (titulo.length - 1) * 58 * 1.18 + 56;
  partes.push(`<rect width="${L}" height="${altCab}" fill="${COR.ouro}"/>`);
  y = 64;
  texto(sobre, M, 26, { cor: COR.sobreOuro, peso: 700 });
  y += 24;
  texto(titulo, M, 58, { cor: COR.sobreOuro, fonte: SERIF, peso: 700, alt: 1.18 });
  y = altCab + 56;

  rotulo('Objetivo');
  texto(quebrar(r.objetivo, LARG, 32), M, 32, { cor: COR.texto });
  y += 56;

  rotulo('O que a Igreja ensina');
  y += 6;
  r.iluminar.pontos.forEach((p, i) => {
    const topo = y;
    partes.push(`<circle cx="${M + 30}" cy="${topo + 32}" r="30" fill="${COR.ouro}"/><text x="${M + 30}" y="${topo + 43}" text-anchor="middle" font-family="${SANS}" font-size="30" font-weight="700" fill="${COR.sobreOuro}">${i + 1}</text>`);
    const x = M + 86;
    texto(quebrar(p.t, LARG - 86, 31), x, 31);
    y += 10;
    texto([`Catecismo § ${faixas(p.cic)}`], x, 23, { cor: COR.acento, peso: 600 });
    y = Math.max(y, topo + 64) + 34;
  });

  const analogias = r.iluminar.analogias || [];
  if (analogias.length) {
    y += 12;
    const topo = y;
    const larg = LARG - 64;
    const blocos = analogias.map((a) => quebrar(a, larg - (analogias.length > 1 ? 30 : 0), 29, 0.5, SERIF));
    const alt = 40 + 24 + 18 + blocos.reduce((s, b) => s + 29 + (b.length - 1) * 29 * 1.32 + 22, 0) + 18;
    partes.push(`<rect x="${M}" y="${topo}" width="${LARG}" height="${alt}" rx="24" fill="${COR.caixa}"/>`);
    y = topo + 36;
    texto(['PARA ENTENDER · SUGESTÃO PEDAGÓGICA'], M + 32, 24, { cor: COR.acento, peso: 700 });
    y += 18;
    for (const b of blocos) {
      if (analogias.length > 1) partes.push(`<circle cx="${M + 40}" cy="${y + 19}" r="6" fill="${COR.acento}"/>`);
      texto(b, M + 32 + (analogias.length > 1 ? 30 : 0), 29, { fonte: SERIF });
      y += 22;
    }
    y = topo + alt + 56;
  } else y += 22;

  if (tema.biblia?.length) {
    rotulo('Na Bíblia');
    texto(quebrar(tema.biblia.join(' · '), LARG, 30), M, 30);
    y += 52;
  }
  rotulo('Compromisso da semana');
  texto(quebrar(r.agir.texto, LARG, 30), M, 30);
  y += 64;

  partes.push(`<line x1="${M}" y1="${y}" x2="${L - M}" y2="${y}" stroke="${COR.linha}" stroke-width="3"/>`);
  y += 22;
  texto(['Conversando com o Catecismo'], M, 26, { cor: COR.acento, fonte: SERIF, peso: 700 });
  y += 8;
  texto(quebrar('A doutrina vem do Catecismo da Igreja Católica (§ indicados). Analogias e compromisso são sugestões pedagógicas.', LARG, 21), M, 21, { cor: COR.suave });
  y += 56;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${L}" height="${Math.ceil(y)}" viewBox="0 0 ${L} ${Math.ceil(y)}" role="img" aria-label="Infográfico: ${esc(tema.titulo)}">
<rect width="${L}" height="${Math.ceil(y)}" fill="${COR.fundo}"/>${partes.join('')}</svg>`;
}

// Converte o SVG em PNG (canvas) e oferece para compartilhar (celular) ou baixar.
export async function baixarPng(svg, nome) {
  const img = new Image();
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    await new Promise((ok, falha) => { img.onload = ok; img.onerror = falha; img.src = url; });
    const c = document.createElement('canvas');
    c.width = img.width; c.height = img.height;
    c.getContext('2d').drawImage(img, 0, 0);
    const blob = await new Promise((ok) => c.toBlob(ok, 'image/png'));
    const arquivo = new File([blob], `${nome}.png`, { type: 'image/png' });
    if (navigator.canShare?.({ files: [arquivo] })) {
      try { await navigator.share({ files: [arquivo], title: nome }); return; } catch (e) { if (e.name === 'AbortError') return; }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = arquivo.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  } finally { URL.revokeObjectURL(url); }
}
