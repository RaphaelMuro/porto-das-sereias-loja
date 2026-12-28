import { useCallback, useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowDownUp, Check, ClipboardCheck } from 'lucide-react';
import * as loja from './dados.js';
import type { Inventario, Produto } from './dados.js';
import {
  Busca,
  CopiarCsv,
  Estoque,
  Field,
  Filtro,
  Foto,
  INPUT,
  Land,
  Resumo,
  Segmented,
  SetCard,
  Sheet,
  Switch,
  TD,
  Tabela,
  money2,
  num,
  plural,
  quando,
  useLoja,
} from './corbel.tsx';
import type { Aviso } from './corbel.tsx';

type Aba = 'saldo' | 'mov' | 'inv';
const ABAS: { id: Aba; label: string }[] = [
  { id: 'saldo', label: 'Saldo' },
  { id: 'mov', label: 'Movimentos' },
  { id: 'inv', label: 'Inventário' },
];
const sinal = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0');
const corDe = (n: number) => (n > 0 ? 'text-[var(--cb-up)]' : n < 0 ? 'text-[var(--cb-down)]' : 'cb-muted');
const casa = (p: Produto, q: string) =>
  loja.norm(`${p.nome} ${p.marca} ${p.cat}`).includes(loja.norm(q.trim()));

export function StockView({ toast, filtroInicial }: { toast: Aviso; filtroInicial: string }) {
  const S = useLoja();
  const [aba, setAba] = useState<Aba>('saldo');
  const repor = S.p.filter((p) => p.ativo && p.est < p.min).length;
  const unidades = S.p.reduce((a, p) => a + p.est, 0),
    ultimo = S.inv.feitos[0];
  return (
    <div className="flex flex-col gap-4">
      <Resumo
        stats={[
          ['Unidades em estoque', num(unidades), plural(S.p.length, 'produto', 'produtos')],
          loja.pode('vendas')
            ? [
                'Valor a preço de venda',
                money2(S.p.reduce((a, p) => a + p.est * p.preco, 0) / 100),
                S.p.some((p) => p.estimado) ? 'com preços estimados' : 'estoque inteiro',
              ]
            : [
                'Tamanhos disponíveis',
                num(S.p.reduce((a, p) => a + Object.values(loja.saldoDe(p)).filter((n) => n > 0).length, 0)),
                'com ao menos uma unidade',
              ],
          ['Para repor', num(repor), `${num(S.p.filter((p) => p.ativo && p.est < 1).length)} sem estoque`],
          [
            'Último inventário',
            ultimo ? quando(ultimo.fim) : 'Nenhum',
            ultimo
              ? plural(ultimo.dif.length, 'diferença', 'diferenças')
              : S.inv.aberto
                ? 'contagem aberta'
                : 'conte quando quiser',
          ],
        ]}
      />
      <Segmented tabs label="Estoque" items={ABAS} value={aba} onChange={setAba} />
      {aba === 'saldo' && <Saldo toast={toast} filtroInicial={filtroInicial} />}
      {aba === 'mov' && <Movimentos toast={toast} />}
      {aba === 'inv' &&
        (S.inv.aberto ? <Contagem inv={S.inv.aberto} toast={toast} /> : <Inventarios toast={toast} />)}
    </div>
  );
}

type FiltroS = 'todos' | 'repor' | 'zerados';
const FS: { id: FiltroS; label: string; f: (p: Produto) => boolean }[] = [
  { id: 'todos', label: 'Todos', f: () => true },
  { id: 'repor', label: 'Repor', f: (p) => p.ativo && p.est < p.min },
  { id: 'zerados', label: 'Tamanho zerado', f: (p) => Object.values(loja.saldoDe(p)).some((n) => n < 1) },
];

