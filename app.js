const EM = {
  base: { produtos: [], catalogos: [] },
  nuvem: { produtos: {}, catalogos: {} },
  local: { produtos: {}, catalogos: {} },
  modo: 'local',
  db: null,
  assets: null,
  ouvintes: [],
};
const $ = (s, r = document) => r.querySelector(s),
  $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (v) =>
  String(v ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const ler = (k, d) => {
    try {
      return JSON.parse(localStorage.getItem(k)) ?? d;
    } catch {
      return d;
    }
  },
  gravar = (k, v) => {
    try {
      localStorage.setItem(k, JSON.stringify(v));
      return true;
    } catch {
      return false;
    }
  };
const rs = (v, c = true) =>
  Number(v).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: c ? 2 : 0,
    maximumFractionDigits: c ? 2 : 0,
  });
const norm = (s) =>
  String(s ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
const slug = (s) =>
  norm(s)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60) || 'item';
const LOGO = '<svg aria-hidden="true"><use href="#logo"/></svg>',
  ic = (n) => `<svg aria-hidden="true"><use href="#i-${n}"/></svg>`;
const imgOk = (u) =>
  /^(img\/[\w-]+\.webp|\/_blob\/[\w.-]+|data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+)$/.test(u || '');
const srcDe = (p) => window.FOTOS?.[p.img] || p.img;
const foto = (p, alt) =>
  imgOk(p.img)
    ? `<img src="${esc(srcDe(p))}" alt="${alt ? esc(p.nome) : ''}" loading="lazy">`
    : `<span class="sem">${LOGO}</span>`;
let tAviso;
function avisar(t, acao, f) {
  const a = $('#aviso');
  a.textContent = t;
  if (acao) {
    const b = document.createElement('button');
    b.textContent = acao;
    b.onclick = () => {
      a.classList.remove('on');
      f();
    };
    a.append(b);
  }
  ($('#dlg').open ? $('#dlg') : document.body).append(a);
  a.offsetWidth;
  a.classList.add('on');
  clearTimeout(tAviso);
  tAviso = setTimeout(() => a.classList.remove('on'), acao ? 7000 : 3200);
}

EM.util = { ler, gravar, esc, norm, slug, imgOk, srcDe, LOGO };
EM.foto = (img) => srcDe({ img });
EM.lista = (k, todos) => {
  const m = new Map(EM.base[k].map((x) => [x.id, x]));
  for (const f of [EM.nuvem[k], EM.local[k]])
    for (const [id, x] of Object.entries(f)) m.set(id, { ...x, id });
  return [...m.values()]
    .filter((x) => !x.apagado && (todos || x.visivel !== false))
    .sort((a, b) => (a.ordem ?? -1) - (b.ordem ?? -1) || norm(a.nome).localeCompare(norm(b.nome)));
};
EM.acha = (k, id) => EM.lista(k, true).find((x) => x.id === id);
const mudou = (EM.mudou = () => {
  for (const f of EM.ouvintes) f();
});
const fila = {};
EM.salva = (k, x) => {
  const d = JSON.parse(JSON.stringify(x)),
    id = d.id;
  delete d.id;
  const noLocal = () => {
    EM.local[k][id] = d;
    if (!gravar('ps-local', EM.local)) avisar('Sem espaço neste navegador. Use uma foto menor.');
  };
  if (EM.modo === 'nuvem' && !String(d.img || '').startsWith('data:')) {
    const antes = EM.nuvem[k][id];
    EM.nuvem[k][id] = d;
    delete EM.local[k][id];
    gravar('ps-local', EM.local);
    const c = k + '/' + id;
    fila[c] = (fila[c] || Promise.resolve())
      .then(() => EM.db.doc(c).set(d))
      .catch((e) => {
        if (antes) EM.nuvem[k][id] = antes;
        else delete EM.nuvem[k][id];
        if (e?.code !== 'unavailable') EM.modo = 'local';
        noLocal();
        avisar('Salvo só neste navegador');
        mudou();
      });
  } else noLocal();
  mudou();
};

const UFS = [
  ['SP', 1000, 19999],
  ['RJ', 20000, 28999],
  ['ES', 29000, 29999],
  ['MG', 30000, 39999],
  ['BA', 40000, 48999],
  ['SE', 49000, 49999],
  ['PE', 50000, 56999],
  ['AL', 57000, 57999],
  ['PB', 58000, 58999],
  ['RN', 59000, 59999],
  ['CE', 60000, 63999],
  ['PI', 64000, 64999],
  ['MA', 65000, 65999],
  ['PA', 66000, 68899],
  ['AP', 68900, 68999],
  ['AM', 69000, 69299],
  ['RR', 69300, 69399],
  ['AM', 69400, 69899],
  ['AC', 69900, 69999],
  ['DF', 70000, 72799],
  ['GO', 72800, 72999],
  ['DF', 73000, 73699],
  ['GO', 73700, 76799],
  ['RO', 76800, 76999],
  ['TO', 77000, 77999],
  ['MT', 78000, 78899],
  ['MS', 79000, 79999],
  ['PR', 80000, 87999],
  ['SC', 88000, 89999],
  ['RS', 90000, 99999],
];
const ZONA = {
  MG: 0,
  SP: 1,
  RJ: 1,
  ES: 1,
  DF: 1,
  GO: 1,
  PR: 2,
  SC: 2,
  BA: 2,
  MS: 2,
  MT: 2,
  RS: 3,
  SE: 3,
  AL: 3,
  PE: 3,
  TO: 3,
  PB: 4,
  RN: 4,
  CE: 4,
  PI: 4,
  MA: 4,
  PA: 5,
  AP: 5,
  AM: 5,
  RR: 5,
  AC: 5,
  RO: 5,
};
const TAB = {
  pac: {
    nome: 'PAC',
    base: [2190, 2690, 3190, 3690, 4190, 5290],
    kg: [350, 500, 700, 900, 1100, 1500],
    dias: [4, 6, 8, 9, 11, 14],
  },
  sedex: {
    nome: 'SEDEX',
    base: [2890, 3990, 5690, 6990, 7990, 9990],
    kg: [600, 900, 1400, 1900, 2300, 3000],
    dias: [1, 2, 3, 4, 5, 6],
  },
};
const soCep = (c) =>
    String(c || '')
      .replace(/\D/g, '')
      .slice(0, 8),
  mascara = (c) => {
    c = soCep(c);
    return c.length > 5 ? c.slice(0, 5) + '-' + c.slice(5) : c;
  };
EM.cotar = (cep, peso, sub) => {
  cep = soCep(cep);
  if (cep.length !== 8) return { erro: 'Digite os 8 números do CEP.' };
  const n = +cep.slice(0, 5),
    r = UFS.find(([, a, b]) => n >= a && n <= b);
  if (!r) return { erro: 'Esse CEP não existe. Confira os números.' };
  const uf = r[0],
    z = ZONA[uf],
    c = EM.compra.cfg(),
    kg = Math.max(0, Math.ceil((peso || 0.3) + 0.1) - 1),
    gr = sub >= c.gratis,
    ops = [];
  if (n >= 35500 && n <= 35504)
    ops.push({ id: 'moto', nome: 'Motoboy em Divinópolis', preco: gr ? 0 : c.local, dias: c.preparo });
  for (const id of ['pac', 'sedex']) {
    const t = TAB[id];
    ops.push({
      id,
      nome: t.nome,
      preco: id === 'pac' && gr ? 0 : Math.round(((t.base[z] + t.kg[z] * kg) * (100 + c.ajuste)) / 1000) * 10,
      dias: t.dias[z] + c.preparo,
    });
  }
  return { uf, ops };
};
const prazo = (d) => (d === 1 ? '1 dia útil' : `${d} dias úteis`),
  c2 = (v) => rs(v / 100);
