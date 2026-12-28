const { ler, gravar, esc, norm, slug, imgOk, srcDe, LOGO } = EM.util;
export { norm };
export const STS = ['Aguardando pagamento', 'Pago', 'Em separação', 'Enviado', 'Entregue', 'Cancelado'];
export const PERM = [
  ['vendas', 'Ver faturamento e clientes'],
  ['pedidos', 'Atender pedidos'],
  ['estoque', 'Mudar estoque'],
  ['precos', 'Mudar preços'],
  ['produtos', 'Cadastrar e editar produtos'],
  ['catalogos', 'Montar catálogos'],
  ['equipe', 'Gerenciar funcionários e histórico'],
];
export const CARGO = {
  Dono: PERM.map((x) => x[0]),
  Gerente: ['vendas', 'pedidos', 'estoque', 'precos', 'produtos', 'catalogos'],
  Vendedor: ['pedidos', 'estoque'],
  Estoquista: ['estoque'],
};
const FRETE = { gratis: 39900, local: 1200, ajuste: 0, preparo: 1 };
export const META = 3500000;
const TESTE = [
  ['101', 'Marcos Dias', 'Dono', 'dono123'],
  ['201', 'Paula Reis', 'Gerente', 'gerente123'],
  ['301', 'Renato Luz', 'Vendedor', 'venda123'],
  ['302', 'Clara Souza', 'Vendedor', 'venda456'],
  ['401', 'Bia Campos', 'Estoquista', 'estoque123'],
].map(([id, nome, cargo, teste]) => ({ id, nome, cargo, perms: CARGO[cargo], ativo: true, teste }));

export const cents = (t) => {
  t = String(t).replace(/[^\d.,]/g, '');
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
  return t === '' || isNaN(t) ? NaN : Math.round(t * 100);
};
export const pic = (p) => (imgOk(p.foto) ? `<img src="${esc(srcDe({ img: p.foto }))}" alt="">` : LOGO);
export const total = (o) => o.it.reduce((a, i) => a + i.q * i.preco, 0) + o.frete;

const KEY = 'ps-loja',
  cfg0 = () => ({ tema: 'light', paleta: 'sereia', meta: META, frete: { ...FRETE } });
let L = null,
  ses = null,
  versao = 0;
export let S = {
  mov: [],
  inv: { aberto: null, feitos: [] },
  p: [],
  o: [],
  c: [],
  log: [],
  lidas: [],
  equipe: TESTE,
  cfg: cfg0(),
  eu: null,
};
const ouvintes = new Set();
export const assinar = (f) => {
    ouvintes.add(f);
    return () => ouvintes.delete(f);
  },
  lerVersao = () => versao;
const deSite = (p) => ({
  sku: p.id,
  nome: p.nome,
  marca: p.marca || '',
  cat: p.cat || 'Outros',
  preco: Math.round((p.preco || 0) * 100),
  de: Math.round((p.de || 0) * 100),
  est: Math.max(0, +p.estoque || 0),
  min: p.min ?? (p.cat === 'Crochê' ? 1 : 3),
  grade: p.grade || null,
  estimado: !!(p.preco && p.est),
  desc: p.desc || '',
  foto: p.img || '',
  ativo: p.visivel !== false,
});
const LIM = 30 * 6e4,
  sessao = () => {
    if (!ses || Date.now() - ses.t > LIM) return null;
    const f = equipe().find((x) => x.id === ses.id);
    return f?.ativo ? f : null;
  };
const equipe = () => ler('ps-equipe', null) || TESTE;
const lerMov = () => ler('ps-mov', []),
  lerInv = () => ler('ps-inv', null) || { aberto: null, feitos: [] };
