import { P } from './dados.js';
import type { Estado, Pedido, Produto } from './dados.js';

export type Scope = 'all' | 'online' | 'store';
export const canal = (o: Pedido): 'online' | 'store' => (o.ent.startsWith('Entrega') ? 'online' : 'store');
export const pago = (o: Pedido) => o.st !== 'Aguardando pagamento' && o.st !== 'Cancelado';
const valor = (o: Pedido) => (o.it.reduce((a, i) => a + i.q * i.preco, 0) + o.frete) / 100;
const soma = (a: Pedido[]) => a.reduce((x, o) => x + valor(o), 0);
const varia = (x: number, y: number) => (y ? (x - y) / y : null);
const dia = (n: number) => {
  const d = new Date();
  return +new Date(d.getFullYear(), d.getMonth(), d.getDate() - n);
};
const catDe = (sku: string) => P(sku)?.cat ?? 'Excluídos';

function porProduto(pedidos: Pedido[]) {
  const m = new Map<string, { nome: string; valor: number; un: number }>();
  for (const o of pedidos)
    for (const i of o.it) {
      const x = m.get(i.sku) ?? { nome: P(i.sku)?.nome ?? i.nome, valor: 0, un: 0 };
      x.valor += (i.q * i.preco) / 100;
      x.un += i.q;
      m.set(i.sku, x);
    }
  return [...m.values()].sort((a, b) => b.valor - a.valor);
}

function categorias(S: Estado, pedidos: Pedido[]) {
  const m = new Map<string, number>();
  for (const o of pedidos)
    for (const i of o.it) m.set(catDe(i.sku), (m.get(catDe(i.sku)) ?? 0) + (i.q * i.preco) / 100);
  const geral = new Map<string, number>();
  for (const o of S.o)
    if (pago(o))
      for (const i of o.it) geral.set(catDe(i.sku), (geral.get(catDe(i.sku)) ?? 0) + i.q * i.preco);
  const nomes = [...geral].sort((a, b) => b[1] - a[1]).map((x) => x[0]);
  const fixas = nomes.length > 5 ? nomes.slice(0, 4) : nomes;
  const partes = fixas.map((label, i) => ({ label, value: m.get(label) ?? 0, cor: i + 1 }));
  if (nomes.length > 5)
    partes.push({ label: 'Outras', value: nomes.slice(4).reduce((a, n) => a + (m.get(n) ?? 0), 0), cor: 5 });
  return partes;
}

export function analisar(S: Estado, scope: Scope) {
  const agora = new Date(),
    ano = agora.getFullYear(),
    mes = agora.getMonth();
  const todos = S.o.filter((o) => scope === 'all' || canal(o) === scope),
    ok = todos.filter(pago);
  const entre = (a: Date, b: Date) => ok.filter((o) => o.t >= +a && o.t < +b);
  const porMes = (y: number) =>
    Array.from({ length: 12 }, (_, m) => entre(new Date(y, m, 1), new Date(y, m + 1, 1)));
  const mCur = porMes(ano),
    mPrev = porMes(ano - 1);
  const cur = mCur.map(soma),
    prev = mPrev.map(soma);

  const base = prev.slice(0, mes).reduce((a, b) => a + b, 0);
  const cresce = base ? cur.slice(0, mes).reduce((a, b) => a + b, 0) / base : 1;
  for (let i = mes + 1; i < 12; i++) cur[i] = (prev[i] ?? 0) * cresce;

  const ini = new Date(ano, mes, 1),
    fim = new Date(ano, mes + 1, 1),
    antes = new Date(ano, mes - 1, 1);
  const diasAntes = new Date(ano, mes, 0).getDate();
  const corte =
    agora.getDate() >= diasAntes
      ? ini
      : new Date(ano, mes - 1, agora.getDate(), agora.getHours(), agora.getMinutes());
  const m0 = entre(ini, fim),
    m1 = entre(antes, corte),
    fat = soma(m0),
    fat1 = soma(m1);
  const abertos = todos.filter((o) => o.st !== 'Entregue' && o.st !== 'Cancelado');
  const semanas = Array.from(
    { length: 10 },
    (_, i) => ok.filter((o) => o.t >= dia((10 - i) * 7 - 1) && o.t < dia((9 - i) * 7 - 1)).length,
  );
  const heat = Array.from({ length: 4 }, () => Array<number>(7).fill(0));
  for (const o of todos)
    if (o.t >= +new Date(ano, 0, 1)) {
      const d = new Date(o.t),
        h = d.getHours(),
        linha = heat[h < 8 ? 0 : h < 12 ? 1 : h < 16 ? 2 : 3]!;
      linha[(d.getDay() + 6) % 7]!++;
    }
  const partes = categorias(S, m0);
  const ultimos3 = [2, 1, 0].map((k) =>
    soma(entre(new Date(ano, mes - k, 1), new Date(ano, mes - k + 1, 1))),
  );
  const oito = Array.from({ length: 8 }, (_, k) =>
    soma(entre(new Date(ano, mes - 7 + k, 1), new Date(ano, mes - 6 + k, 1))),
  );
  const meta = S.cfg.meta / 100;
  const passou = agora.getDate() - 1 + (agora.getHours() + 1) / 24,
    ritmo = ((fat / Math.max(1, passou)) * (fim.getTime() - ini.getTime())) / 864e5;
  return {
    ano,
    mes,
    cur,
    prev,
    qCur: mCur.map((a) => a.length),
    qPrev: mPrev.map((a) => a.length),
    fat,
    dFat: varia(fat, fat1),
    ped: m0.length,
    dPed: varia(m0.length, m1.length),
    ticket: m0.length ? fat / m0.length : 0,
    dTicket: varia(m0.length ? fat / m0.length : 0, m1.length ? fat1 / m1.length : 0),
    aberto: soma(abertos),
    nAberto: abertos.length,
    semanas,
    ultimos3,
    oito,
    heat,
    partes,
    totalPartes: partes.reduce((a, p) => a + p.value, 0),
    meta,
    ritmo,
    pctMeta: meta ? fat / meta : 0,
    top: porProduto(entre(new Date(ano, mes - 2, 1), fim)).slice(0, 6),
  };
}
export type Analise = ReturnType<typeof analisar>;