let cep = ler('ps-cep', '');
function caixaFrete(el, peso, sub) {
  const id = 'cep-' + el.dataset.frete;
  el.innerHTML = `<form class="fcep"><input id="${id}" inputmode="numeric" autocomplete="postal-code" maxlength="9" placeholder="Seu CEP" aria-label="CEP" value="${esc(mascara(cep))}"><button class="btn">Calcular</button></form><div aria-live="polite"></div>`;
  const res = () => {
    const s = sub(),
      r = EM.cotar(cep, peso(), s),
      g = EM.compra.cfg().gratis;
    el.lastChild.innerHTML = r.erro
      ? `<p class="erro" style="margin-top:10px">${r.erro}</p>`
      : `<div class="opf">${r.ops.map((o) => `<div>${ic('cam')}<span><b>${o.nome}</b><small>${prazo(o.dias)}, para ${r.uf}</small></span><b${o.preco ? '' : ' class="gratis"'}>${o.preco ? c2(o.preco) : 'Grátis'}</b></div>`).join('')}<div>${ic('sac')}<span><b>Retirar na loja</b><small>Divishop, loja 89A</small></span><b class="gratis">Grátis</b></div></div><p class="nota" style="margin-top:10px">Valores estimados. PAC grátis acima de ${c2(g)}.</p>`;
  };
  el.firstChild.addEventListener('submit', (e) => {
    e.preventDefault();
    cep = soCep(el.querySelector('input').value);
    gravar('ps-cep', cep);
    res();
  });
  if (soCep(cep).length === 8) res();
}
document.addEventListener('input', (e) => {
  if (/^cep-|^c-cep$/.test(e.target.id)) e.target.value = mascara(e.target.value);
});

let pedido = ler('ps-pedido', {});
const chave = (id, t, c) => [id, t, c || ''].join('|');
EM.linha = (k, q) => {
  const [id, tam, cor] = k.split('|'),
    p = EM.lista('produtos').find((p) => p.id === id);
  if (!p || !p.preco) return null;
  const max = p.grade ? +p.grade[tam] || 0 : +p.estoque || 0;
  return {
    k,
    p,
    tam,
    cor,
    max,
    q: Math.min(q, max),
    nome: p.nome + (cor ? ` ${cor.toLowerCase()}` : '') + (tam && tam !== 'Único' ? `, tam. ${tam}` : ''),
  };
};
const linhas = () =>
  Object.entries(pedido)
    .map(([k, q]) => EM.linha(k, q))
    .filter((l) => l && l.q > 0);
const subt = () => linhas().reduce((s, l) => s + Math.round(l.p.preco * 100) * l.q, 0),
  pesoT = () => linhas().reduce((s, l) => s + (+l.p.peso || 0.3) * l.q, 0);
const contar = () => {
  const n = linhas().reduce((a, l) => a + l.q, 0),
    b = $('#qtd');
  b.textContent = n;
  b.hidden = !n;
  $('#abreSac').setAttribute('aria-label', `Abrir sacola, ${n} ${n === 1 ? 'item' : 'itens'}`);
};
function poe(k, n) {
  const l = EM.linha(k, 1);
  if (!l) return false;
  const q = (pedido[k] || 0) + n;
  if (q > l.max) {
    avisar(l.max ? `Restam ${l.max} nesse tamanho` : 'Esse tamanho acabou');
    return false;
  }
  if (q > 0) pedido[k] = q;
  else delete pedido[k];
  gravar('ps-pedido', pedido);
  contar();
  return true;
}
EM.zeraCarrinho = () => {
  pedido = {};
  gravar('ps-pedido', pedido);
  contar();
};
let favs = ler('ps-fav', []);
const zap = (t) => 'https://wa.me/5537999547906?text=' + encodeURIComponent(t);
const precoH = (p) =>
  `<p class="preco">${p.preco ? `${p.de > p.preco ? `<s class="nota">${rs(p.de)}</s> ` : ''}${rs(p.preco)}` : 'Consultar preço'}</p>`;
const irmaos = (p) => (p.mod ? EM.lista('produtos').filter((x) => x.mod === p.mod && x.hex) : []);
const bola = (h, t = '') =>
  /^#[0-9a-f]{6}$/i.test(h || '')
    ? `<i class="cor" style="--c:${h}"${t ? ` title="${esc(t)}"` : ''}></i>`
    : '';
const cartao = (p) => {
  const ir = p.cores
      ? p.cores.map(([n, h]) => bola(h, n))
      : irmaos(p).length > 1
        ? irmaos(p).map((x) => bola(x.hex, x.marca))
        : [],
    f = favs.includes(p.id),
    alt = (p.imgs || []).filter((i) => i !== p.img)[0];
  return `<article class="prod"><a href="#item-${esc(p.id)}"><span class="fo">${foto(p)}${alt && imgOk(alt) ? foto({ img: alt }) : ''}${+p.estoque > 0 ? (p.cat === 'Crochê' ? '<span class="esg">Peça única</span>' : '') : '<span class="esg">Esgotado</span>'}</span><h3>${esc(p.nome)}</h3></a>${precoH(p)}<div class="bol">${ir.slice(0, 5).join('')}${ir.length > 5 ? `+${ir.length - 5}` : ''}</div><button class="fav" data-fav="${esc(p.id)}" aria-pressed="${f}" aria-label="${f ? 'Tirar dos' : 'Pôr nos'} favoritos: ${esc(p.nome)}">${ic('cor')}</button></article>`;
};
const slugCat = (c) => 'cat-' + slug(c),
  ORD = ['Único', 'P', 'M', 'G', 'GG', 'XGG', 'X1', 'X2'],
  pos = (t) => {
    const i = ORD.indexOf(t);
    return i < 0 ? +t || 99 : i;
  },
  TAMS = (l) => [...new Set(l.flatMap((p) => Object.keys(p.grade || {})))].sort((a, b) => pos(a) - pos(b));

const CAPA = {
  Biquínis: 'biquini-serena-off',
  Maiôs: 'maio-square-preto',
  Saídas: 'pareo-estrela-do-mar-azul',
  Crochê: 'biquini-croche-bordado',
  Fitness: 'conjunto-saia-short-pink',
  Masculino: 'sunga-boxer-azul',
  'Peças avulsas': 'calcinha-borboleta',
};
const fil = { cat: '', col: '', n: 16, tams: new Set(), cores: new Set() };
let vista = 'inicio',
  atual = '';
const cats = () =>
  [...new Set(EM.lista('produtos').map((p) => p.cat))].sort((a, b) => {
    const o = Object.keys(CAPA),
      x = o.indexOf(a),
      y = o.indexOf(b);
    return (x < 0 ? 99 : x) - (y < 0 ? 99 : y);
  });