const reler = () => {
  S = {
    mov: lerMov(),
    inv: lerInv(),
    p: EM.lista('produtos', true).map(deSite),
    c: EM.lista('catalogos', true),
    o: L.o,
    cfg: L.cfg,
    lidas: L.lidas,
    log: ler('ps-log', []),
    equipe: equipe(),
    eu: sessao(),
  };
  versao++;
  ouvintes.forEach((f) => f());
};
const save = () => {
  const ok = gravar(KEY, L);
  EM.mudou();
  return ok;
};
export const P = (s) => S.p.find((p) => p.sku === s);
export const pode = (x) => !!sessao()?.perms.includes(x);
const log = (t) => {
  const l = ler('ps-log', []),
    f = sessao();
  l.unshift({ d: Date.now(), id: f?.id || '–', nome: f?.nome || 'Sem login', t });
  gravar('ps-log', l.slice(0, 300));
};

const comTam = (p, r) => {
  const t = Object.keys(p.grade || {});
  return p.nome + (t.length > 1 ? `, tam. ${t[Math.floor(r * t.length)]}` : '');
};
const semente = () => {
  let x = 7;
  const rnd = () => (x = (x * 16807) % 2147483647) / 2147483647,
    out = [],
    ps = EM.base.produtos.filter((p) => p.preco).map(deSite),
    pesos = ps.map((p) => p.preco ** -0.35),
    soma = pesos.reduce((a, b) => a + b, 0),
    sorteia = () => {
      let k = rnd() * soma;
      return ps[pesos.findIndex((w) => (k -= w) < 0)] || ps[0];
    };
  if (!ps.length) return [];
  const hoje = new Date(),
    D = Math.round((hoje - new Date(hoje.getFullYear() - 1, 0, 1)) / 864e5);
  let n = 2000;
  for (let d = 0; d <= D; d++) {
    const dia = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - d),
      sem = dia.getDay(),
      taxa =
        (0.75 + 0.5 * (1 - d / D) + (dia.getMonth() === 11 ? 0.4 : 0)) *
        (sem === 0 ? 0.25 : sem === 6 ? 1.3 : 1);
    for (let j = 0; j < 5; j++) {
      const vai = rnd() <= taxa * 0.8,
        h = 9 + Math.floor((rnd() + rnd()) * 5.5),
        m = Math.floor(rnd() * 60),
        t = new Date(dia).setHours(h, m, 0, 0);
      if (!vai || t > Date.now() - 36e5) continue;
      const a = sorteia(),
        b = sorteia(),
        it = [{ sku: a.sku, nome: comTam(a, rnd()), q: rnd() < 0.85 ? 1 : 2, preco: a.preco }];
      if (b !== a && rnd() < 0.45) it.push({ sku: b.sku, nome: comTam(b, rnd()), q: 1, preco: b.preco });
      const e = rnd() < 0.62,
        p = rnd(),
        z = rnd(),
        c = String(1 + Math.floor(rnd() ** 1.5 * 42)).padStart(2, '0'),
        sub = it.reduce((s, i) => s + i.q * i.preco, 0),
        st =
          z < 0.07
            ? 'Cancelado'
            : d < 1
              ? z < 0.5
                ? 'Pago'
                : 'Aguardando pagamento'
              : d < 3
                ? z < 0.5
                  ? 'Pago'
                  : 'Em separação'
                : d < 5 && e
                  ? 'Enviado'
                  : 'Entregue';
      out.push({
        n: n--,
        t,
        nome: 'Cliente exemplo ' + c,
        fone: '(37) 5550-01' + c,
        ent: e
          ? `Entrega: Rua Exemplo, 1${c}, ${['Divinópolis, MG', 'Belo Horizonte, MG', 'São Paulo, SP', 'Rio de Janeiro, RJ', 'Vitória, ES'][+c % 5]} (${+c % 5 ? 'PAC' : 'Motoboy'})`
          : 'Retirar na loja',
        frete: e && sub < FRETE.gratis ? [1200, 2190, 2690, 2690, 2690][+c % 5] : 0,
        pag: p < 0.52 ? 'Pix' : p < 0.95 ? 'Cartão' : 'Boleto',
        st,
        resp:
          st === 'Pago' || st === 'Aguardando pagamento' ? '' : rnd() < 0.56 ? 'Renato Luz' : 'Clara Souza',
        ex: true,
        it,
      });
    }
  }
  return out;
};
export const iniciar = () => {
  try {
    ses = JSON.parse(sessionStorage.getItem('ps-sessao'));
  } catch {}
  L = ler(KEY, null);
  if (!L?.o) L = { o: semente(), cfg: cfg0(), lidas: [] };
  L.cfg = { ...cfg0(), ...L.cfg };
  L.cfg.frete = { ...FRETE, ...L.cfg.frete };
  L.lidas ??= [];
  EM.ouvintes.push(reler);
  reler();
};
addEventListener('storage', (e) => {
  if (!L || !['ps-loja', 'ps-local', 'ps-equipe', 'ps-log', 'ps-mov', 'ps-inv'].includes(e.key)) return;
  L = ler(KEY, L);
  EM.local = ler('ps-local', { produtos: {}, catalogos: {} });
  EM.mudou();
});