function Saldo({ toast, filtroInicial }: { toast: Aviso; filtroInicial: string }) {
  const S = useLoja();
  const [f, setF] = useState<FiltroS>(filtroInicial === 'repor' ? 'repor' : 'todos');
  const [q, setQ] = useState('');
  const [aberto, setAberto] = useState<string | null>(null);
  const fechar = useCallback(() => setAberto(null), []);
  const filtro = FS.find((x) => x.id === f) ?? FS[0]!;
  const lista = S.p.filter((p) => filtro.f(p) && casa(p, q));
  const p = S.p.find((x) => x.sku === aberto) ?? null;
  const counts = Object.fromEntries(FS.map((x) => [x.id, S.p.filter(x.f).length])) as Record<FiltroS, number>;
  return (
    <>
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="max-sm:w-full">
          <Filtro id="f-saldo" small label="Mostrar" items={FS} value={f} onChange={setF} counts={counts} />
        </div>
        <Busca value={q} onChange={setQ} placeholder="Nome, cor ou categoria" />
        <div className="ml-auto max-sm:ml-0 max-sm:flex max-sm:w-full">
          <CopiarCsv
            toast={toast}
            linhas={() => [
              ['codigo', 'nome', 'tamanho', 'saldo', 'minimo do produto'],
              ...S.p.flatMap((x) =>
                Object.entries(loja.saldoDe(x)).map(([t, n]) => [x.sku, x.nome, t, n, x.min]),
              ),
            ]}
          />
        </div>
      </div>
      <Land i={2} className="cb-pane overflow-hidden" label="Saldo por tamanho">
        <ul className="m-0 list-none p-0">
          {lista.map((x) => (
            <li
              key={x.sku}
              className="cb-row grid items-center gap-x-4 gap-y-2.5 border-b border-[var(--cb-line)] px-5 py-3 last:border-b-0 max-sm:px-4 lg:grid-cols-[minmax(220px,1.1fr)_minmax(0,1.6fr)_auto_auto]"
            >
              <span className="flex min-w-0 items-center gap-3">
                <Foto p={x} size={44} />
                <span className="min-w-0">
                  <b className="block font-semibold">{x.nome}</b>
                  <small className="cb-faint text-xs">
                    {x.cat}
                    {x.ativo ? '' : ', oculto'}
                  </small>
                </span>
              </span>
              <span className="flex flex-wrap gap-1.5">
                {Object.entries(loja.saldoDe(x)).map(([t, n]) => (
                  <span
                    key={t}
                    className="cb-well inline-flex h-8 items-center gap-1.5 rounded-[10px] px-2.5 text-[13px]"
                  >
                    <span className="cb-muted">{t}</span>
                    <b className={n < 1 ? 'text-[var(--cb-down)]' : ''}>{n}</b>
                  </span>
                ))}
              </span>
              <span className="lg:text-right">
                <Estoque n={x.est} min={x.min} />
                <small className="cb-faint ml-2 text-xs lg:ml-0 lg:block">mínimo {x.min}</small>
              </span>
              <button
                type="button"
                className="cb-btn cb-btn-sm justify-self-start"
                aria-label={`Movimentar ${x.nome}`}
                onClick={() => setAberto(x.sku)}
              >
                <ArrowDownUp size={14} aria-hidden="true" />
                Movimentar
              </button>
            </li>
          ))}
          {!lista.length && <li className="cb-muted p-8 text-center">Nenhum produto encontrado.</li>}
        </ul>
      </Land>
      <Sheet
        open={!!p}
        onClose={fechar}
        title="Movimentar estoque"
        footer={
          <button type="submit" form="cb-fmov" className="cb-btn cb-btn-ink">
            Registrar
          </button>
        }
      >
        {p && <MovForm key={p.sku} p={p} onPronto={fechar} toast={toast} />}
      </Sheet>
    </>
  );
}