function casa() {
  const t = EM.lista('produtos'),
    cs = cats();
  $('#menu').innerHTML =
    cs
      .filter((c) => c !== 'Peças avulsas')
      .map(
        (c) =>
          `<a href="#${slugCat(c)}"${vista === 'produtos' && fil.cat === c ? ' aria-current="page"' : ''}>${esc(c)}</a>`,
      )
      .join('') + '<a href="#monte">Monte o seu</a>';
  if (vista !== 'inicio') return;
  $('#tipos').innerHTML = cs
    .filter((c) => c !== 'Peças avulsas')
    .slice(0, 6)
    .map((c) => {
      const l = t.filter((p) => p.cat === c),
        p = l.find((x) => x.id === CAPA[c]) || l.find((x) => imgOk(x.img)) || l[0];
      return `<a href="#${slugCat(c)}">${foto(p)}<span><b>${esc(c)}</b><small>${l.length} ${l.length === 1 ? 'peça' : 'peças'}</small></span></a>`;
    })
    .join('');
  $('#destaques').innerHTML = t
    .filter((p) => p.id !== 'biquini-floral-perolas')
    .slice(0, 8)
    .map(cartao)
    .join('');
  $('#pFloral').textContent = ((p) => (p?.preco ? rs(p.preco) : ''))(
    t.find((p) => p.id === 'biquini-floral-perolas'),
  );
  $('#listaCols').innerHTML = EM.lista('catalogos')
    .slice(0, 5)
    .map((c) => `<a href="#colecao-${esc(c.id)}"><b>${esc(c.nome)}</b><span>${esc(c.desc)}</span></a>`)
    .join('');
}
function lista() {
  const t = EM.lista('produtos'),
    col = EM.lista('catalogos').find((c) => c.id === fil.col),
    q = norm($('#busca').value).split(/\s+/).filter(Boolean),
    [de, ate] = ($('#faixa').value || '0-1e99').split('-').map(Number),
    o = $('#ordem').value;
  const base = t.filter(
      (p) =>
        (!col || (col.itens || []).includes(p.id)) &&
        (fil.cat !== '♥' || favs.includes(p.id)) &&
        q.every((w) =>
          norm([p.nome, p.marca, p.cat, p.desc, (p.cores || []).map((c) => c[0])].join(' ')).includes(w),
        ),
    ),
    naCat = base.filter((p) => !fil.cat || fil.cat === '♥' || p.cat === fil.cat),
    cd = (p) => (p.cores ? p.cores.map((c) => c[0]) : [p.marca]);
  const r = naCat.filter(
    (p) =>
      (!fil.tams.size || [...fil.tams].some((x) => +p.grade?.[x] > 0)) &&
      (!fil.cores.size || cd(p).some((c) => fil.cores.has(c))) &&
      (!$('#faixa').value || (p.preco >= de && p.preco <= ate)),
  );
  if (o === 'nome') r.sort((a, b) => a.nome.localeCompare(b.nome));
  if (o === 'menor') r.sort((a, b) => (a.preco || 1e9) - (b.preco || 1e9));
  if (o === 'maior') r.sort((a, b) => (b.preco || 0) - (a.preco || 0));
  $('#titProd').textContent =
    fil.cat === '♥'
      ? 'Favoritos'
      : col
        ? col.nome
        : fil.cat || (q.length ? `Busca: ${$('#busca').value.trim()}` : 'Catálogo');
  $('#subProd').textContent =
    (col ? col.desc + ' ' : '') + `${r.length} ${r.length === 1 ? 'peça' : 'peças'}`;
  $('#fCats').innerHTML =
    ['', ...cats()]
      .map(
        (c) =>
          `<a href="#${c ? slugCat(c) : 'produtos'}"${fil.cat === c && !fil.col ? ' aria-current="true"' : ''}>${esc(c || 'Tudo')}</a>`,
      )
      .join('') +
    EM.lista('catalogos')
      .map(
        (c) =>
          `<a href="#colecao-${esc(c.id)}"${fil.col === c.id ? ' aria-current="true"' : ''}>${esc(c.nome)}</a>`,
      )
      .join('');
  $('#fTams').innerHTML = TAMS(naCat)
    .map(
      (x) =>
        `<button type="button" data-ftam="${esc(x)}" aria-pressed="${fil.tams.has(x)}">${esc(x)}</button>`,
    )
    .join('');
  const cm = new Map();
  for (const p of naCat) {
    if (p.cores) p.cores.forEach(([n, h]) => cm.set(n, h));
    else if (p.marca && !cm.has(p.marca)) cm.set(p.marca, p.hex);
  }
  $('#fCores').innerHTML = [...cm]
    .filter(([, h]) => bola(h))
    .map(
      ([n, h]) =>
        `<button type="button" class="bo" style="--c:${h}" data-fcor="${esc(n)}" aria-pressed="${fil.cores.has(n)}" aria-label="${esc(n)}" title="${esc(n)}"><i></i></button>`,
    )
    .join('');
  const nf = fil.tams.size + fil.cores.size + ($('#faixa').value ? 1 : 0);
  $('#nFil').textContent = nf ? `(${nf})` : '';
  $('#grade').innerHTML = r.slice(0, fil.n).map(cartao).join('');
  $('#mais').hidden = r.length <= fil.n;
  $('#vazio').hidden = !!r.length;
  $('#vazio').textContent =
    fil.cat === '♥' && !favs.length
      ? 'Toque no coração das peças para guardá-las aqui.'
      : 'Nenhuma peça com esses filtros. Mude o tamanho ou a cor.';
}

const esc1 = { id: '', tam: '', cor: '' };
const tamBt = (p, sel, at) =>
  Object.entries(p.grade || {})
    .sort((a, b) => pos(a[0]) - pos(b[0]))
    .map(
      ([t, n]) =>
        `<button type="button" ${at}="${esc(t)}" aria-pressed="${sel === t}"${+n > 0 ? '' : ` disabled aria-label="${esc(t)}, esgotado"`}>${esc(t)}</button>`,
    )
    .join('');