const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
async function cifra(s, sal) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(s), 'PBKDF2', false, [
    'deriveBits',
  ]);
  return hex(
    await crypto.subtle.deriveBits(
      { name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(sal), iterations: 210000 },
      k,
      256,
    ),
  );
}
const novaSenha = async (s) => {
  const sal = hex(crypto.getRandomValues(new Uint8Array(16)));
  return { sal, hash: await cifra(s, sal) };
};
const confere = async (f, s) => (f.hash ? (await cifra(s, f.sal)) === f.hash : !!f.teste && f.teste === s);
const senhaRuim = (s, f) =>
  s.length < 8
    ? 'Use pelo menos 8 caracteres.'
    : !/[a-z]/i.test(s) || !/\d/.test(s)
      ? 'Misture letras e números.'
      : s === f.id || norm(s).includes(norm(f.nome.split(' ')[0]))
        ? 'Não use o nome nem o ID.'
        : '';
const guarda = () => {
  try {
    ses ? sessionStorage.setItem('ps-sessao', JSON.stringify(ses)) : sessionStorage.removeItem('ps-sessao');
  } catch {}
};
for (const e of ['pointerdown', 'keydown'])
  addEventListener(
    e,
    () => {
      if (ses && Date.now() - ses.t < LIM) {
        ses.t = Date.now();
        guarda();
      }
    },
    true,
  );
setInterval(() => {
  if (ses && !sessao()) {
    ses = null;
    guarda();
    reler();
  }
}, 2e4);
export const entrar = async (id, senha) => {
  const tr = ler('ps-tent', {}),
    t = tr[id] || { n: 0, ate: 0 };
  if (t.ate > Date.now())
    return `Acesso bloqueado. Tente em ${Math.ceil((t.ate - Date.now()) / 1000)} segundos.`;
  const f = equipe().find((x) => x.id === id);
  let ok = false;
  try {
    ok = !!f && f.ativo && (await confere(f, senha));
  } catch {
    return 'Este navegador não permite conferir a senha.';
  }
  if (!ok) {
    t.n++;
    if (t.n >= 5) {
      t.n = 0;
      t.ate = Date.now() + 6e4;
    }
    tr[id] = t;
    gravar('ps-tent', tr);
    return t.ate > Date.now() ? 'Muitas tentativas. Aguarde um minuto.' : 'ID ou senha incorretos.';
  }
  delete tr[id];
  gravar('ps-tent', tr);
  ses = { id, t: Date.now() };
  guarda();
  log('Entrou');
  reler();
  return '';
};
export const sair = () => {
  if (sessao()) log('Saiu');
  ses = null;
  guarda();
  reler();
};
export const trocarSenha = async (atual, nova, repete) => {
  const f = sessao();
  if (!f) return 'Entre de novo.';
  if (!f.trocar && !(await confere(f, atual))) return 'A senha atual não confere.';
  const r = senhaRuim(nova, f);
  if (r) return r;
  if (nova !== repete) return 'As senhas não são iguais.';
  if (await confere(f, nova)) return 'Escolha uma senha diferente da atual.';
  const h = await novaSenha(nova);
  gravar(
    'ps-equipe',
    equipe().map((x) => {
      if (x.id !== f.id) return x;
      const { teste, trocar, ...y } = x;
      return { ...y, ...h };
    }),
  );
  log('Trocou a própria senha');
  reler();
  return '';
};
export const gravarFuncionario = async (v, antigo) => {
  if (!pode('equipe')) return 'Sem permissão.';
  const l = equipe(),
    a = l.find((x) => x.id === antigo),
    mim = antigo === sessao().id,
    id = antigo || v.id.trim(),
    nome = v.nome.trim();
  if (!nome) return 'Escreva o nome.';
  if (!/^\d{3,12}$/.test(id)) return 'O ID precisa ter de 3 a 12 números.';
  if (!a && l.some((x) => x.id === id)) return 'Esse ID já existe.';
  if (!a || v.senha) {
    const r = senhaRuim(v.senha, { id, nome });
    if (r) return r;
  }
  let n = {
    ...(a || { id }),
    nome,
    cargo: mim ? a.cargo : v.cargo,
    perms: mim ? a.perms : v.perms,
    ativo: mim || v.ativo,
  };
  if (v.senha) {
    const { teste, ...y } = n;
    n = { ...y, ...(await novaSenha(v.senha)), trocar: true };
  }
  const novo = a ? l.map((x) => (x.id === id ? n : x)) : [...l, n];
  if (!novo.some((x) => x.ativo && x.perms.includes('equipe')))
    return 'Alguém ativo precisa gerenciar funcionários.';
  gravar('ps-equipe', novo);
  log(
    a
      ? `Editou o funcionário ${id}, ${nome}${v.senha ? ', com senha nova' : ''}${a.ativo !== n.ativo ? (n.ativo ? ', desbloqueado' : ', bloqueado') : ''}`
      : `Criou o funcionário ${id}, ${nome}`,
  );
  reler();
  return '';
};