function MovForm({ p, onPronto, toast }: { p: Produto; onPronto: () => void; toast: Aviso }) {
  const S = useLoja();
  const [tipo, setTipo] = useState(loja.TIPOS[0]![0]);
  const [qs, setQs] = useState<Record<string, number>>({});
  const [erro, setErro] = useState('');
  const s = loja.TIPOS.find((x) => x[0] === tipo)?.[1] ?? 1,
    ultimos = S.mov.filter((m) => m.sku === p.sku).slice(0, 5);
  const enviar = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget),
      min = Number(f.get('min')),
      n = Object.values(qs).some((x) => x);
    if (String(f.get('min')).trim() === '' || !Number.isInteger(min) || min < 0) {
      setErro('Informe um mínimo válido.');
      return;
    }
    if (n || min === p.min) {
      const msg = loja.movimentar(p.sku, tipo, qs, String(f.get('obs') ?? ''));
      setErro(msg);
      if (msg) return;
    }
    if (min !== p.min) loja.definirMinimo(p.sku, min);
    toast(n ? 'Estoque atualizado' : 'Estoque mínimo salvo');
    onPronto();
  };
  return (
    <form id="cb-fmov" onSubmit={enviar} noValidate className="grid gap-4">
      <div className="flex items-center gap-3">
        <Foto p={p} size={56} />
        <span>
          <b className="block font-semibold">{p.nome}</b>
          <Estoque n={p.est} min={p.min} />
        </span>
      </div>
      <Field label="Motivo">
        <select id="m-tipo" className={INPUT} value={tipo} onChange={(e) => setTipo(e.target.value)}>
          <optgroup label="Entrada">
            {loja.TIPOS.filter((x) => x[1] > 0).map(([t]) => (
              <option key={t}>{t}</option>
            ))}
          </optgroup>
          <optgroup label="Saída">
            {loja.TIPOS.filter((x) => x[1] < 0).map(([t]) => (
              <option key={t}>{t}</option>
            ))}
          </optgroup>
        </select>
      </Field>
      <fieldset>
        <legend className="mb-2 text-[13px] font-semibold">Quantidade por tamanho</legend>
        <div className="grid grid-cols-4 gap-2 max-sm:grid-cols-3">
          {Object.entries(loja.saldoDe(p)).map(([t, n]) => (
            <label key={t} className="grid gap-1 text-[12.5px] font-semibold">
              {t}
              <input
                type="number"
                min={0}
                inputMode="numeric"
                data-mov={t}
                placeholder="0"
                aria-label={`Quantidade do tamanho ${t}`}
                className={`${INPUT} max-md:text-base`}
                onChange={(e) => {
                  const v = e.target.value === '' ? 0 : e.target.valueAsNumber;
                  setQs((a) => ({ ...a, [t]: v }));
                }}
              />
              <small className="cb-faint font-medium">
                {n} para {n + s * (qs[t] || 0)}
              </small>
            </label>
          ))}
        </div>
      </fieldset>
      <Field label="Observação" hint="Opcional">
        <input name="obs" className={INPUT} maxLength={90} />
      </Field>
      <Field label="Estoque mínimo" hint="Abaixo disso, entra em Repor">
        <input name="min" type="number" min={0} inputMode="numeric" className={INPUT} defaultValue={p.min} />
      </Field>
      {erro && (
        <p role="alert" className="font-semibold text-[var(--cb-down)]">
          {erro}
        </p>
      )}
      {ultimos.length > 0 && (
        <div>
          <h3 className="mb-1.5 text-[13px] font-semibold">Últimos movimentos</h3>
          <ul className="m-0 grid list-none gap-1.5 p-0 text-[13px]">
            {ultimos.map((m, i) => (
              <li key={i} className="flex gap-2">
                <b className={`w-9 ${corDe(m.d)}`}>{sinal(m.d)}</b>
                <span className="flex-1">
                  {m.tipo}, {m.tam}
                </span>
                <span className="cb-faint">{quando(m.t)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </form>
  );
}

type FiltroM = 'todos' | 'entrada' | 'saida';
const FM: { id: FiltroM; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'entrada', label: 'Entradas' },
  { id: 'saida', label: 'Saídas' },
];

function Movimentos({ toast }: { toast: Aviso }) {
  const S = useLoja();
  const [f, setF] = useState<FiltroM>('todos');
  const [q, setQ] = useState('');
  const lista = S.mov.filter(
    (m) =>
      (f === 'todos' || (f === 'entrada' ? m.d > 0 : m.d < 0)) &&
      loja.norm(`${m.nome} ${m.tipo} ${m.por} ${m.obs}`).includes(loja.norm(q.trim())),
  );
  if (!S.mov.length)
    return (
      <p className="cb-pane cb-muted p-10 text-center">
        Nenhum movimento ainda. Vendas, entradas e saídas aparecem aqui.
      </p>
    );
  return (
    <>
      <div className="flex flex-wrap items-center gap-2.5">
        <Segmented small label="Filtro de movimentos" items={FM} value={f} onChange={setF} />
        <Busca value={q} onChange={setQ} placeholder="Peça, motivo ou pessoa" />
        <div className="ml-auto max-sm:ml-0 max-sm:flex max-sm:w-full">
          <CopiarCsv
            toast={toast}
            linhas={() => [
              ['quando', 'peca', 'tamanho', 'motivo', 'quantidade', 'saldo', 'quem', 'observacao'],
              ...lista.map((m) => [quando(m.t), m.nome, m.tam, m.tipo, m.d, m.saldo, m.por, m.obs]),
            ]}
          />
        </div>
      </div>
      <Tabela
        label="Movimentos de estoque"
        cols={[['Peça'], ['Qtd.', 'text-right'], ['Saldo', 'text-right'], ['Motivo'], ['Quando'], ['Quem']]}
      >
        {lista.slice(0, 200).map((m, i) => (
          <tr key={`${m.t}-${i}`} className="border-b border-[var(--cb-line)] last:border-b-0">
            <td className={TD}>
              <b className="font-semibold">{m.nome}</b> <span className="cb-faint">{m.tam}</span>
            </td>
            <td className={`${TD} text-right font-semibold max-sm:order-2 ${corDe(m.d)}`}>{sinal(m.d)}</td>
            <td className={`${TD} text-right max-sm:order-4`}>
              <span className="cb-muted sm:hidden">saldo </span>
              {m.saldo}
            </td>
            <td className={`${TD} max-sm:order-3`}>
              {m.tipo}
              {m.obs && <small className="cb-faint block text-xs">{m.obs}</small>}
            </td>
            <td className={`${TD} cb-muted max-sm:order-5`}>{quando(m.t)}</td>
            <td className={`${TD} max-sm:order-6 max-sm:text-right`}>{m.por}</td>
          </tr>
        ))}
      </Tabela>
      {!lista.length && <p className="cb-muted text-center">Nenhum movimento encontrado.</p>}
    </>
  );
}

function Inventarios({ toast }: { toast: Aviso }) {
  const S = useLoja();
  const [cat, setCat] = useState('');
  const cats = [...new Set(S.p.map((p) => p.cat))].sort((a, b) => a.localeCompare(b));
  const alvo = S.p.filter((p) => !cat || p.cat === cat);
  return (
    <>
      <SetCard i={0} title="Nova contagem" sub="Conte as peças na loja. O sistema aponta sobras e faltas.">
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-0 flex-1 basis-[220px] sm:max-w-[320px]">
            <Field label="O que contar">
              <select id="i-cat" className={INPUT} value={cat} onChange={(e) => setCat(e.target.value)}>
                <option value="">Loja inteira</option>
                {cats.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </Field>
          </div>
          <button
            type="button"
            className="cb-btn cb-btn-ink"
            onClick={() => {
              loja.abrirInventario(cat);
              toast('Contagem aberta');
            }}
          >
            <ClipboardCheck size={16} aria-hidden="true" />
            Começar contagem
          </button>
        </div>
        <p className="cb-muted text-[13px]">
          {plural(alvo.length, 'produto', 'produtos')},{' '}
          {plural(
            alvo.reduce((a, p) => a + Object.keys(loja.saldoDe(p)).length, 0),
            'tamanho',
            'tamanhos',
          )}{' '}
          para contar.
        </p>
      </SetCard>
      {S.inv.feitos.map((v, i) => {
        const falta = v.dif.reduce((a, d) => a + Math.max(0, d.sis - d.n), 0),
          sobra = v.dif.reduce((a, d) => a + Math.max(0, d.n - d.sis), 0);
        return (
          <SetCard
            key={v.id}
            i={i + 1}
            title={`Inventário ${v.id}: ${v.cat || 'loja inteira'}`}
            sub={`Fechado em ${quando(v.fim)} por ${v.por}`}
          >
            <p className="text-[13.5px]">
              {plural(v.contadas, 'tamanho contado', 'tamanhos contados')}. Faltaram {falta}, sobraram {sobra}
              .
            </p>
            {v.dif.length > 0 && (
              <details>
                <summary className="cursor-pointer py-1 text-[13px] font-semibold">
                  Ver diferenças ({v.dif.length})
                </summary>
                <Diferencas dif={v.dif} />
              </details>
            )}
          </SetCard>
        );
      })}
    </>
  );
}

function Diferencas({ dif }: { dif: { nome: string; tam: string; sis: number; n: number }[] }) {
  return (
    <ul className="m-0 grid list-none p-0 text-[13.5px]">
      {dif.map((d, i) => (
        <li
          key={i}
          className="flex items-baseline gap-3 border-b border-[var(--cb-line)] py-2 last:border-b-0"
        >
          <span className="min-w-0 flex-1">
            {d.nome} <span className="cb-faint">{d.tam}</span>
          </span>
          <span className="cb-muted whitespace-nowrap text-[13px]">
            sistema {d.sis}, contado {d.n}
          </span>
          <b className={`w-9 text-right ${corDe(d.n - d.sis)}`}>{sinal(d.n - d.sis)}</b>
        </li>
      ))}
    </ul>
  );
}

function Contagem({ inv, toast }: { inv: Inventario; toast: Aviso }) {
  const S = useLoja();
  const [q, setQ] = useState('');
  const [faltam, setFaltam] = useState(false);
  const [mostra, setMostra] = useState(false);
  const [revisa, setRevisa] = useState(false);
  const [cancela, setCancela] = useState(false);
  const fechar = useCallback(() => setRevisa(false), []);
  const alvo = S.p.filter((p) => !inv.cat || p.cat === inv.cat);
  const chaves = alvo.flatMap((p) => Object.keys(loja.saldoDe(p)).map((t) => `${p.sku}|${t}`)),
    feitas = chaves.filter((k) => inv.c[k]).length;
  const pronto = (p: Produto) => Object.keys(loja.saldoDe(p)).every((t) => inv.c[`${p.sku}|${t}`]);
  const lista = alvo.filter((p) => casa(p, q) && (!faltam || !pronto(p)));
  const dif = alvo.flatMap((p) =>
    Object.keys(loja.saldoDe(p)).flatMap((tam) => {
      const x = inv.c[`${p.sku}|${tam}`];
      return x && x.n !== x.sis ? [{ nome: p.nome, tam, sis: x.sis, n: x.n }] : [];
    }),
  );
  return (
    <>
      <SetCard
        i={0}
        title={`Inventário ${inv.id}: ${inv.cat || 'loja inteira'}`}
        sub={`Aberto em ${quando(inv.t)} por ${inv.por}`}
        action={
          <button
            type="button"
            className="cb-btn cb-btn-ink"
            disabled={!feitas}
            onClick={() => setRevisa(true)}
          >
            <Check size={16} aria-hidden="true" />
            Revisar e fechar
          </button>
        }
      >
        <div className="grid gap-2">
          <p className="text-[13.5px]" aria-live="polite">
            <b>{feitas}</b> de {plural(chaves.length, 'tamanho contado', 'tamanhos contados')},{' '}
            {plural(dif.length, 'diferença', 'diferenças')}
          </p>
          <span className="cb-well h-2 overflow-hidden rounded-full" aria-hidden="true">
            <span
              className="block h-full rounded-full bg-[var(--cb-primary)] transition-[width] duration-500"
              style={{ width: `${(100 * feitas) / Math.max(1, chaves.length)}%` }}
            />
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <span className="flex items-center gap-2.5 text-[13.5px]">
            <Switch on={faltam} onChange={setFaltam} label="Só o que falta contar" />
            Só o que falta
          </span>
          <span className="flex items-center gap-2.5 text-[13.5px]">
            <Switch on={mostra} onChange={setMostra} label="Mostrar saldo do sistema" />
            Mostrar saldo do sistema
          </span>
          <button
            type="button"
            className="cb-btn cb-btn-sm cb-btn-ghost"
            onClick={() => {
              if (!cancela) {
                setCancela(true);
                return;
              }
              loja.cancelarInventario();
              toast('Contagem cancelada');
            }}
          >
            {cancela ? 'Confirmar: descartar contagem' : 'Cancelar contagem'}
          </button>
        </div>
      </SetCard>
      <div className="flex">
        <Busca value={q} onChange={setQ} placeholder="Nome, cor ou categoria" />
      </div>
      <Land i={1} className="cb-pane overflow-hidden" label="Contagem">
        <ul className="m-0 list-none p-0">
          {lista.map((p) => (
            <li
              key={p.sku}
              className="grid items-center gap-x-4 gap-y-3 border-b border-[var(--cb-line)] px-5 py-3.5 last:border-b-0 max-sm:px-4 lg:grid-cols-[minmax(220px,1fr)_minmax(0,1.8fr)_auto]"
            >
              <span className="flex min-w-0 items-center gap-3">
                <Foto p={p} size={44} />
                <span className="min-w-0">
                  <b className="block font-semibold">{p.nome}</b>
                  <small
                    className={`text-xs ${pronto(p) ? 'font-semibold text-[var(--cb-up)]' : 'cb-faint'}`}
                  >
                    {pronto(p) ? 'Contado' : p.cat}
                  </small>
                </span>
              </span>
              <span className="grid grid-cols-[repeat(auto-fill,minmax(66px,1fr))] gap-2">
                {Object.entries(loja.saldoDe(p)).map(([t, n]) => {
                  const x = inv.c[`${p.sku}|${t}`],
                    d = x ? x.n - x.sis : 0;
                  return (
                    <label key={t} className="grid gap-1 text-[12.5px] font-semibold">
                      <span className="flex justify-between gap-1">
                        {t}
                        {x ? (
                          <span className={corDe(d)}>{d ? sinal(d) : 'ok'}</span>
                        ) : (
                          mostra && <span className="cb-faint font-medium">{n}</span>
                        )}
                      </span>
                      <input
                        key={x ? x.n : 'v'}
                        type="number"
                        min={0}
                        inputMode="numeric"
                        data-conta={`${p.sku}|${t}`}
                        aria-label={`Contagem de ${p.nome}, tamanho ${t}`}
                        defaultValue={x?.n ?? ''}
                        className={`${INPUT} max-md:text-base`}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') e.currentTarget.blur();
                        }}
                        onBlur={(e) => {
                          const v = e.target.value,
                            c = Number(v);
                          if (v === '') {
                            if (x) loja.contar(p.sku, { [t]: null });
                          } else if (!Number.isInteger(c) || c < 0) {
                            e.target.value = x ? String(x.n) : '';
                            toast('Contagem inválida');
                          } else if (c !== x?.n) loja.contar(p.sku, { [t]: c });
                        }}
                      />
                    </label>
                  );
                })}
              </span>
              <button
                type="button"
                className="cb-btn cb-btn-sm justify-self-start"
                aria-label={`Confere com o sistema: ${p.nome}`}
                disabled={pronto(p)}
                onClick={() =>
                  loja.contar(
                    p.sku,
                    Object.fromEntries(
                      Object.entries(loja.saldoDe(p)).filter(([t]) => !inv.c[`${p.sku}|${t}`]),
                    ),
                  )
                }
              >
                {Object.keys(loja.saldoDe(p)).some((t) => inv.c[`${p.sku}|${t}`])
                  ? 'Resto confere'
                  : 'Tudo confere'}
              </button>
            </li>
          ))}
          {!lista.length && (
            <li className="cb-muted p-8 text-center">
              {faltam && !q ? 'Tudo contado. Revise e feche.' : 'Nenhum produto encontrado.'}
            </li>
          )}
        </ul>
      </Land>
      <Sheet
        open={revisa}
        onClose={fechar}
        title="Fechar inventário"
        footer={
          <button
            type="button"
            className="cb-btn cb-btn-ink"
            onClick={() => {
              setRevisa(false);
              loja.fecharInventario();
              toast('Inventário fechado');
            }}
          >
            Fechar e ajustar estoque
          </button>
        }
      >
        <div className="grid gap-4">
          <p>
            {plural(feitas, 'tamanho contado', 'tamanhos contados')}.{' '}
            {feitas < chaves.length
              ? `${num(chaves.length - feitas)} sem contagem ficam como estão.`
              : 'Contagem completa.'}
          </p>
          {dif.length ? (
            <Diferencas dif={dif} />
          ) : (
            <p className="cb-well rounded-[14px] p-3.5 text-[13.5px]">Tudo bate com o sistema.</p>
          )}
        </div>
      </Sheet>
    </>
  );
}