const combina = (p) => {
  const t = EM.lista('produtos').filter((x) => +x.estoque > 0 && x.id !== p.id && x.mod !== p.mod),
    c = p.cat,
    al = ['Maiôs', 'Biquínis'].includes(c)
      ? ['Saídas']
      : c === 'Saídas'
        ? ['Maiôs', 'Biquínis']
        : c === 'Crochê'
          ? ['Crochê', 'Saídas']
          : [c],
    vis = new Set();
  return t
    .filter((x) => al.includes(x.cat))
    .sort((a, b) => (b.marca === p.marca) - (a.marca === p.marca))
    .filter((x) => !vis.has(x.mod) && vis.add(x.mod))
    .slice(0, 4);
};
function item() {
  const p = EM.lista('produtos').find((x) => x.id === atual),
    v = $('#vItem');
  if (!p) {
    v.innerHTML =
      '<section class="faixa lista"><h1>Peça não encontrada</h1><p style="margin:14px 0">Ela pode ter saído do catálogo.</p><a class="btn" href="#produtos">Ver catálogo</a></section>';
    return;
  }
  if (esc1.id !== p.id) {
    const d = Object.keys(p.grade || {}).filter((t) => +p.grade[t] > 0);
    Object.assign(esc1, { id: p.id, tam: d.length === 1 ? d[0] : '', cor: p.cores?.[0]?.[0] || '' });
  }
  const ir = irmaos(p),
    fs = (p.imgs?.length && p.imgs.includes(p.img) ? p.imgs : [p.img]).filter(imgOk),
    n = esc1.tam ? +p.grade?.[esc1.tam] : 0,
    rel = combina(p);
  v.innerHTML = `<section class="faixa lista"><p class="trilha"><a href="#inicio">Início</a> / <a href="#${slugCat(p.cat)}">${esc(p.cat)}</a></p><div class="det"><div class="gal${fs.length < 2 ? ' um' : ''}">${fs.map((f) => `<img src="${esc(srcDe({ img: f }))}" alt="${esc(p.nome)}">`).join('') || `<span class="sem">${LOGO}</span>`}</div><div class="info"><div><h1>${esc(p.nome)}</h1><div style="margin-top:12px">${precoH(p)}</div></div><p>${esc(p.desc)}</p>
  ${p.cores ? `<section><p class="rot">Cor: ${esc(esc1.cor)}</p><div class="pil">${p.cores.map(([c, h]) => `<button type="button" class="bo" style="--c:${h}" data-pcor="${esc(c)}" aria-pressed="${esc1.cor === c}" aria-label="${esc(c)}"><i></i></button>`).join('')}</div></section>` : ir.length > 1 ? `<section><p class="rot">Cor: ${esc(p.marca)}</p><div class="pil">${ir.map((x) => `<a class="bo" style="--c:${x.hex}" href="#item-${esc(x.id)}" aria-label="${esc(x.marca)}"${x.id === p.id ? ' aria-current="true"' : ''}><i></i></a>`).join('')}</div></section>` : ''}
  ${p.grade ? `<section><p class="rot"><span>Tamanho${esc1.tam ? ': ' + esc(esc1.tam) : ''}</span><button class="lnk" data-medidas>Guia de tamanhos</button></p><div class="pil">${tamBt(p, esc1.tam, 'data-ptam')}</div>${n && n < 3 ? `<p class="nota">${n === 1 ? 'Última unidade' : `Restam ${n} unidades`} nesse tamanho.</p>` : ''}</section>` : ''}
  <p class="erro" id="eItem" role="alert"></p><div class="acoes">${!p.preco ? `<a class="btn" href="${esc(zap('Olá! Qual o preço de: ' + p.nome + '?'))}">Consultar preço</a>` : +p.estoque > 0 ? `<button class="btn" id="compraJa">Pôr na sacola</button>` : '<button class="btn" disabled>Esgotado</button>'}<a class="txt" href="${esc(zap('Olá! Tenho uma dúvida sobre: ' + p.nome))}">Tirar dúvida</a></div>
  <div class="caixaR"><p class="rot" style="margin-bottom:10px">Frete e prazo</p><div data-frete="item"></div></div>${p.det?.length ? `<ul>${p.det.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>` : ''}</div></div>
  ${rel.length ? `<div class="rel"><div class="tit"><h2>Combine com</h2></div><div class="grade">${rel.map(cartao).join('')}</div></div>` : ''}</section>`;
  caixaFrete(
    $('[data-frete=item]', v),
    () => +p.peso || 0.3,
    () => Math.round((p.preco || 0) * 100),
  );
}
$('#vItem').addEventListener('click', (e) => {
  const b = e.target.closest('[data-ptam],[data-pcor],#compraJa');
  if (!b) return;
  const y = $('.gal', $('#vItem'))?.scrollLeft;
  if (b.id === 'compraJa') {
    const p = EM.acha('produtos', atual);
    if (p.grade && !esc1.tam) {
      $('#eItem').textContent = 'Escolha um tamanho.';
      $('#vItem .pil [data-ptam]:not(:disabled)')?.focus();
      return;
    }
    if (poe(chave(p.id, esc1.tam, esc1.cor), 1)) verSacola();
    return;
  }
  const at = b.dataset.ptam ? 'ptam' : 'pcor',
    val = b.dataset[at];
  esc1[at === 'ptam' ? 'tam' : 'cor'] = val;
  item();
  $('.gal', $('#vItem')).scrollLeft = y;
  $$(`[data-${at}]`, $('#vItem'))
    .find((x) => x.dataset[at] === val)
    ?.focus({ preventScroll: true });
});

const mt = {
  topo: 'top-cortininha',
  baixo: 'calcinha-borboleta',
  ct: 'Turquesa',
  cb: 'Turquesa',
  tt: '',
  tb: '',
  junto: true,
  at: 'topo',
};
const PEC = {
  topo: [
    ['top-cortininha', 'Cortininha'],
    ['top-cortinao', 'Cortinão'],
  ],
  baixo: [
    ['calcinha-borboleta', 'Borboleta'],
    ['calcinha-fio', 'Fio'],
    ['calcinha-argola', 'Argola'],
  ],
};

const FM = { 'top-cortininha': 'mt-cortininha', 'top-cortinao': 'mt-cortinao' },
  camadas = {};
const pixels = (u) =>
  new Promise((ok, no) => {
    const i = new Image();
    i.onload = () => {
      const c = document.createElement('canvas');
      c.width = i.naturalWidth;
      c.height = i.naturalHeight;
      const x = c.getContext('2d', { willReadFrequently: true });
      x.drawImage(i, 0, 0);
      ok(x.getImageData(0, 0, c.width, c.height));
    };
    i.onerror = no;
    i.src = srcDe({ img: u });
  });
const tinta = (h) => {
  const c = [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16)),
    y = (0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]) / 255,
    t = new Uint8ClampedArray(768);
  for (let l = 0; l < 256; l++) {
    const s = l / 128,
      p = s ** (1 - 0.62 * y),
      b = Math.min(1, Math.max(0, s - 1)) * (1 - y) * 48;
    for (let k = 0; k < 3; k++) t[l * 3 + k] = c[k] * p * (1 - 0.06 * y) + b;
  }
  return t;
};
async function desenho() {
  const n = FM[mt.topo],
    cor = (x) => EM.acha('produtos', mt.topo)?.cores?.find((c) => c[0] === x)?.[1] || '#17171b',
    v = [mt.topo, mt.ct, mt.cb].join();
  desenho.v = v;
  try {
    const [f, m] = await (camadas[n] ??= Promise.all([pixels(`img/${n}.webp`), pixels(`img/${n}-m.webp`)]));
    if (desenho.v !== v) return;
    const o = new ImageData(new Uint8ClampedArray(f.data), f.width, f.height),
      d = o.data,
      M = m.data,
      T = [tinta(cor(mt.ct)), tinta(cor(mt.cb))];
    for (let i = 0; i < d.length; i += 4)
      for (let q = 0; q < 2; q++) {
        const a = M[i + q] / 255;
        if (a > 0.01) {
          const l = M[i + 2] * 3;
          for (let k = 0; k < 3; k++) d[i + k] += (T[q][l + k] - d[i + k]) * a;
        }
      }
    const c = $('#tela'),
      z = $('#tela0');
    if (c.className) {
      z.width = c.width;
      z.height = c.height;
      z.className = c.className;
      z.getContext('2d').drawImage(c, 0, 0);
      c.classList.remove('entra');
      c.offsetWidth;
    }
    c.width = f.width;
    c.height = f.height;
    c.className = n + ' entra';
    c.getContext('2d').putImageData(o, 0, 0);
    c.setAttribute('aria-label', `Modelo com top ${mt.ct.toLowerCase()} e calcinha ${mt.cb.toLowerCase()}`);
  } catch {
    delete camadas[n];
  }
}
function monta() {
  const op = (k, tit, ci, ti) => {
    const p = EM.acha('produtos', mt[k]);
    if (!p) return '';
    if (mt[ti] && !(+p.grade?.[mt[ti]] > 0)) mt[ti] = '';
    return `<div class="peca${mt.at === k ? ' on' : ''}"><div class="cab"><b>${tit}</b><span>${rs(p.preco)}</span></div><div class="pil cortes">${PEC[k].map(([id, n]) => `<button type="button" data-m="${k}" data-v2="${id}" aria-pressed="${mt[k] === id}">${foto(EM.acha('produtos', id) || {})}${n}</button>`).join('')}</div><div class="pil cores" role="group" aria-label="Cor: ${tit}">${p.cores.map(([c, h]) => `<button type="button" class="bo" style="--c:${h}" data-m="${ci}" data-v2="${c}" aria-pressed="${mt[ci] === c}" aria-label="${c}" title="${c}"><i></i></button>`).join('')}</div><div class="pil tams" role="group" aria-label="Tamanho: ${tit}">${Object.entries(
      p.grade,
    )
      .map(
        ([t, n]) =>
          `<button type="button" data-m="${ti}" data-v2="${t}" aria-pressed="${mt[ti] === t}"${+n > 0 ? '' : ' disabled'}>${t}</button>`,
      )
      .join('')}</div></div>`;
  };
  const a = EM.acha('produtos', mt.topo),
    b = EM.acha('produtos', mt.baixo);
  $('#monte').hidden = !(a?.cores && b?.cores && a.grade && b.grade);
  if ($('#monte').hidden) return;
  const fal = !mt.tt ? 'do top' : !mt.tb ? 'da calcinha' : '',
    aba = (k, n, c, t) =>
      `<button type="button" data-m="at" data-v2="${k}" aria-pressed="${mt.at === k}"><b>${n}</b><small>${esc(c)}${t ? ', ' + t : ''}</small></button>`;
  $('#opMonte').innerHTML =
    `<div class="abas">${aba('topo', 'Top', mt.ct, mt.tt)}${aba('baixo', 'Calcinha', mt.cb, mt.tb)}</div>` +
    op('topo', 'Top', 'ct', 'tt') +
    op('baixo', 'Calcinha', 'cb', 'tb') +
    `<div class="tot"><strong>${rs(a.preco + b.preco)}</strong><button class="btn" type="button" data-m="ok">${fal ? `Escolher tamanho ${fal}` : 'Pôr na sacola'}</button></div><p class="nota">A foto mostra as cores. O corte está na miniatura.</p>`;
  desenho();
}
$('#opMonte').addEventListener('click', (e) => {
  const b = e.target.closest('[data-m]');
  if (!b) return;
  const { m, v2 } = b.dataset;
  if (m === 'ok') {
    if (!mt.tt || !mt.tb) {
      mt.at = mt.tt ? 'baixo' : 'topo';
      monta();
      $(`#opMonte .on .tams button:not(:disabled)`)?.focus({ preventScroll: true });
      return;
    }
    if (poe(chave(mt.topo, mt.tt, mt.ct), 1) && poe(chave(mt.baixo, mt.tb, mt.cb), 1)) verSacola();
    return;
  }
  if (m === 'ct' && mt.cb === mt.ct && mt.junto) mt.cb = v2;
  if (m === 'cb') mt.junto = false;
  mt[m] = v2;
  monta();
  $$('[data-m]', $('#opMonte'))
    .find((x) => x.dataset.m === m && x.dataset.v2 === v2)
    ?.focus({ preventScroll: true });
});