export const ajustar = (c) => {
  if ('meta' in c && !pode('vendas')) return;
  if ('meta' in c) log('Mudou a meta do mês');
  if ('frete' in c) {
    if (!pode('precos')) return;
    log('Mudou as regras de frete');
  }
  Object.assign(L.cfg, c);
  save();
};
export const lerAvisos = (ids) => {
  L.lidas = [...new Set([...L.lidas, ...ids])].slice(-300);
  save();
};
const bruto = (id) => EM.acha('produtos', id);

const saldos = (p) => (p ? p.grade || { Único: +p.estoque || 0 } : {});
const comSaldos = (p, g) =>
  p.grade ? { ...p, grade: g, estoque: soma(g) } : { ...p, estoque: g['Único'] || 0 };
const guardaP = (p, tipo, obs = '', por) => {
  const a = saldos(bruto(p.id)),
    b = saldos(p),
    t = Date.now(),
    quem = por || sessao()?.nome || 'Site',
    l = [...new Set([...Object.keys(a), ...Object.keys(b)])]
      .map((tam) => ({
        t,
        sku: p.id,
        nome: p.nome,
        tam,
        d: (+b[tam] || 0) - (+a[tam] || 0),
        saldo: +b[tam] || 0,
        tipo,
        por: quem,
        obs,
      }))
      .filter((m) => m.d);
  if (l.length) gravar('ps-mov', [...l, ...lerMov()].slice(0, 800));
  EM.salva('produtos', p);
};
const soma = (g) => Object.values(g).reduce((a, n) => a + (+n || 0), 0);
const estoque = (o, k) => {
  for (const i of o.it) {
    const p = bruto(i.sku);
    if (!p) continue;
    const g = { ...saldos(p) },
      t = p.grade ? i.tam : 'Único';
    if (!(t in g)) continue;
    g[t] = Math.max(0, (+g[t] || 0) + k * i.q);
    guardaP(
      comSaldos(p, g),
      k < 0 ? 'Venda no site' : 'Pedido cancelado',
      'Pedido ' + o.n,
      k < 0 ? 'Site' : undefined,
    );
  }
};