export function relatorio(S: Estado, dias: 7 | 30 | 84) {
  const ini = dia(dias - 1),
    ant = dia(2 * dias - 1),
    ok = S.o.filter(pago);
  const a = ok.filter((o) => o.t >= ini),
    b = ok.filter((o) => o.t >= ant && o.t < ini),
    passo = dias === 84 ? 7 : 1;
  const barras: { de: number; ate: number; v: number; q: number }[] = [];
  for (let i = dias - 1; i >= 0; i -= passo) {
    const de = dia(i),
      ate = dia(i - passo),
      os = a.filter((o) => o.t >= de && o.t < ate);
    barras.push({ de, ate, v: soma(os), q: os.length });
  }
  const grupo = (k: (o: Pedido) => string, so = a) => {
    const m = new Map<string, number>();
    for (const o of so) m.set(k(o), (m.get(k(o)) ?? 0) + valor(o));
    return [...m].sort((x, y) => y[1] - x[1]);
  };
  const un = (l: Pedido[]) => l.reduce((x, o) => x + o.it.reduce((y, i) => y + i.q, 0), 0);
  const vendidos = new Set(a.flatMap((o) => o.it.map((i) => i.sku)));
  const periodo = S.o.filter((o) => o.t >= ini),
    canc = periodo.filter((o) => o.st === 'Cancelado').length;
  return {
    barras,
    fat: soma(a),
    dFat: varia(soma(a), soma(b)),
    ped: a.length,
    dPed: varia(a.length, b.length),
    un: un(a),
    dUn: varia(un(a), un(b)),
    canc,
    taxaCanc: periodo.length ? canc / periodo.length : 0,
    produtos: porProduto(a).slice(0, 8),
    pagamento: grupo((o) => o.pag),
    equipe: grupo((o) => o.resp || 'Sem responsável'),
    canais: grupo((o) => (canal(o) === 'online' ? 'Entrega' : 'Retirada')),
    parados: S.p.filter((p) => p.ativo && p.est > 0 && !vendidos.has(p.sku)) as Produto[],
  };
}

export function clientes(S: Estado) {
  const m = new Map<string, { nome: string; fone: string; pedidos: number; gasto: number; ultimo: number }>();
  for (const o of S.o) {
    const k = o.fone.replace(/\D/g, '') || o.nome,
      c = m.get(k) ?? { nome: o.nome, fone: o.fone, pedidos: 0, gasto: 0, ultimo: 0 };
    if (o.t > c.ultimo) {
      c.ultimo = o.t;
      c.nome = o.nome;
    }
    if (pago(o)) {
      c.pedidos++;
      c.gasto += valor(o);
    }
    m.set(k, c);
  }
  return [...m.values()].sort((a, b) => b.gasto - a.gasto);
}