const calmo = matchMedia('(prefers-reduced-motion:reduce)');
{
  let marca = 0;
  const desliza = () => {
    marca = 0;
    if (calmo.matches) return;
    for (const m of $$('.px')) {
      const r = m.getBoundingClientRect();
      if (r.bottom < -50 || r.top > innerHeight + 50 || !r.height) continue;
      const k = (r.top + r.height / 2 - innerHeight / 2) / (innerHeight + r.height);
      m.firstElementChild.style.transform = `translate3d(0,${(k * -13).toFixed(2)}%,0) scale(1.14)`;
    }
  };
  const pede = () => {
    marca ||= requestAnimationFrame(desliza);
  };
  addEventListener('scroll', pede, { passive: true });
  addEventListener('resize', pede);
  addEventListener('hashchange', () => setTimeout(pede, 60));
  setTimeout(pede, 60);
}
{
  const cv = $('#mar'),
    im = $('.onda img'),
    gl = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';

  const FS = `precision highp float;varying vec2 v;uniform sampler2D i;uniform vec2 c,o;uniform float t;
float praia(float y){return y<.21?mix(.165,.33,y/.21):y<.51?mix(.33,.565,(y-.21)/.3):y<.69?mix(.565,.665,(y-.51)/.18):mix(.665,.80,(y-.69)/.31);}
void main(){vec2 u=vec2(v.x,1.-v.y)*c+o;float d=u.x-praia(u.y);
float vai=sin(t*.55+u.y*2.2)*.6+sin(t*.31+u.y*5.+1.)*.4;
float beira=smoothstep(-.06,.06,d);
vec2 q=u+vec2(.8,-.6)*beira*(.026*vai);
float a=smoothstep(.0,.22,d);
q+=a*vec2(sin(u.y*34.+t*1.3)+sin(u.y*19.-u.x*23.+t*.9),cos(u.x*29.+t*1.1)+cos(u.x*17.+u.y*21.-t*.8))*.0021;
vec3 k=texture2D(i,clamp(q,.001,.999)).rgb;float l=dot(k,vec3(.3,.59,.11));
k+=a*smoothstep(.62,.95,l)*.16*sin(t*2.1+u.x*47.+u.y*31.);
gl_FragColor=vec4(k,1.);}`;
  if (gl) {
    const pg = gl.createProgram();
    for (const [t, x] of [
      [gl.VERTEX_SHADER, VS],
      [gl.FRAGMENT_SHADER, FS],
    ]) {
      const h = gl.createShader(t);
      gl.shaderSource(h, x);
      gl.compileShader(h);
      gl.attachShader(pg, h);
    }
    gl.linkProgram(pg);
    if (gl.getProgramParameter(pg, gl.LINK_STATUS)) {
      gl.useProgram(pg);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.bindAttribLocation(pg, 0, 'p');
      const lp = gl.getAttribLocation(pg, 'p');
      gl.enableVertexAttribArray(lp);
      gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
      const U = (n) => gl.getUniformLocation(pg, n),
        uc = U('c'),
        uo = U('o'),
        ut = U('t');
      let vendo = false,
        roda = 0,
        ult = 0,
        pronto = false;
      const mede = () => {
        const w = cv.clientWidth,
          h = cv.clientHeight;
        if (!w || !pronto) return;
        const e = Math.min(devicePixelRatio || 1, 1.5, 1600 / w);
        cv.width = w * e;
        cv.height = h * e;
        gl.viewport(0, 0, cv.width, cv.height);
        const ra = w / h,
          ri = im.naturalWidth / im.naturalHeight,
          cx = 0.93 * Math.min(1, ra / ri),
          cy = 0.93 * Math.min(1, ri / ra);
        gl.uniform2f(uc, cx, cy);
        gl.uniform2f(uo, (1 - cx) * 0.62, (1 - cy) * 0.6);
      };
      const quadro = (t) => {
        roda = 0;
        if (!vendo || document.hidden) return;
        if (t - ult > 30) {
          ult = t;
          gl.uniform1f(ut, t / 1000);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
          cv.style.opacity = 1;
        }
        if (!calmo.matches) roda = requestAnimationFrame(quadro);
      };
      const vai = () => {
        if (vendo && pronto && !roda) roda = requestAnimationFrame(quadro);
      };
      im.decode()
        .then(() => {
          gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
          for (const [k, x] of [
            [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
            [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
            [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
            [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
          ])
            gl.texParameteri(gl.TEXTURE_2D, k, x);
          pronto = true;
          mede();
          vai();
        })
        .catch(() => {});
      new ResizeObserver(() => {
        mede();
        vai();
      }).observe(cv);
      new IntersectionObserver((e) => {
        vendo = e[0].isIntersecting;
        vai();
      }).observe(cv);
      document.addEventListener('visibilitychange', vai);
      cv.addEventListener('webglcontextlost', () => {
        cv.style.display = 'none';
      });
    }
  }
}

function vitrine() {
  casa();
  if (vista === 'inicio') monta();
  if (vista === 'produtos') lista();
  if (vista === 'item') item();
  if (vista === 'compra') telaCompra();
  if (vista === 'conta') telaConta();
  contar();
}

const dlg = $('#dlg');
function abre(h, c = '') {
  dlg.className = c;
  dlg.innerHTML = '<button class="x" data-fecha aria-label="Fechar">×</button>' + h;
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0;
}
function verSacola() {
  const it = linhas();
  if (!it.length)
    return abre(
      '<div class="cx"><h2>Sacola</h2><p>Sua sacola está vazia.</p><a class="btn" href="#produtos" data-fecha>Ver peças</a></div>',
      'lado',
    );
  const s = subt(),
    g = EM.compra.cfg().gratis,
    falta = g - s;
  abre(
    `<div class="cx"><h2>Sacola</h2><p>${falta > 0 ? `Faltam ${c2(falta)} para o PAC grátis.` : '<b class="gratis">Você ganhou PAC grátis.</b>'}</p><div class="barra"><i style="width:${Math.min(100, (s / g) * 100)}%"></i></div>${it.map((l) => `<div class="item">${foto(l.p)}<div><b>${esc(l.p.nome)}</b><br><small>${esc([l.cor, l.tam].filter(Boolean).join(', '))}</small><br>${rs(l.p.preco * l.q)}</div><div class="qt"><button data-n="-1" data-k="${esc(l.k)}" aria-label="Tirar um ${esc(l.nome)}">−</button><span>${l.q}</span><button data-n="1" data-k="${esc(l.k)}" aria-label="Mais um ${esc(l.nome)}"${l.q >= l.max ? ' disabled' : ''}>+</button></div></div>`).join('')}
  <p class="soma tt"><span>Subtotal</span><span>${c2(s)}</span></p><a class="btn" href="#finalizar" data-fecha>Finalizar compra</a><h3 style="margin-top:10px">Calcular frete</h3><div data-frete="sac"></div></div>`,
    'lado',
  );
  caixaFrete($('[data-frete=sac]', dlg), pesoT, subt);
}
const medidas = () =>
  abre(
    '<div class="cx"><h2>Guia de tamanhos</h2><p>Medidas do corpo em centímetros. Valores de referência, a loja confirma.</p><table><tr><th>Tamanho</th><th>Busto</th><th>Cintura</th><th>Quadril</th></tr>' +
      [
        ['P / 38', '84 a 88', '66 a 70', '92 a 96'],
        ['M / 40', '88 a 94', '70 a 76', '96 a 102'],
        ['G / 42', '94 a 100', '76 a 82', '102 a 108'],
        ['GG / 44', '100 a 106', '82 a 88', '108 a 114'],
        ['XGG / 46', '106 a 112', '88 a 95', '114 a 120'],
        ['X1 / 48', '112 a 118', '95 a 102', '120 a 126'],
        ['X2 / 50', '118 a 124', '102 a 109', '126 a 132'],
        ['52', '124 a 130', '109 a 116', '132 a 138'],
      ]
        .map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`)
        .join('') +
      '</table></div>',
  );

const dados = {
  nome: '',
  fone: '',
  email: '',
  ent: 'retirar',
  cep: '',
  rua: '',
  num: '',
  comp: '',
  bairro: '',
  cidade: '',
  uf: '',
  pag: 'Pix',
};
const opsF = () => EM.cotar(dados.cep, pesoT(), subt()),
  freteDe = () =>
    dados.ent === 'retirar'
      ? { nome: 'Retirada na loja', preco: 0 }
      : opsF().ops?.find((o) => o.id === dados.ent);
const resumoC = () => {
  const s = subt(),
    f = freteDe();
  return `<h2 style="font-size:26px">Resumo</h2>${linhas()
    .map(
      (l) =>
        `<div class="item">${foto(l.p)}<div><b>${esc(l.p.nome)}</b><br><small>${esc([l.cor, l.tam].filter(Boolean).join(', '))} · ${l.q} un.</small></div><b>${rs(l.p.preco * l.q)}</b></div>`,
    )
    .join(
      '',
    )}<p class="soma"><span>Peças</span><span>${c2(s)}</span></p><p class="soma"><span>${f ? f.nome : 'Frete'}</span><span>${f ? (f.preco ? c2(f.preco) : 'Grátis') : 'Informe o CEP'}</span></p><p class="soma tt"><span>Total</span><span>${c2(s + (f?.preco || 0))}</span></p>`;
};
const op = (g, v, t, d, p = '') =>
  `<label class="op"><input type="radio" name="${g}" value="${v}"${dados[g] === v ? ' checked' : ''}><span style="flex:1"><b>${t}</b><small>${d}</small></span>${p ? `<b>${p}</b>` : ''}</label>`;
const entregas = () => {
  const r = soCep(dados.cep).length === 8 ? opsF() : {};
  if (dados.ent !== 'retirar' && !r.ops?.some((o) => o.id === dados.ent)) dados.ent = r.ops?.[0].id || 'pac';
  return (
    op('ent', 'retirar', 'Retirar na loja', 'Divishop, loja 89A, 2º piso', 'Grátis') +
    (r.erro ? `<p class="erro">${r.erro}</p>` : '') +
    (r.ops || [])
      .map((o) => op('ent', o.id, o.nome, prazo(o.dias), o.preco ? c2(o.preco) : 'Grátis'))
      .join('')
  );
};
const cp = (n, r, g, x = '') =>
  `<label class="campo ${g}">${r}<input id="c-${n}" name="${n}" value="${esc(dados[n])}" ${x}></label>`;
function telaCompra() {
  const v = $('#vCompra');
  if (!linhas().length) {
    v.innerHTML =
      '<section class="faixa lista"><h1>Sacola vazia</h1><p style="margin:14px 0">Escolha uma peça para comprar.</p><a class="btn" href="#produtos">Ver catálogo</a></section>';
    return;
  }
  if ($('#fCompra')) {
    $('#rCompra').innerHTML = resumoC();
    $('#oEnt').innerHTML = entregas();
    return;
  }
  if (!dados.cep && cep) dados.cep = mascara(cep);
  v.innerHTML = `<section class="faixa lista"><h1>Finalizar compra</h1><div class="compra"><form id="fCompra" novalidate>
  <fieldset><legend>Seus dados</legend><div class="dois">${cp('nome', 'Nome completo', 'g6', 'autocomplete="name" maxlength="80"')}${cp('fone', 'WhatsApp com DDD', 'g3', 'type="tel" autocomplete="tel" maxlength="20" placeholder="(37) 5550-0100"')}${cp('email', 'E-mail', 'g3', 'type="email" autocomplete="email" maxlength="90"')}</div></fieldset>
  <fieldset><legend>Entrega</legend><div class="dois" style="margin-bottom:14px">${cp('cep', 'CEP', 'g3', 'inputmode="numeric" autocomplete="postal-code" maxlength="9" placeholder="00000-000"')}</div><div id="oEnt" aria-live="polite">${entregas()}</div><div class="dois" id="cEnd" style="margin-top:14px">${cp('rua', 'Rua', 'g4 m', 'autocomplete="address-line1" maxlength="90"')}${cp('num', 'Número', 'g2 m', 'maxlength="10"')}${cp('comp', 'Complemento', 'g3', 'maxlength="50" autocomplete="address-line2"')}${cp('bairro', 'Bairro', 'g3', 'maxlength="60"')}${cp('cidade', 'Cidade', 'g4 m', 'autocomplete="address-level2" maxlength="60"')}${cp('uf', 'Estado', 'g2 m', 'maxlength="2" autocomplete="address-level1"')}</div></fieldset>
  <fieldset><legend>Pagamento</legend>${op('pag', 'Pix', 'Pix', 'Aprovação na hora')}${op('pag', 'Cartão', 'Cartão de crédito', 'Digitado na página segura do intermediador')}${op('pag', 'Boleto', 'Boleto', 'Aprovação em até 2 dias úteis')}</fieldset>
  <div><p class="erro" id="eCompra" role="alert"></p><button class="btn" style="width:100%;margin:8px 0">Fazer pedido</button><small class="nota">Loja de teste. Nenhum valor é cobrado. Use dados fictícios. <a href="#privacidade">Política de privacidade</a></small></div></form><aside class="resumo" id="rCompra">${resumoC()}</aside></div></section>`;
  $('#cEnd').hidden = dados.ent === 'retirar';
}
const redes = () => {
  $('#oEnt').innerHTML = entregas();
  $('#rCompra').innerHTML = resumoC();
  $('#cEnd').hidden = dados.ent === 'retirar';
};

async function buscaCep(c) {
  const r = opsF();
  if (r.uf) {
    dados.uf = r.uf;
    $('#c-uf').value = r.uf;
  }
  try {
    const j = await (
      await fetch(`https://viacep.com.br/ws/${c}/json/`, { signal: AbortSignal.timeout(4000) })
    ).json();
    if (j.erro || soCep(dados.cep) !== c || !$('#fCompra')) return;
    for (const [k, x] of [
      ['rua', j.logradouro],
      ['bairro', j.bairro],
      ['cidade', j.localidade],
      ['uf', j.uf],
    ])
      if (x) {
        dados[k] = x;
        $('#c-' + k).value = x;
      }
  } catch {}
}
$('#vCompra').addEventListener('input', (e) => {
  const t = e.target;
  if (!(t.name in dados)) return;
  if (t.name === 'cep') t.value = mascara(t.value);
  dados[t.name] = t.value;
  if (t.name === 'cep') {
    const c = soCep(t.value);
    if (c.length === 8) {
      cep = c;
      gravar('ps-cep', c);
      if (dados.ent === 'retirar' && !opsF().erro) dados.ent = opsF().ops[0].id;
      buscaCep(c);
    }
    redes();
  } else if (t.type === 'radio') {
    $('#rCompra').innerHTML = resumoC();
    $('#cEnd').hidden = dados.ent === 'retirar';
  }
});
$('#vCompra').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target,
    falha = (t, c) => {
      $('#eCompra').textContent = t;
      if (c) f.elements[c].focus();
    },
    v = Object.fromEntries(Object.entries(dados).map(([k, x]) => [k, x.trim()]));
  if (v.nome.length < 3) return falha('Escreva seu nome.', 'nome');
  if (v.fone.replace(/\D/g, '').length < 10) return falha('Escreva o WhatsApp com DDD.', 'fone');
  if (!/^\S+@\S+\.\S+$/.test(v.email)) return falha('Escreva um e-mail válido.', 'email');
  if (v.ent !== 'retirar') {
    const r = opsF();
    if (r.erro) return falha(r.erro, 'cep');
    for (const [k, t] of [
      ['rua', 'Escreva a rua.'],
      ['num', 'Escreva o número.'],
      ['bairro', 'Escreva o bairro.'],
      ['cidade', 'Escreva a cidade.'],
      ['uf', 'Escreva o estado.'],
    ])
      if (!v[k]) return falha(t, k);
  }
  const r = EM.compra.criar(
    { ...v, peso: pesoT() },
    linhas().map((l) => [l.k, l.q]),
  );
  if (r.erro) return falha(r.erro);
  gravar('ps-meus', [r.o.n, ...meus()]);
  EM.zeraCarrinho();
  $('#vCompra').innerHTML = '';
  location.hash = 'pedido-' + r.o.n;
});
const PASSOS = ['Aguardando pagamento', 'Pago', 'Em separação', 'Enviado', 'Entregue'],
  meus = () => ler('ps-meus', []);