const comTotal = (p, n) => {
  if (!p.grade) return { estoque: n };
  const g = { ...p.grade },
    ks = Object.keys(g);
  let d = n - soma(g);
  while (d) {
    const k = ks.reduce((a, b) => ((d > 0 ? g[b] < g[a] : g[b] > g[a]) ? b : a));
    g[k] += Math.sign(d);
    d -= Math.sign(d);
  }
  return { grade: g, estoque: n };
};
const mudar = (o, st, por) => {
  if (!o || o.st === 'Cancelado' || o.st === st) return;
  o.h ??= [{ st: STS[0], t: o.t, por: 'Site' }];
  o.h.push({ st, t: Date.now(), por });
  o.st = st;
  if (st === 'Cancelado') estoque(o, 1);
};
export const mudarPedido = (n, st) => {
  if (!pode('pedidos')) return;
  const o = L.o.find((o) => o.n === n);
  mudar(o, st, sessao().nome);
  o.resp = sessao().nome;
  log(`Pedido ${n}: ${st}`);
  save();
};
export const mudarEstoque = (sku, n) => {
  const p = bruto(sku);
  if (!pode('estoque') || !p) return;
  log(`Estoque de ${p.nome}: ${p.estoque ?? 0} para ${n}`);
  guardaP({ ...p, ...comTotal(p, n) }, 'Ajuste');
};
export const mudarVisivel = (sku, v) => {
  const p = bruto(sku);
  if (!pode('produtos') || !p) return;
  log(`${p.nome}: ${v ? 'visível' : 'oculto'} no site`);
  EM.salva('produtos', { ...p, visivel: v });
};
export const excluir = (sku) => {
  const p = bruto(sku);
  if (!pode('produtos') || !p) return;
  log('Excluiu ' + p.nome);
  EM.salva('produtos', { id: sku, apagado: true });
};
const primeiro = () => Math.min(0, ...EM.lista('produtos', true).map((x) => x.ordem ?? 0)) - 1;
export const gravarProduto = (v, antigo) => {
  const old = antigo ? bruto(antigo) : null,
    tudo = pode('produtos'),
    mexe = pode('precos');
  if (!tudo && !(old && (mexe || pode('estoque')))) return 'Sem permissão.';
  const nome = tudo ? v.nome.trim() : old.nome;
  if (!nome) return 'Escreva o nome.';
  let p = old
    ? { ...old }
    : {
        id: slug(nome) + '-' + Date.now().toString(36),
        ordem: primeiro(),
        tags: [],
        visivel: true,
        preco: null,
      };
  if (tudo)
    Object.assign(p, {
      nome,
      marca: v.marca.trim(),
      cat: v.cat.trim() || 'Outros',
      desc: v.desc.trim(),
      img: v.foto || '',
    });
  if (tudo && (!old || v.foto !== old.img) && v.foto)
    p.imgs = [v.foto, ...(old?.imgs || []).filter((i) => i !== old.img && i !== v.foto)];
  if (tudo && !p.mod) p.mod = slug(nome);
  if (mexe) {
    const preco = v.preco.trim() ? cents(v.preco) : 0,
      de = v.de.trim() ? cents(v.de) : 0;
    if (isNaN(preco) || isNaN(de)) return 'Informe um preço válido.';
    if (de && de <= preco) return 'O preço antigo precisa ser maior.';
    if (preco / 100 !== (p.preco || 0)) {
      p.est = false;
      p.nota = '';
    }
    p.preco = preco ? preco / 100 : null;
    p.de = de / 100;
  }
  if (pode('estoque')) {
    let g;
    try {
      g = JSON.parse(v.grade);
    } catch {
      return 'Confira os tamanhos.';
    }
    const ks = Object.keys(g);
    if (!ks.length) return 'Escolha ao menos um tamanho.';
    if (ks.some((k) => !Number.isInteger(g[k]) || g[k] < 0)) return 'Informe um estoque válido.';
    p.grade = g;
    p.estoque = soma(g);
  }
  log((old ? 'Editou ' : 'Cadastrou ') + nome);
  guardaP(p, old ? 'Ajuste' : 'Cadastro');
  return '';
};
export const duplicar = (sku) => {
  const p = bruto(sku);
  if (!p || !pode('produtos')) return;
  EM.salva('produtos', {
    ...p,
    id: slug(p.nome) + '-' + Date.now().toString(36),
    nome: p.nome + ' (cópia)',
    post: '',
    ordem: primeiro(),
  });
  log('Duplicou ' + p.nome);
  reler();
};
export const reajustar = (cat, k) => {
  if (!pode('precos')) return 0;
  const g = EM.lista('produtos', true).filter((p) => p.preco && (!cat || p.cat === cat));
  for (const p of g)
    EM.salva('produtos', { ...p, preco: Math.max(0.01, Math.round(p.preco * (100 + k)) / 100), nota: '' });
  log(`Reajustou ${g.length} preços em ${String(k).replace('.', ',')}%`);
  reler();
  return g.length;
};
export const gravarCatalogo = (v, id) => {
  if (!pode('catalogos')) return 'Sem permissão.';
  const nome = v.nome.trim();
  if (!nome) return 'Escreva o nome.';
  if (!v.itens.length) return 'Escolha ao menos um produto.';
  const a = id && EM.acha('catalogos', id);
  log('Salvou o catálogo ' + nome);
  EM.salva('catalogos', {
    ...(a || { id: slug(nome) + '-' + Date.now().toString(36), ordem: 99 }),
    nome,
    desc: v.desc.trim(),
    itens: v.itens,
  });
  return '';
};
export const excluirCatalogo = (id) => {
  const c = EM.acha('catalogos', id);
  if (!c || !pode('catalogos')) return;
  log('Excluiu o catálogo ' + c.nome);
  EM.salva('catalogos', { id, apagado: true });
};

