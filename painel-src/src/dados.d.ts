export type Perm = 'vendas' | 'pedidos' | 'estoque' | 'precos' | 'produtos' | 'catalogos' | 'equipe';

export interface Produto {
  sku: string;
  nome: string;
  marca: string;
  cat: string;
  preco: number;
  de: number;
  est: number;
  min: number;
  grade: Record<string, number> | null;
  estimado: boolean;
  desc: string;
  foto: string;
  ativo: boolean;
}
export interface Frete {
  gratis: number;
  local: number;
  ajuste: number;
  preparo: number;
}
export interface Catalogo {
  id: string;
  nome: string;
  desc: string;
  itens: string[];
}
export interface Funcionario {
  id: string;
  nome: string;
  cargo: string;
  perms: Perm[];
  ativo: boolean;
  teste?: string;
  trocar?: boolean;
}
export interface Pedido {
  n: number;
  t: number;
  nome: string;
  fone: string;
  ent: string;
  frete: number;
  pag: string;
  st: string;
  resp: string;
  ex?: boolean;
  it: { sku: string; nome: string; q: number; preco: number }[];
  h?: { st: string; t: number; por: string }[];
}
export interface Movimento {
  t: number;
  sku: string;
  nome: string;
  tam: string;
  d: number;
  saldo: number;
  tipo: string;
  por: string;
  obs: string;
}
export interface Inventario {
  id: number;
  t: number;
  por: string;
  cat: string;
  c: Record<string, { n: number; sis: number }>;
}
export interface InventarioFeito {
  id: number;
  t: number;
  fim: number;
  por: string;
  cat: string;
  contadas: number;
  dif: { nome: string; tam: string; sis: number; n: number }[];
}
export interface Estado {
  mov: Movimento[];
  inv: { aberto: Inventario | null; feitos: InventarioFeito[] };
  p: Produto[];
  o: Pedido[];
  c: Catalogo[];
  log: { d: number; id: string; nome: string; t: string }[];
  lidas: string[];
  equipe: Funcionario[];
  cfg: { tema: 'light' | 'dark'; paleta: string; meta: number; frete: Frete };
  eu: Funcionario | null;
}
export type FormProduto = Record<
  'nome' | 'marca' | 'cat' | 'preco' | 'de' | 'grade' | 'desc' | 'foto',
  string
>;
export interface FormFuncionario {
  id: string;
  nome: string;
  cargo: string;
  senha: string;
  perms: Perm[];
  ativo: boolean;
}
export let S: Estado;
export const STS: string[];
export const PERM: [Perm, string][];
export const CARGO: Record<string, Perm[]>;
export const assinar: (f: () => void) => () => void;
export const lerVersao: () => number;
export const P: (sku: string) => Produto | undefined;
export const pode: (p: Perm) => boolean;
export const total: (o: Pedido) => number;
export const norm: (s: string) => string;
export const cents: (t: string) => number;
export const pic: (p: Produto) => string;
export const csv: () => string;
export const iniciar: () => void;
export const entrar: (id: string, senha: string) => Promise<string>;
export const sair: () => void;
export const trocarSenha: (atual: string, nova: string, repete: string) => Promise<string>;
export const gravarFuncionario: (v: FormFuncionario, antigo?: string) => Promise<string>;
export const ajustar: (c: Partial<Estado['cfg']>) => void;
export const lerAvisos: (ids: string[]) => void;
export const mudarPedido: (n: number, st: string) => void;
export const mudarEstoque: (sku: string, n: number) => void;
export const mudarVisivel: (sku: string, v: boolean) => void;
export const excluir: (sku: string) => void;
export const duplicar: (sku: string) => void;
export const reajustar: (cat: string, porcento: number) => number;
export const gravarProduto: (v: Partial<FormProduto> & { foto: string }, antigo?: string) => string;
export const gravarCatalogo: (v: { nome: string; desc: string; itens: string[] }, id?: string) => string;
export const excluirCatalogo: (id: string) => void;
export const importar: (t: string) => { ok?: string; erro?: string };
export const restaurar: () => void;
export const compra: object;
export const TIPOS: [string, 1 | -1][];
export const saldoDe: (p: Produto) => Record<string, number>;
export const movimentar: (sku: string, tipo: string, qs: Record<string, number>, obs: string) => string;
export const definirMinimo: (sku: string, n: number) => void;
export const abrirInventario: (cat: string) => void;
export const contar: (sku: string, qs: Record<string, number | null>) => void;
export const cancelarInventario: () => void;
export const fecharInventario: () => void;