function telaConta() {
  const v = $('#vConta');
  if (!atual) {
    const l = meus()
      .map((n) => EM.compra.pedido(n))
      .filter(Boolean);
    v.innerHTML = `<section class="faixa lista"><h1>Meus pedidos</h1><p class="nota" style="margin:8px 0 20px">Compras feitas neste navegador.</p>${l.map((o) => `<a class="ped" href="#pedido-${o.n}"><span><b>Pedido ${o.n}</b><small>${new Date(o.t).toLocaleDateString('pt-BR')}, ${o.it.map((i) => `${i.q}x ${esc(i.nome)}`).join(' + ')}</small></span><span class="st">${esc(o.st)}</span><b>${c2(EM.compra.total(o))}</b></a>`).join('') || '<p style="margin-bottom:18px">Nenhuma compra ainda.</p><a class="btn" href="#produtos">Ver catálogo</a>'}</section>`;
    return;
  }
  const o = meus().includes(+atual) && EM.compra.pedido(atual);
  if (!o) {
    v.innerHTML =
      '<section class="faixa lista"><h1>Pedido não encontrado</h1><p style="margin:14px 0">Ele aparece só no navegador da compra.</p><a class="btn" href="#produtos">Ver catálogo</a></section>';
    return;
  }
  const esp = o.st === PASSOS[0],
    canc = o.st === 'Cancelado',
    k = PASSOS.indexOf(o.st),
    ret = !o.ent.startsWith('Entrega'),
    nomes = ret
      ? ['Pagamento', 'Pago', 'Em separação', 'Pronto para retirar', 'Retirado']
      : ['Pagamento', 'Pago', 'Em separação', 'A caminho', 'Entregue'];
  v.innerHTML = `<section class="faixa lista"><p class="trilha"><a href="#pedidos">Meus pedidos</a> / ${o.n}</p><h1>${esp ? 'Falta só o pagamento' : canc ? 'Pedido cancelado' : o.st === 'Entregue' ? 'Pedido concluído' : 'Compra confirmada'}</h1><div class="compra"><div>
  <p>Pedido <b>${o.n}</b>, em nome de ${esc(o.nome)}.</p>${canc ? '<p style="margin:12px 0 20px">Nada foi cobrado. As peças voltaram ao estoque.</p><a class="btn" href="#produtos">Ver catálogo</a>' : `<ol class="passos">${nomes.map((n, i) => `<li${i <= k ? ' class="ok"' : ''}${i === k ? ' aria-current="step"' : ''}>${n}</li>`).join('')}</ol>`}
  ${esp ? `<div class="sim"><h3>Pagamento de demonstração</h3><p>${o.pag === 'Pix' ? 'Aqui apareceria o QR Code do Pix.' : o.pag === 'Boleto' ? 'Aqui apareceria o boleto.' : 'Aqui abriria a página segura do cartão.'} Escolha o resultado para testar.</p><div class="acoes"><button class="btn" data-paga="1">Simular aprovação</button><button class="btn linha" data-paga="">Simular recusa</button></div></div>` : canc ? '' : `<p style="margin-bottom:14px">${ret ? 'Avisaremos quando estiver pronto para retirar.' : 'Avisaremos quando sair para entrega.'}</p>`}
  <p style="margin-top:16px"><a href="${esc(zap(`Olá! Tenho uma dúvida sobre o pedido ${o.n}.`))}">Falar sobre este pedido</a></p></div>
  <aside class="resumo"><h2 style="font-size:26px">Resumo</h2>${o.it
    .map((i) => {
      const p = EM.acha('produtos', i.sku);
      return `<div class="item">${p ? foto(p) : '<span></span>'}<div><b>${esc(i.nome)}</b><br><small>${i.q} × ${c2(i.preco)}</small></div><b>${c2(i.q * i.preco)}</b></div>`;
    })
    .join(
      '',
    )}<p class="soma"><span>${esc(o.ent)}</span><span>${o.frete ? c2(o.frete) : 'Grátis'}</span></p><p class="soma"><span>Pagamento</span><span>${esc(o.pag)}</span></p><p class="soma tt"><span>Total</span><span>${c2(EM.compra.total(o))}</span></p></aside></div></section>`;
}
$('#vConta').addEventListener('click', (e) => {
  const b = e.target.closest('[data-paga]');
  if (!b) return;
  EM.compra.pagar(atual, !!b.dataset.paga);
  scrollTo(0, 0);
});

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-fecha],[data-n],[data-fav],[data-medidas],[data-ftam],[data-fcor]');
  if (!b) {
    if (e.target === dlg) dlg.close();
    return;
  }
  const d = b.dataset;
  if ('fecha' in d) dlg.close();
  else if (d.n) {
    poe(d.k, +d.n);
    verSacola();
    if (vista === 'compra') telaCompra();
  } else if ('medidas' in d) medidas();
  else if (d.fav) {
    const id = d.fav,
      tem = favs.includes(id);
    favs = tem ? favs.filter((x) => x !== id) : [...favs, id];
    gravar('ps-fav', favs);
    if (fil.cat === '♥' && vista === 'produtos') vitrine();
    else for (const x of $$('[data-fav]')) if (x.dataset.fav === id) x.setAttribute('aria-pressed', !tem);
    avisar(tem ? 'Saiu dos favoritos' : 'Guardado nos favoritos');
  } else {
    const k = d.ftam ? 'tams' : 'cores',
      x = d.ftam || d.fcor;
    fil[k].has(x) ? fil[k].delete(x) : fil[k].add(x);
    fil.n = 16;
    vitrine();
    $$(d.ftam ? '[data-ftam]' : '[data-fcor]')
      .find((y) => (y.dataset.ftam || y.dataset.fcor) === x)
      ?.focus({ preventScroll: true });
  }
});
dlg.addEventListener('close', () => document.body.append($('#aviso')));
$('#abreSac').onclick = verSacola;
$('#abreMenu').onclick = () =>
  abre(
    `<div class="cx"><p class="marca"><span><small>Porto das</small><b>sereias</b></span></p><nav aria-label="Menu">${cats()
      .map((c) => `<a href="#${slugCat(c)}" data-fecha>${esc(c)}</a>`)
      .join(
        '',
      )}<a href="#monte" data-fecha>Monte seu biquíni</a><a href="#pedidos" data-fecha>Meus pedidos</a><a href="#loja" data-fecha>A loja</a></nav></div>`,
    'lado esq',
  );