export const TIPOS = [
  ['Produção ou compra', 1],
  ['Devolução de cliente', 1],
  ['Venda na loja física', -1],
  ['Perda ou avaria', -1],
  ['Uso na loja', -1],
];
export const saldoDe = (p) => p.grade || { Único: p.est };
export const movimentar = (sku, tipo, qs, obs) => {
  const p = bruto(sku),
    s = TIPOS.find((x) => x[0] === tipo)?.[1];
  if (!pode('estoque') || !p || !s) return 'Sem permissão.';
  const g = { ...saldos(p) };
  let n = 0;
  for (const [t, q] of Object.entries(qs)) {
    if (!q) continue;
    if (!Number.isInteger(q) || q < 0) return 'Use números inteiros.';
    if (!(t in g)) return `O tamanho ${t} não existe.`;
    g[t] = (+g[t] || 0) + s * q;
    if (g[t] < 0) return `Tamanho ${t}: há só ${g[t] + q} em estoque.`;
    n += q;
  }
  if (!n) return 'Informe a quantidade.';
  log(`${tipo}: ${s > 0 ? '+' : '−'}${n} em ${p.nome}`);
  guardaP(comSaldos(p, g), tipo, obs.trim());
  return '';
};
export const definirMinimo = (sku, n) => {
  const p = bruto(sku);
  if (!pode('estoque') || !p || !Number.isInteger(n) || n < 0) return;
  log(`Estoque mínimo de ${p.nome}: ${n}`);
  EM.salva('produtos', { ...p, min: n });
};
const guardaInv = (v) => {
  const ok = gravar('ps-inv', v);
  reler();
  return ok;
};
export const abrirInventario = (cat) => {
  const v = lerInv();
  if (!pode('estoque') || v.aberto) return;
  v.aberto = {
    id: 1 + Math.max(0, ...v.feitos.map((x) => x.id)),
    t: Date.now(),
    por: sessao().nome,
    cat,
    c: {},
  };
  log(`Abriu o inventário ${v.aberto.id}${cat ? ', ' + cat : ''}`);
  guardaInv(v);
};

