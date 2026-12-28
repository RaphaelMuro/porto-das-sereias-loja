import { useCallback, useState } from 'react';
import type { FormEvent } from 'react';
import { ExternalLink, Plus } from 'lucide-react';
import * as loja from './dados.js';
import type { Catalogo, Funcionario, Perm } from './dados.js';
import {
  Avatar,
  Busca,
  Field,
  Foto,
  INPUT,
  Land,
  Logo,
  plural,
  STYLE,
  Sheet,
  Switch,
  TD,
  Tabela,
  useLoja,
} from './corbel.tsx';
import type { Aviso } from './corbel.tsx';

const iniciais = (n: string) =>
  n
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join('');
const matiz = (s: string) => ([...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7) * 137) % 360;
const texto = (f: FormData, k: string) => String(f.get(k) ?? '');

export function Entrar() {
  const S = useLoja();
  const [id, setId] = useState('');
  const [senha, setSenha] = useState('');
  const [ver, setVer] = useState(false);
  const [erro, setErro] = useState('');
  const [espera, setEspera] = useState(false);
  const teste = S.equipe.filter((f) => f.teste && f.ativo);
  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    if (!id.trim() || !senha) {
      setErro('Preencha ID e senha.');
      return;
    }
    setEspera(true);
    const msg = await loja.entrar(id.trim(), senha);
    setEspera(false);
    setErro(msg);
    if (msg) setSenha('');
  };
  return (
    <div
      data-theme={S.cfg.tema}
      data-palette={S.cfg.paleta}
      className="cb relative isolate grid min-h-[100dvh] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]"
    >
      <style>{STYLE}</style>
      <div className="cb-mesh pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <img
        src={EM.foto('img/loja.webp')}
        alt="Vitrine da Porto das Sereias"
        className="!h-full max-h-[100dvh] w-full object-cover max-lg:hidden"
      />
      <div className="grid content-center justify-items-center px-4 py-10">
        <div className="grid w-full max-w-[460px] gap-5">
          <a href="#inicio" className="inline-flex items-center gap-2.5">
            <Logo />
            <span className="grid leading-tight">
              <b className="text-[17px] font-bold">Porto das Sereias</b>
              <small className="cb-muted text-xs">Protótipo não oficial</small>
            </span>
          </a>
          {S.eu?.trocar ? (
            <section className="cb-pane grid gap-4 p-5" aria-label="Criar senha">
              <div>
                <h1 className="text-[28px] font-bold tracking-[-0.03em]">Crie sua senha</h1>
                <p className="cb-muted mt-1">A senha atual é provisória.</p>
              </div>
              <TrocaSenha toast={() => {}} />
              <button type="button" className="cb-btn cb-btn-ghost justify-self-start" onClick={loja.sair}>
                Sair
              </button>
            </section>
          ) : (
            <>
              <h1 className="text-[34px] font-bold leading-tight tracking-[-0.03em]">Área da equipe</h1>
              <form onSubmit={enviar} noValidate className="cb-pane grid gap-3.5 p-5">
                <Field label="ID do funcionário">
                  <input
                    id="l-id"
                    className={`${INPUT} max-md:text-base`}
                    inputMode="numeric"
                    autoComplete="username"
                    maxLength={12}
                    value={id}
                    onChange={(e) => setId(e.target.value)}
                  />
                </Field>
                <Field label="Senha">
                  <input
                    id="l-senha"
                    className={`${INPUT} max-md:text-base`}
                    type={ver ? 'text' : 'password'}
                    autoComplete="current-password"
                    maxLength={64}
                    value={senha}
                    onChange={(e) => setSenha(e.target.value)}
                  />
                </Field>
                <label className="flex min-h-8 items-center gap-2.5">
                  <input type="checkbox" checked={ver} onChange={(e) => setVer(e.target.checked)} />
                  Mostrar senha
                </label>
                <p role="alert" id="l-erro" className="font-semibold text-[var(--cb-down)] empty:hidden">
                  {erro}
                </p>
                <button type="submit" id="l-ok" className="cb-btn cb-btn-ink" disabled={espera}>
                  {espera ? 'Conferindo' : 'Entrar'}
                </button>
              </form>
              {teste.length > 0 && (
                <section className="cb-pane p-5" aria-label="Acessos fictícios">
                  <h2 className="mb-2 text-[15px] font-semibold">Acessos fictícios para teste</h2>
                  <ul>
                    {teste.map((f) => (
                      <li
                        key={f.id}
                        className="flex items-center gap-3 border-t border-[var(--cb-line)] py-1.5 first:border-t-0"
                      >
                        <b className="w-9 font-semibold">{f.id}</b>
                        <span className="flex-1">{f.cargo}</span>
                        <span className="cb-muted font-mono text-[13px]">{f.teste}</span>
                        <button
                          type="button"
                          data-usa={f.id}
                          className="cb-btn cb-btn-sm"
                          aria-label={`Usar o acesso ${f.id}, ${f.cargo}`}
                          onClick={() => {
                            setId(f.id);
                            setSenha(f.teste ?? '');
                            setErro('');
                            document.getElementById('l-ok')?.focus();
                          }}
                        >
                          Usar
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function TrocaSenha({ toast }: { toast: Aviso }) {
  const S = useLoja();
  const [erro, setErro] = useState('');
  const enviar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget,
      f = new FormData(form);
    const msg = await loja.trocarSenha(texto(f, 'atual'), texto(f, 'nova'), texto(f, 'repete'));
    setErro(msg);
    if (msg) return;
    form.reset();
    toast('Senha trocada');
  };
  return (
    <form onSubmit={enviar} noValidate className="grid gap-3.5">
      <div className="grid gap-3.5 sm:grid-cols-[repeat(auto-fit,minmax(180px,1fr))]">
        {!S.eu?.trocar && (
          <Field label="Senha atual">
            <input
              id="s-atual"
              name="atual"
              type="password"
              autoComplete="current-password"
              className={INPUT}
              maxLength={64}
            />
          </Field>
        )}
        <Field label="Nova senha" hint="8 caracteres, com letras e números">
          <input
            id="s-nova"
            name="nova"
            type="password"
            autoComplete="new-password"
            className={INPUT}
            maxLength={64}
          />
        </Field>
        <Field label="Repita a nova senha">
          <input
            id="s-repete"
            name="repete"
            type="password"
            autoComplete="new-password"
            className={INPUT}
            maxLength={64}
          />
        </Field>
      </div>
      {erro && (
        <p role="alert" className="font-semibold text-[var(--cb-down)]">
          {erro}
        </p>
      )}
      <button type="submit" id="s-ok" className="cb-btn cb-btn-ink justify-self-start">
        Salvar senha
      </button>
    </form>
  );
}

function FuncionarioForm({
  f,
  onPronto,
  toast,
}: {
  f: Funcionario | null;
  onPronto: () => void;
  toast: Aviso;
}) {
  const S = useLoja();
  const mim = !!f && f.id === S.eu?.id;
  const [cargo, setCargo] = useState(f?.cargo ?? 'Vendedor');
  const [perms, setPerms] = useState<Perm[]>(f?.perms ?? loja.CARGO.Vendedor ?? []);
  const [ativo, setAtivo] = useState(f?.ativo ?? true);
  const [erro, setErro] = useState('');
  const livre = (() => {
    let n = 501;
    while (S.equipe.some((x) => x.id === String(n))) n++;
    return String(n);
  })();
  const enviar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const msg = await loja.gravarFuncionario(
      { id: texto(d, 'id'), nome: texto(d, 'nome'), senha: texto(d, 'senha'), cargo, perms, ativo },
      f?.id,
    );
    setErro(msg);
    if (msg) return;
    toast('Funcionário salvo');
    onPronto();
  };
  return (
    <form id="cb-ffunc" onSubmit={enviar} noValidate className="grid gap-3.5">
      <Field label="Nome">
        <input id="g-nome" name="nome" className={INPUT} maxLength={60} defaultValue={f?.nome} />
      </Field>
      <div className="grid gap-3.5 sm:grid-cols-2">
        <Field label="ID">
          <input
            id="g-id"
            name="id"
            className={INPUT}
            inputMode="numeric"
            maxLength={12}
            defaultValue={f?.id ?? livre}
            readOnly={!!f}
          />
        </Field>
        <Field label="Cargo">
          <select
            id="g-cargo"
            className={INPUT}
            value={cargo}
            disabled={mim}
            onChange={(e) => {
              setCargo(e.target.value);
              setPerms(loja.CARGO[e.target.value] ?? []);
            }}
          >
            {Object.keys(loja.CARGO).map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </Field>
      </div>
      <Field
        label={f ? 'Nova senha provisória' : 'Senha provisória'}
        hint={f ? 'Deixe vazio para manter a atual' : 'A pessoa troca no primeiro acesso'}
      >
        <input id="g-senha" name="senha" type="text" autoComplete="off" className={INPUT} maxLength={64} />
      </Field>
      <fieldset className="grid gap-1" disabled={mim}>
        <legend className="cb-muted mb-1 text-[12.5px] font-semibold">Permissões</legend>
        {loja.PERM.map(([k, n]) => (
          <label key={k} className="flex min-h-9 items-center gap-2.5">
            <input
              type="checkbox"
              value={k}
              checked={perms.includes(k)}
              onChange={(e) => setPerms(e.target.checked ? [...perms, k] : perms.filter((x) => x !== k))}
            />
            {n}
          </label>
        ))}
      </fieldset>
      {f && !mim && (
        <div className="flex items-center justify-between border-t border-[var(--cb-line)] pt-3.5">
          <span className="font-semibold">Acesso ativo</span>
          <Switch on={ativo} label="Acesso ativo" onChange={setAtivo} />
        </div>
      )}
      {mim && (
        <p className="cb-muted text-[13px]">Você não muda o próprio cargo nem as próprias permissões.</p>
      )}
      {erro && (
        <p role="alert" className="font-semibold text-[var(--cb-down)]">
          {erro}
        </p>
      )}
    </form>
  );
}

export function TeamView({ toast }: { toast: Aviso }) {
  const S = useLoja();
  const [aberto, setAberto] = useState<string | null>(null);
  const fechar = useCallback(() => setAberto(null), []);
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2.5">
        <p className="cb-muted min-w-0 flex-1 basis-[260px]">
          Cada pessoa entra com ID e senha próprios. O cliente não precisa de conta.
        </p>
        <button type="button" className="cb-btn cb-btn-ink" onClick={() => setAberto('')}>
          <Plus size={16} aria-hidden="true" />
          Novo funcionário
        </button>
      </div>
      <Tabela
        label="Funcionários"
        cols={[['Funcionário'], ['ID'], ['Acesso', 'max-sm:hidden'], ['Situação'], ['', '']]}
      >
        {S.equipe.map((f) => (
          <tr key={f.id} className="cb-row border-b border-[var(--cb-line)] last:border-b-0">
            <td className={TD}>
              <span className="flex items-center gap-2.5">
                <Avatar m={{ initials: iniciais(f.nome), name: f.nome, hue: matiz(f.nome) }} size={34} />
                <span>
                  <b className="block font-semibold">{f.nome}</b>
                  <small className="cb-faint text-xs">{f.cargo}</small>
                </span>
              </span>
            </td>
            <td className={`${TD} max-sm:order-3`}>
              <span className="cb-muted sm:hidden">ID </span>
              {f.id}
            </td>
            <td className={`${TD} cb-muted max-sm:hidden`}>
              {f.perms.length === loja.PERM.length
                ? 'Total'
                : `${f.perms.length} de ${loja.PERM.length} permissões`}
            </td>
            <td className={`${TD} max-sm:order-4`}>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ background: f.ativo ? 'var(--cb-up)' : 'var(--cb-down)' }}
                  aria-hidden="true"
                />
                {f.ativo ? (f.trocar ? 'Senha provisória' : 'Ativo') : 'Bloqueado'}
              </span>
            </td>
            <td className={`${TD} text-right max-sm:order-2`}>
              <button
                type="button"
                className="cb-btn cb-btn-sm"
                aria-label={`Editar ${f.nome}`}
                onClick={() => setAberto(f.id)}
              >
                Editar
              </button>
            </td>
          </tr>
        ))}
      </Tabela>
      <p className="cb-faint text-[12.5px]">
        O login é uma demonstração neste navegador. A versão real precisa de servidor.
      </p>
      <Sheet
        open={aberto !== null}
        onClose={fechar}
        title={aberto ? 'Editar funcionário' : 'Novo funcionário'}
        footer={
          <button type="submit" form="cb-ffunc" className="cb-btn cb-btn-ink">
            Salvar funcionário
          </button>
        }
      >
        <FuncionarioForm
          key={aberto ?? 'x'}
          f={S.equipe.find((x) => x.id === aberto) ?? null}
          onPronto={fechar}
          toast={toast}
        />
      </Sheet>
    </div>
  );
}

function CatalogoForm({ c, onPronto, toast }: { c: Catalogo | null; onPronto: () => void; toast: Aviso }) {
  const S = useLoja();
  const [itens, setItens] = useState<string[]>(c?.itens ?? []);
  const [q, setQ] = useState('');
  const [erro, setErro] = useState('');
  const [apagar, setApagar] = useState(false);
  const enviar = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget),
      msg = loja.gravarCatalogo({ nome: texto(f, 'nome'), desc: texto(f, 'desc'), itens }, c?.id);
    setErro(msg);
    if (msg) return;
    toast('Catálogo salvo');
    onPronto();
  };
  return (
    <form id="cb-fcat" onSubmit={enviar} noValidate className="grid gap-3.5">
      <Field label="Nome">
        <input id="c-nome" name="nome" className={INPUT} maxLength={50} defaultValue={c?.nome} />
      </Field>
      <Field label="Frase curta">
        <input id="c-desc" name="desc" className={INPUT} maxLength={90} defaultValue={c?.desc} />
      </Field>
      <div className="flex">
        <Busca value={q} onChange={setQ} placeholder="Buscar produto" />
      </div>
      <p className="cb-muted text-[13px] font-semibold" aria-live="polite">
        {plural(itens.length, 'produto escolhido', 'produtos escolhidos')}
      </p>
      <div className="cb-well cb-scroll max-h-[340px] overflow-y-auto rounded-[14px] px-3 py-1.5">
        {S.p
          .filter((p) => loja.norm(`${p.nome} ${p.marca} ${p.cat}`).includes(loja.norm(q.trim())))
          .map((p) => (
            <label key={p.sku} className="flex min-h-11 items-center gap-2.5">
              <input
                type="checkbox"
                value={p.sku}
                checked={itens.includes(p.sku)}
                onChange={(e) =>
                  setItens(e.target.checked ? [...itens, p.sku] : itens.filter((x) => x !== p.sku))
                }
              />
              <Foto p={p} size={32} />
              <span className="min-w-0 flex-1 truncate">{p.nome}</span>
            </label>
          ))}
      </div>
      {erro && (
        <p role="alert" className="font-semibold text-[var(--cb-down)]">
          {erro}
        </p>
      )}
      {c && (
        <button
          type="button"
          className="cb-btn cb-btn-ghost justify-self-start"
          onClick={() => {
            if (!apagar) {
              setApagar(true);
              return;
            }
            loja.excluirCatalogo(c.id);
            toast('Catálogo excluído');
            onPronto();
          }}
        >
          {apagar ? 'Confirmar: excluir para sempre' : 'Excluir catálogo'}
        </button>
      )}
    </form>
  );
}

export function CatalogsView({ toast }: { toast: Aviso }) {
  const S = useLoja();
  const [aberto, setAberto] = useState<string | null>(null);
  const fechar = useCallback(() => setAberto(null), []);
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2.5">
        <p className="cb-muted min-w-0 flex-1 basis-[260px]">
          Agrupe produtos por assunto. Cada catálogo tem página própria no site.
        </p>
        <button type="button" className="cb-btn cb-btn-ink" onClick={() => setAberto('')}>
          <Plus size={16} aria-hidden="true" />
          Novo catálogo
        </button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {S.c.map((c, i) => {
          const ps = c.itens.map(loja.P).filter((p) => p !== undefined);
          return (
            <Land key={c.id} i={i} className="cb-pane grid content-between gap-4 p-5" label={c.nome}>
              <div className="grid gap-3">
                <div className="flex -space-x-2">
                  {ps.slice(0, 5).map((p) => (
                    <Foto key={p.sku} p={p} size={48} />
                  ))}
                </div>
                <div>
                  <h2 className="text-[17px] font-semibold">{c.nome}</h2>
                  <p className="cb-muted text-[13px]">{c.desc}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="cb-faint mr-auto text-[12.5px]">
                  {plural(ps.length, 'produto', 'produtos')}
                </span>
                <a
                  href={`#colecao-${c.id}`}
                  className="cb-btn cb-btn-sm"
                  aria-label={`Abrir ${c.nome} no site`}
                >
                  <ExternalLink size={14} aria-hidden="true" />
                  Abrir
                </a>
                <button
                  type="button"
                  className="cb-btn cb-btn-sm"
                  aria-label={`Editar ${c.nome}`}
                  onClick={() => setAberto(c.id)}
                >
                  Editar
                </button>
              </div>
            </Land>
          );
        })}
      </div>
      {!S.c.length && <p className="cb-muted text-center">Crie o primeiro catálogo.</p>}
      <Sheet
        open={aberto !== null}
        onClose={fechar}
        title={aberto ? 'Editar catálogo' : 'Novo catálogo'}
        footer={
          <button type="submit" form="cb-fcat" className="cb-btn cb-btn-ink">
            Salvar catálogo
          </button>
        }
      >
        <CatalogoForm
          key={aberto ?? 'x'}
          c={S.c.find((x) => x.id === aberto) ?? null}
          onPronto={fechar}
          toast={toast}
        />
      </Sheet>
    </div>
  );
}