let manter = 0;
const zera = () => {
  fil.cat = '';
  fil.col = '';
  fil.n = 16;
  fil.tams.clear();
  fil.cores.clear();
  $('#busca').value = '';
  $('#faixa').value = '';
};
$('#fBusca').addEventListener('submit', (e) => {
  e.preventDefault();
  const q = $('#busca').value;
  if (!q.trim()) {
    $('#busca').focus();
    return;
  }
  zera();
  $('#busca').value = q;
  manter = 1;
  if (location.hash === '#produtos') rota();
  else location.hash = 'produtos';
});
$('#busca').addEventListener('input', () => {
  if (vista === 'produtos') {
    fil.n = 16;
    vitrine();
  }
});
for (const s of ['#ordem', '#faixa'])
  $(s).addEventListener('change', () => {
    fil.n = 16;
    vitrine();
  });
$('#mais').onclick = () => {
  fil.n += 16;
  vitrine();
};
$('#limpa').onclick = () => {
  fil.tams.clear();
  fil.cores.clear();
  $('#faixa').value = '';
  vitrine();
};

function rota() {
  const h = location.hash.slice(1),
    pn = h === 'painel';
  $('#site').hidden = pn;
  $('#painel').hidden = !pn;
  if (dlg.open) dlg.close();
  $('#aviso').classList.remove('on');
  EM.painel(pn);
  if (pn) {
    scrollTo(0, 0);
    return;
  }
  let alvo = '';
  if (h.startsWith('item-')) {
    vista = 'item';
    atual = h.slice(5);
  } else if (h === 'finalizar') {
    vista = 'compra';
    $('#vCompra').innerHTML = '';
  } else if (h === 'pedidos' || h.startsWith('pedido-')) {
    vista = 'conta';
    atual = h.slice(7).replace(/^s$/, '');
  } else if (h === 'privacidade') vista = h;
  else if (['produtos', 'favoritos'].includes(h) || h.startsWith('cat-') || h.startsWith('colecao-')) {
    vista = 'produtos';
    if (!manter) zera();
    manter = 0;
    if (h === 'favoritos') fil.cat = '♥';
    if (h.startsWith('colecao-')) fil.col = h.slice(8);
    if (h.startsWith('cat-')) fil.cat = cats().find((c) => slugCat(c) === h) || '';
  } else {
    vista = 'inicio';
    alvo = h;
  }
  for (const v of $$('[data-v]')) v.hidden = v.dataset.v !== vista;
  vitrine();
  const el = alvo && alvo !== 'inicio' && document.getElementById(alvo);
  if (el) el.scrollIntoView();
  else scrollTo({ top: 0, behavior: 'instant' });
}
addEventListener('hashchange', rota);

async function inicio() {
  EM.local = ler('ps-local', EM.local);
  try {
    EM.base = window.CATALOGO || (await (await fetch('produtos.json')).json());
  } catch {
    avisar('O catálogo não carregou. Atualize a página.');
  }
  EM.iniciar();
  EM.ouvintes.push(() => {
    if (!$('#site').hidden) vitrine();
  });
  rota();
  caixaFrete(
    $('[data-frete=casa]'),
    () => (linhas().length ? pesoT() : 0.3),
    () => (linhas().length ? subt() : 0),
  );

  const volta = (d) => {
    if (!d) return;
    $('#busca').value = d.b || '';
    Object.assign(mt, d.m);
    Object.assign(dados, d.d);
    vitrine();
  };
  const h = window.claude?.hot;
  h?.snapshot?.(() => ({ b: $('#busca').value, m: mt, d: dados }));
  if (h?.ready) h.ready(volta);
  else volta(h?.data);
}
document.addEventListener('DOMContentLoaded', inicio);