export const contar = (sku, qs) => {
  const v = lerInv(),
    p = bruto(sku);
  if (!pode('estoque') || !v.aberto || !p) return;
  const g = saldos(p);
  for (const [t, n] of Object.entries(qs)) {
    const k = sku + '|' + t;
    if (n === null) delete v.aberto.c[k];
    else if (Number.isInteger(n) && n >= 0 && t in g) v.aberto.c[k] = { n, sis: +g[t] || 0 };
  }
  guardaInv(v);
};
export const cancelarInventario = () => {
  const v = lerInv();
  if (!pode('estoque') || !v.aberto) return;
  log(`Cancelou o inventário ${v.aberto.id}`);
  v.aberto = null;
  guardaInv(v);
};
export const fecharInventario = () => {
  const v = lerInv(),
    a = v.aberto;
  if (!pode('estoque') || !a) return;
  const por = {},
    dif = [];
  let contadas = 0;
  for (const [k, x] of Object.entries(a.c)) {
    const [sku, tam] = k.split('|');
    (por[sku] ??= []).push([tam, x]);
  }
  for (const [sku, l] of Object.entries(por)) {
    const p = bruto(sku);
    if (!p) continue;
    const g = { ...saldos(p) };
    for (const [tam, { n, sis }] of l) {
      if (!(tam in g)) continue;
      contadas++;
      if (n !== sis) {
        dif.push({ nome: p.nome, tam, sis, n });
        g[tam] = Math.max(0, (+g[tam] || 0) + n - sis);
      }
    }
    guardaP(comSaldos(p, g), 'Inventário', 'Inventário ' + a.id);
  }
  v.feitos.unshift({ id: a.id, t: a.t, fim: Date.now(), por: sessao().nome, cat: a.cat, contadas, dif });
  v.feitos = v.feitos.slice(0, 40);
  v.aberto = null;
  log(`Fechou o inventário ${a.id}: ${contadas} contagens, ${dif.length} diferenças`);
  guardaInv(v);
};
const COL = ['codigo', 'nome', 'cor', 'categoria', 'preco', 'estoque'];
export const csv = () =>
  COL.join(';') +
  '\n' +
  S.p
    .map((p) =>
      [p.sku, p.nome, p.marca, p.cat, p.preco ? (p.preco / 100).toFixed(2).replace('.', ',') : '', p.est]
        .map((v) => (/[;"\n]/.test(v) ? '"' + String(v).replace(/"/g, '""') + '"' : v))
        .join(';'),
    )
    .join('\n');
const imp = (t) => {
  const c0 = t.split('\n')[0],
    sep = c0.includes('\t') ? '\t' : c0.includes(';') ? ';' : ',',
    rows = [];
  let r = [],
    c = '',
    in_ = false;
  for (let i = 0; i < t.length; i++) {
    const x = t[i];
    if (in_) {
      if (x === '"') {
        if (t[i + 1] === '"') {
          c += '"';
          i++;
        } else in_ = false;
      } else c += x;
    } else if (x === '"') in_ = true;
    else if (x === sep) {
      r.push(c);
      c = '';
    } else if (x === '\n') {
      r.push(c);
      rows.push(r);
      r = [];
      c = '';
    } else if (x !== '\r') c += x;
  }
  r.push(c);
  rows.push(r);
  const h = rows.shift().map((x) => norm(x.replace('\ufeff', '').trim())),
    ix = COL.map((k) => h.indexOf(k));
  if (ix.includes(-1)) throw Error('Use as colunas: ' + COL.join(', ') + '.');
  const out = rows
    .map((r, n) => ({ r, n: n + 2 }))
    .filter((x) => x.r.some((v) => v.trim()))
    .map(({ r, n }) => {
      const [sku, nome, marca, cat, pr, es] = ix.map((i) => (r[i] || '').trim()),
        preco = pr ? cents(pr) : 0,
        est = Number(es);
      if (!nome || !cat || isNaN(preco) || es === '' || !Number.isInteger(est) || est < 0)
        throw Error(`Linha ${n}: confira nome, categoria, preço e estoque.`);
      return { sku, nome: nome.slice(0, 90), marca, cat, preco, est };
    });
  const cs = out.map((x) => x.sku).filter(Boolean);
  if (new Set(cs).size < cs.length) throw Error('Há códigos repetidos na planilha.');
  let nw = 0,
    up = 0,
    ordem = primeiro();
  out.forEach((x, i) => {
    const p = x.sku && P(x.sku);
    if (!p) {
      guardaP(
        {
          id: slug(x.sku || x.nome) + (x.sku ? '' : '-' + Date.now().toString(36) + i),
          nome: x.nome,
          marca: x.marca,
          cat: x.cat,
          preco: x.preco / 100 || null,
          estoque: x.est,
          grade: { Único: x.est },
          desc: '',
          img: '',
          tags: [],
          visivel: true,
          ordem: ordem--,
        },
        'Planilha',
      );
      nw++;
    } else if (['nome', 'marca', 'cat', 'preco', 'est'].some((k) => p[k] !== x[k])) {
      const b = bruto(x.sku);
      guardaP(
        {
          ...b,
          nome: x.nome,
          marca: x.marca,
          cat: x.cat,
          preco: x.preco / 100 || null,
          ...comTotal(b, x.est),
          ...(p.preco !== x.preco ? { est: false, nota: '' } : {}),
        },
        'Planilha',
      );
      up++;
    }
  });
  return `Planilha: ${up} atualizados, ${nw} novos`;
};
export const importar = (t) => {
  if (!pode('produtos') || !pode('precos')) return { erro: 'Sem permissão.' };
  try {
    const m = imp(t);
    log(m);
    reler();
    return { ok: m };
  } catch (e) {
    return { erro: e.message };
  }
};
export const restaurar = () => {
  if (!pode('equipe')) return;
  for (const k of [
    'ps-local',
    'ps-pedido',
    'ps-equipe',
    'ps-log',
    'ps-tent',
    'ps-meus',
    'ps-loja',
    'ps-mov',
    'ps-inv',
  ])
    try {
      localStorage.removeItem(k);
    } catch {}
  EM.local = { produtos: {}, catalogos: {} };
  EM.zeraCarrinho();
  L = { o: semente(), cfg: L.cfg, lidas: [] };
  L.cfg.meta = META;
  save();
};

export const compra = {
  cfg: () => L.cfg.frete,
  STS,
  total,
  pedido: (n) => L.o.find((o) => o.n === +n),

  criar(v, itens) {
    const it = [];
    for (const [k, q] of itens) {
      const l = EM.linha(k, q);
      if (!l) return { erro: 'Uma peça saiu do catálogo. Revise a sacola.' };
      if (!(q > 0) || q > l.max) return { erro: `${l.nome}: restam ${l.max} no estoque.` };
      it.push({ sku: l.p.id, tam: l.tam, nome: l.nome, q, preco: Math.round(l.p.preco * 100) });
    }
    if (!it.length) return { erro: 'A sacola está vazia.' };
    const sub = it.reduce((a, i) => a + i.q * i.preco, 0),
      e = v.ent !== 'retirar',
      fr = e ? EM.cotar(v.cep, v.peso, sub).ops?.find((o) => o.id === v.ent) : null,
      t = Date.now();
    if (e && !fr) return { erro: 'Essa entrega não atende o CEP.' };
    const o = {
      n: Math.max(2000, ...L.o.map((o) => o.n)) + 1,
      t,
      nome: v.nome,
      fone: v.fone,
      email: v.email,
      ent: e
        ? `Entrega: ${v.rua}, ${v.num}${v.comp ? ', ' + v.comp : ''}, ${v.bairro}, ${v.cidade}, ${v.uf}, ${v.cep} (${fr.nome})`
        : 'Retirar na loja',
      frete: fr?.preco || 0,
      pag: v.pag,
      st: STS[0],
      resp: '',
      h: [{ st: STS[0], t, por: 'Site' }],
      it,
    };
    L.o.unshift(o);
    if (!gravar(KEY, L)) {
      L.o.shift();
      return { erro: 'Sem espaço neste navegador.' };
    }
    estoque(o, -1);
    reler();
    return { o };
  },
  pagar(n, ok) {
    const o = this.pedido(n);
    if (o?.st === STS[0]) {
      mudar(o, ok ? 'Pago' : 'Cancelado', 'Pagamento');
      save();
    }
  },
};
