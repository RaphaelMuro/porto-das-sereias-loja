'use client';

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import type {
  ButtonHTMLAttributes,
  CSSProperties,
  FormEvent,
  KeyboardEvent as ReactKeyboardEvent,
  ReactNode,
  RefObject,
} from 'react';
import {
  AnimatePresence,
  MotionConfig,
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
} from 'motion/react';
import {
  ArrowRight,
  ArrowUp,
  Bell,
  BookOpen,
  Boxes,
  ChartColumn,
  Check,
  Clock,
  Copy,
  FileSpreadsheet,
  History,
  Info,
  LayoutGrid,
  LogOut,
  Moon,
  MoreHorizontal,
  Package,
  Percent,
  Plus,
  Search,
  Settings,
  ShoppingCart,
  Store,
  Sun,
  TriangleAlert,
  Truck,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import * as loja from './dados.js';
import type { FormProduto, Pedido, Perm, Produto } from './dados.js';
import { analisar, clientes, relatorio } from './analise.ts';
import type { Analise, Scope } from './analise.ts';
import { StockView } from './estoque.tsx';
import { CatalogsView, Entrar, TeamView, TrocaSenha } from './equipe.tsx';

export type CorbelPalette = 'sereia' | 'ambar' | 'mono' | 'pastel' | 'ocean' | 'sage';
export type CorbelTheme = 'light' | 'dark';

export function useLoja() {
  useSyncExternalStore(loja.assinar, loja.lerVersao);
  return loja.S;
}

const EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];
const IN_OUT: [number, number, number, number] = [0.65, 0, 0.35, 1];

const BACK: [number, number, number, number] = [0.22, 1, 0.36, 1];

const money = (n: number) =>
  Math.round(n).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
export const money2 = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const moneyK = (n: number) =>
  n >= 1000
    ? `${(n / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mil`
    : String(Math.round(n));
export const num = (n: number) => Math.round(n).toLocaleString('pt-BR');
export const plural = (n: number, um: string, varios: string) => `${num(n)} ${n === 1 ? um : varios}`;
export const quando = (t: number) =>
  new Date(t).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
const diaMes = (t: number) => new Date(t).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join('');
const corDe = (s: string) => ([...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7) * 137) % 360;
function relTime(t: number) {
  const min = (Date.now() - t) / 60000;
  if (min < 1) return 'agora';
  if (min < 60) return `há ${Math.round(min)} min`;
  if (min < 1440) return `há ${Math.round(min / 60)} h`;
  const d = Math.round(min / 1440);
  return d === 1 ? 'há 1 dia' : d < 60 ? `há ${d} dias` : new Date(t).toLocaleDateString('pt-BR');
}

const SCOPES: { id: Scope; label: string }[] = [
  { id: 'all', label: 'Visão geral' },
  { id: 'online', label: 'Entrega' },
  { id: 'store', label: 'Retirada' },
];
const MONTHS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
const MESES = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
];
const DAYS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
const DAYPARTS = ['0h às 8h', '8h às 12h', '12h às 16h', '16h às 24h'];
const DAYPART_SHORT = ['0–8h', '8–12h', '12–16h', '16–24h'];
const fillY = (v: number, max: number) => (1 - Math.min(1, max ? v / max : 0)) * 100;
function topoEixo(v: number) {
  const passo = Math.max(v * 1.04, 100) / 4,
    mag = 10 ** Math.floor(Math.log10(passo));
  return ([1, 1.5, 2, 2.5, 3, 4, 5, 7.5, 10].map((k) => k * mag).find((k) => k >= passo) ?? passo) * 4;
}

type Channel = 'online' | 'store';
type OrderStatus = 'pending' | 'paid' | 'packed' | 'shipped' | 'delivered' | 'cancelled';
const FLOW: OrderStatus[] = ['pending', 'paid', 'packed', 'shipped', 'delivered'];
const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: 'Aguardando pagamento',
  paid: 'Pago',
  packed: 'Em separação',
  shipped: 'Enviado',
  delivered: 'Entregue',
  cancelled: 'Cancelado',
};
const CURTO: Record<OrderStatus, string> = { ...STATUS_LABEL, pending: 'Aguardando', packed: 'Separação' };
const STATUS_DOT: Record<OrderStatus, string> = {
  pending: 'var(--cb-warn)',
  paid: 'var(--cb-primary)',
  packed: 'var(--cb-sea)',
  shipped: 'var(--cb-primary-2)',
  delivered: 'var(--cb-up)',
  cancelled: 'var(--cb-down)',
};
const deLoja = (st: string) => ([...FLOW, 'cancelled'] as OrderStatus[])[loja.STS.indexOf(st)] ?? 'pending';
interface Order {
  id: string;
  n: number;
  customer: string;
  fone: string;
  hue: number;
  channel: Channel;
  payment: string;
  status: OrderStatus;
  placed: number;
  lines: { name: string; qty: number; price: number; prod?: Produto }[];
  frete: number;
  resp: string;
  address: string;
  history: { status: OrderStatus; t: number; by: string }[];
}
const paraPainel = (o: Pedido): Order => ({
  id: `#${o.n}`,
  n: o.n,
  customer: o.nome,
  fone: o.fone,
  hue: corDe(o.nome),
  channel: o.ent.startsWith('Entrega') ? 'online' : 'store',
  payment: o.pag,
  status: deLoja(o.st),
  placed: o.t,
  lines: o.it.map((i) => ({ name: i.nome, qty: i.q, price: i.preco / 100, prod: loja.P(i.sku) })),
  frete: o.frete / 100,
  resp: o.resp,
  address: o.ent.replace(/^Entrega: /, ''),
  history: o.h?.length
    ? o.h.map((h) => ({ status: deLoja(h.st), t: h.t, by: h.por }))
    : [{ status: 'pending', t: o.t, by: 'Site' }],
});
const subtotal = (o: Order) => o.lines.reduce((s, l) => s + l.qty * l.price, 0);
const orderTotal = (o: Order) => subtotal(o) + o.frete;
const itemsOf = (o: Order) => o.lines.reduce((s, l) => s + l.qty, 0);
const isOpen = (o: Order) => o.status !== 'delivered' && o.status !== 'cancelled';

interface Member {
  initials: string;
  name: string;
  hue: number;
}

export const STYLE = `
.cb{
  --cb-bg:#e6ecef;--cb-mesh-a:#bcd9f2;--cb-mesh-b:#bfe6d6;--cb-mesh-c:#f6cfc7;
  --cb-glass:rgba(255,255,255,.5);--cb-glass-2:rgba(255,255,255,.66);--cb-glass-3:rgba(255,255,255,.86);--cb-rim:rgba(255,255,255,.82);
  --cb-float:#fbfcfd;--cb-surface:#fbfcfd;--cb-surface-2:rgba(255,255,255,.55);
  --cb-well:rgba(20,32,42,.06);--cb-line:rgba(20,32,42,.09);--cb-line-2:rgba(20,32,42,.16);
  --cb-shadow:0 1px 0 rgba(255,255,255,.7) inset,0 24px 48px -30px rgba(28,60,82,.3);
  --cb-shadow-lift:0 1px 2px rgba(20,32,42,.05),0 14px 30px -16px rgba(28,60,82,.3);
  --cb-shadow-pop:0 24px 60px -18px rgba(20,40,56,.34),0 2px 6px rgba(20,40,56,.08);
  --cb-text:#14202a;--cb-muted:#4c5a65;--cb-faint:#5f6d78;
  --cb-primary:#2a6f9a;--cb-primary-2:#8ec3ea;--cb-primary-ink:#1d5578;--cb-primary-soft:#d6e8f5;
  --cb-pill:#14202a;--cb-on-pill:#f3f7f8;--cb-dock:#14202a;--cb-on-dock:#f3f7f8;
  --cb-sky:#a9d2f1;--cb-mint:#a7e1ca;--cb-coral:#f6b4a3;--cb-lemon:#f1e08f;
  --cb-ocean:#1f4d6a;--cb-oc-1:#a9d2f1;--cb-oc-2:#a7e1ca;--cb-oc-3:#f1e08f;--cb-sat:1;
  --cb-c1:#2a6f9a;--cb-c2:#8ec3ea;--cb-c3:#2f9a7e;--cb-c4:#df7659;--cb-c5:#cf9426;
  --cb-hatch:rgba(42,111,154,.22);--cb-hatch-bg:rgba(42,111,154,.05);
  --cb-heat-0:#e3ebef;--cb-heat-1:#cbe1f0;--cb-heat-2:#98c5e5;--cb-heat-3:#5a9bc8;--cb-heat-4:#2a6f9a;
  --cb-up:#22735c;--cb-up-soft:#d5eee4;--cb-down:#b1412a;--cb-down-soft:#f8e1da;
  --cb-warn:#85580a;--cb-warn-soft:#f5ead2;--cb-sea:#1b6e78;--cb-sea-soft:#d3ecee;
  --background:var(--cb-bg);--foreground:var(--cb-text);--muted-foreground:var(--cb-muted);--border:var(--cb-line);--card:var(--cb-float);
  color-scheme:light;color:var(--cb-text);background:var(--cb-bg);
  font-family:Figtree,'Avenir Next','Avenir','Segoe UI Variable Display','Segoe UI','Helvetica Neue',ui-sans-serif,system-ui,-apple-system,sans-serif;
  font-size:14px;font-weight:500;line-height:1.45;font-variant-numeric:tabular-nums;-webkit-font-smoothing:antialiased;
}
.cb[data-theme="dark"]{
  --cb-bg:#0c1216;--cb-mesh-a:rgba(70,140,200,.32);--cb-mesh-b:rgba(46,160,128,.24);--cb-mesh-c:rgba(230,120,95,.15);
  --cb-glass:rgba(255,255,255,.05);--cb-glass-2:rgba(255,255,255,.085);--cb-glass-3:#1d272e;--cb-rim:rgba(255,255,255,.075);
  --cb-float:#1a242b;--cb-surface:#172129;--cb-surface-2:rgba(255,255,255,.06);
  --cb-well:rgba(255,255,255,.065);--cb-line:rgba(255,255,255,.085);--cb-line-2:rgba(255,255,255,.16);
  --cb-shadow:0 1px 0 rgba(255,255,255,.05) inset,0 24px 48px -30px rgba(0,0,0,.7);
  --cb-shadow-lift:0 1px 2px rgba(0,0,0,.3),0 14px 32px -16px rgba(0,0,0,.75);
  --cb-shadow-pop:0 24px 60px -18px rgba(0,0,0,.7),0 0 0 1px rgba(255,255,255,.08);
  --cb-text:#e8eef1;--cb-muted:#a7b3bb;--cb-faint:#8d9aa3;
  --cb-primary:#79b6e3;--cb-primary-2:#a9d2f1;--cb-primary-ink:#a9d2f1;--cb-primary-soft:rgba(121,182,227,.15);
  --cb-pill:#e8eef1;--cb-on-pill:#0f171c;--cb-dock:rgba(255,255,255,.08);--cb-on-dock:#e8eef1;--cb-ocean:#24597a;
  --cb-c1:#79b6e3;--cb-c2:#b8daf3;--cb-c3:#5fcaa8;--cb-c4:#f09a82;--cb-c5:#e7b552;
  --cb-hatch:rgba(140,195,235,.26);--cb-hatch-bg:rgba(140,195,235,.06);
  --cb-heat-0:#172128;--cb-heat-1:#1d3a50;--cb-heat-2:#27597b;--cb-heat-3:#3e83b4;--cb-heat-4:#8ec3ea;
  --cb-up:#6fd3b0;--cb-up-soft:rgba(111,211,176,.13);--cb-down:#f2937c;--cb-down-soft:rgba(242,147,124,.13);
  --cb-warn:#e8bd62;--cb-warn-soft:rgba(232,189,98,.13);--cb-sea:#6ccbd3;--cb-sea-soft:rgba(108,203,211,.13);
  color-scheme:dark;
}
.cb[data-palette="sereia"]{
  --cb-bg:#f3f1f3;--cb-mesh-a:#e2cdeb;--cb-mesh-b:#cdeee9;--cb-mesh-c:#eee3f3;
  --cb-text:#23102c;--cb-muted:#5d4d66;--cb-faint:#6f5f78;
  --cb-primary:#5b0a78;--cb-primary-2:#b98acb;--cb-primary-ink:#5b0a78;--cb-primary-soft:#ecdcf3;
  --cb-pill:#3c0552;--cb-on-pill:#ffffff;--cb-dock:#3c0552;--cb-on-dock:#f7effb;
  --cb-sky:#e3d5ea;--cb-mint:#9fe5db;--cb-lemon:#f0e3d0;--cb-coral:#f3bfb4;
  --cb-ocean:#4a0764;--cb-oc-1:#8fe6da;--cb-oc-2:#a86cc0;--cb-oc-3:#eedff5;
  --cb-c1:#7a1f9c;--cb-c2:#17a594;--cb-c3:#e0705c;--cb-c4:#4f7fd6;--cb-c5:#d99a1c;
  --cb-hatch:rgba(91,10,120,.24);--cb-hatch-bg:rgba(91,10,120,.05);
  --cb-heat-0:#e9e2ed;--cb-heat-1:#dcc3e6;--cb-heat-2:#bd8fd0;--cb-heat-3:#8e46aa;--cb-heat-4:#5b0a78;
}
.cb[data-palette="sereia"][data-theme="dark"]{
  --cb-bg:#160c1b;--cb-mesh-a:rgba(140,50,180,.28);--cb-mesh-b:rgba(31,184,166,.15);--cb-mesh-c:rgba(190,130,220,.09);
  --cb-float:#271a2e;--cb-surface:#201426;--cb-glass-3:#33233b;
  --cb-text:#f4edf7;--cb-muted:#bcaec4;--cb-faint:#a294ab;
  --cb-primary:#cf98e6;--cb-primary-2:#e5c6f1;--cb-primary-ink:#dcb2ee;--cb-primary-soft:rgba(207,152,230,.16);
  --cb-pill:#f4edf7;--cb-on-pill:#2a0e36;--cb-dock:rgba(255,255,255,.08);--cb-on-dock:#f4edf7;
  --cb-sky:#d3b2e0;--cb-mint:#9fe5db;--cb-lemon:#e6d6bf;--cb-coral:#eab0a4;--cb-ocean:#4a0764;
  --cb-c1:#b76bd3;--cb-c2:#1fa392;--cb-c3:#dd6c58;--cb-c4:#5587dc;--cb-c5:#c48a1a;
  --cb-hatch:rgba(207,152,230,.28);--cb-hatch-bg:rgba(207,152,230,.06);
  --cb-heat-0:#291b30;--cb-heat-1:#452054;--cb-heat-2:#6b3182;--cb-heat-3:#9b55b6;--cb-heat-4:#d9a6ec;
}
.cb[data-palette="ambar"]{
  --cb-bg:#f4f1e9;--cb-mesh-a:#ffe49a;--cb-mesh-b:#f3ead2;--cb-mesh-c:#fbdca0;
  --cb-text:#17140f;--cb-muted:#575044;--cb-faint:#6b6354;
  --cb-primary:#a06a00;--cb-primary-2:#ffc20e;--cb-primary-ink:#7a5000;--cb-primary-soft:#fdebb8;
  --cb-pill:#0e0e0e;--cb-on-pill:#ffc20e;--cb-dock:#0e0e0e;--cb-on-dock:#f5f3ef;
  --cb-sky:#ffc20e;--cb-mint:#fffdf6;--cb-lemon:#ffe08a;--cb-coral:#f4b48a;
  --cb-ocean:#16140f;--cb-oc-1:#ffc20e;--cb-oc-2:#8a6a14;--cb-oc-3:#fff1c4;
  --cb-c1:#eda100;--cb-c2:#2a78d6;--cb-c3:#1baf7a;--cb-c4:#e87ba4;--cb-c5:#4a3aa7;
  --cb-hatch:rgba(160,106,0,.26);--cb-hatch-bg:rgba(160,106,0,.05);
  --cb-heat-0:#ebe6da;--cb-heat-1:#fbe3a3;--cb-heat-2:#f2bd3a;--cb-heat-3:#c88a08;--cb-heat-4:#7a5000;
}
.cb[data-palette="ambar"][data-theme="dark"]{
  --cb-bg:#0e0e0e;--cb-mesh-a:rgba(255,194,14,.17);--cb-mesh-b:rgba(255,160,20,.09);--cb-mesh-c:rgba(255,230,150,.06);
  --cb-float:#1f1d19;--cb-surface:#1a1917;--cb-glass-3:#2a2721;
  --cb-text:#f5f3ef;--cb-muted:#b9b4aa;--cb-faint:#9c968b;
  --cb-primary:#ffc20e;--cb-primary-2:#ffdf7e;--cb-primary-ink:#ffd45a;--cb-primary-soft:rgba(255,194,14,.16);
  --cb-pill:#ffc20e;--cb-on-pill:#0e0e0e;--cb-dock:rgba(255,255,255,.08);--cb-on-dock:#f5f3ef;
  --cb-mint:#f5f3ef;--cb-lemon:#e9cf86;--cb-coral:#ee9a6b;--cb-ocean:#23201a;
  --cb-c1:#c98500;--cb-c2:#3987e5;--cb-c3:#d95926;--cb-c4:#199e70;--cb-c5:#9085e9;
  --cb-hatch:rgba(255,194,14,.3);--cb-hatch-bg:rgba(255,194,14,.06);
  --cb-heat-0:#211f1b;--cb-heat-1:#4a3a10;--cb-heat-2:#80610f;--cb-heat-3:#c08f10;--cb-heat-4:#ffc20e;
}
.cb[data-palette="mono"]{
  --cb-bg:#efefed;--cb-mesh-a:#e1e1de;--cb-mesh-b:#f9f9f7;--cb-mesh-c:#e6e6e3;
  --cb-glass:rgba(255,255,255,.64);--cb-glass-2:rgba(255,255,255,.78);--cb-glass-3:rgba(255,255,255,.94);--cb-rim:rgba(255,255,255,.92);
  --cb-float:#fcfcfb;--cb-surface:#fcfcfb;
  --cb-well:rgba(17,17,17,.06);--cb-line:rgba(17,17,17,.09);--cb-line-2:rgba(17,17,17,.17);
  --cb-shadow:0 1px 0 rgba(255,255,255,.8) inset,0 22px 44px -30px rgba(0,0,0,.22);
  --cb-text:#121212;--cb-muted:#4f4f4c;--cb-faint:#636360;
  --cb-primary:#121212;--cb-primary-2:#a3a39e;--cb-primary-ink:#121212;--cb-primary-soft:#e4e4e1;
  --cb-pill:#121212;--cb-on-pill:#f6f6f4;--cb-dock:#121212;--cb-on-dock:#f6f6f4;
  --cb-sky:#121212;--cb-mint:#ffffff;--cb-lemon:#e2e2de;--cb-coral:#d2d2cd;
  --cb-ocean:#121212;--cb-oc-1:#ffffff;--cb-oc-2:#8e8e89;--cb-oc-3:#cfcfca;
  --cb-c1:#121212;--cb-c2:#b4b4af;--cb-c3:#6a6a66;--cb-c4:#8e8e89;--cb-c5:#c8c8c3;
  --cb-hatch:rgba(0,0,0,.16);--cb-hatch-bg:rgba(0,0,0,.035);
  --cb-heat-0:#e8e8e5;--cb-heat-1:#d0d0cc;--cb-heat-2:#a6a6a1;--cb-heat-3:#696965;--cb-heat-4:#121212;
  --cb-sea:#3f3f3c;--cb-sea-soft:#e4e4e1;--cb-sat:0;
}
.cb[data-palette="mono"][data-theme="dark"]{
  --cb-bg:#0b0b0b;--cb-mesh-a:rgba(255,255,255,.05);--cb-mesh-b:rgba(255,255,255,.025);--cb-mesh-c:rgba(255,255,255,.035);
  --cb-glass:rgba(255,255,255,.045);--cb-glass-2:rgba(255,255,255,.08);--cb-glass-3:#202020;--cb-rim:rgba(255,255,255,.075);
  --cb-float:#1a1a1a;--cb-surface:#161616;
  --cb-well:rgba(255,255,255,.065);--cb-line:rgba(255,255,255,.085);--cb-line-2:rgba(255,255,255,.16);
  --cb-shadow:0 1px 0 rgba(255,255,255,.05) inset,0 24px 48px -30px rgba(0,0,0,.8);
  --cb-text:#ededeb;--cb-muted:#a9a9a5;--cb-faint:#8e8e8a;
  --cb-primary:#ededeb;--cb-primary-2:#6c6c68;--cb-primary-ink:#ffffff;--cb-primary-soft:rgba(255,255,255,.1);
  --cb-pill:#ededeb;--cb-on-pill:#111111;--cb-dock:rgba(255,255,255,.08);--cb-on-dock:#ededeb;
  --cb-sky:#f0f0ee;--cb-mint:#d6d6d2;--cb-lemon:#c2c2bd;--cb-coral:#ababa6;--cb-ocean:#222222;
  --cb-c1:#ededeb;--cb-c2:#6c6c68;--cb-c3:#a9a9a5;--cb-c4:#8e8e8a;--cb-c5:#c4c4bf;
  --cb-hatch:rgba(255,255,255,.2);--cb-hatch-bg:rgba(255,255,255,.04);
  --cb-heat-0:#1a1a1a;--cb-heat-1:#2e2e2e;--cb-heat-2:#4c4c4a;--cb-heat-3:#8a8a86;--cb-heat-4:#ededeb;
  --cb-sea:#c4c4bf;--cb-sea-soft:rgba(255,255,255,.1);
}
.cb[data-palette="ocean"]{
  --cb-bg:#e4ebf0;--cb-mesh-a:#b4d3ef;--cb-mesh-b:#b6e2e6;--cb-mesh-c:#cfe0f3;
  --cb-sky:#9fcbef;--cb-mint:#9fdce0;--cb-lemon:#cfe3f5;--cb-coral:#8fc6d6;
  --cb-ocean:#173f5f;--cb-oc-1:#9fcbef;--cb-oc-2:#9fdce0;--cb-oc-3:#ffffff;
}
.cb[data-palette="ocean"][data-theme="dark"]{
  --cb-bg:#0a1118;--cb-mesh-a:rgba(60,130,200,.34);--cb-mesh-b:rgba(40,160,170,.24);--cb-mesh-c:rgba(90,140,210,.16);
  --cb-ocean:#1e4c70;
}
.cb[data-palette="sage"]{
  --cb-bg:#e9ebe4;--cb-mesh-a:#cfe3c8;--cb-mesh-b:#e6e2c6;--cb-mesh-c:#c9e2d6;
  --cb-primary:#2f6b4f;--cb-primary-2:#9ccdb2;--cb-primary-ink:#245640;--cb-primary-soft:#dcede3;
  --cb-sky:#bfe0c4;--cb-mint:#a9dcc6;--cb-lemon:#ece2a8;--cb-coral:#e9c9a7;
  --cb-ocean:#234a3a;--cb-oc-1:#bfe0c4;--cb-oc-2:#ece2a8;--cb-oc-3:#ffffff;
  --cb-c1:#2f6b4f;--cb-c2:#9ccdb2;--cb-c3:#5c9a3e;--cb-c4:#d0864f;--cb-c5:#c79a2a;
  --cb-hatch:rgba(47,107,79,.22);--cb-hatch-bg:rgba(47,107,79,.05);
  --cb-heat-0:#e5ebe3;--cb-heat-1:#cfe5d6;--cb-heat-2:#9fcbb0;--cb-heat-3:#5f9e7c;--cb-heat-4:#2f6b4f;
}
.cb[data-palette="sage"][data-theme="dark"]{
  --cb-bg:#0c120f;--cb-mesh-a:rgba(80,160,110,.28);--cb-mesh-b:rgba(200,180,90,.14);--cb-mesh-c:rgba(60,150,130,.2);
  --cb-primary:#8fd1ad;--cb-primary-2:#b9e3c8;--cb-primary-ink:#b9e3c8;--cb-primary-soft:rgba(143,209,173,.15);--cb-ocean:#2a5845;
  --cb-c1:#8fd1ad;--cb-c2:#c9e8d3;--cb-c3:#a6d36f;--cb-c4:#f0a576;--cb-c5:#e7c159;
  --cb-hatch:rgba(150,215,175,.26);--cb-hatch-bg:rgba(150,215,175,.06);
  --cb-heat-0:#151d18;--cb-heat-1:#1d3a2b;--cb-heat-2:#295c43;--cb-heat-3:#3f8d64;--cb-heat-4:#8fd1ad;
}
@layer components{
.cb *,.cb *::before,.cb *::after{box-sizing:border-box}
.cb button{cursor:pointer}
.cb :focus-visible{outline:2px solid var(--cb-text);outline-offset:2px}
.cb ::selection{background:var(--cb-sky);color:#14202a}
.cb-muted{color:var(--cb-muted)}.cb-faint{color:var(--cb-faint)}
.cb-pane{position:relative;min-width:0;border-radius:22px;background:var(--cb-glass);box-shadow:inset 0 0 0 1px var(--cb-rim),var(--cb-shadow)}
.cb-float{background:var(--cb-float);box-shadow:var(--cb-shadow-pop),inset 0 0 0 1px var(--cb-line)}
.cb-well{background:var(--cb-well)}
.cb-btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;height:40px;padding:0 16px;border-radius:999px;background:var(--cb-glass-2);box-shadow:inset 0 0 0 1px var(--cb-line-2);font-weight:600;font-size:13.5px;white-space:nowrap;transition:background-color .2s,color .2s}
.cb-btn:hover{background:var(--cb-glass-3)}
.cb-btn-ink{background:var(--cb-pill);color:var(--cb-on-pill);box-shadow:none}
.cb-btn-ink:hover{background:color-mix(in srgb,var(--cb-pill) 84%,var(--cb-primary))}
.cb-btn-ghost{background:transparent;box-shadow:none;color:var(--cb-muted)}
.cb-btn-ghost:hover{background:var(--cb-well);color:var(--cb-text)}
.cb-btn-sm{height:34px;padding:0 13px;font-size:12.5px}
.cb-input{width:100%;height:40px;padding:0 14px;border:0;border-radius:14px;background:var(--cb-glass-2);box-shadow:inset 0 0 0 1px var(--cb-line-2);color:var(--cb-text);font:inherit;transition:box-shadow .2s}
.cb-input::placeholder{color:var(--cb-faint)}
.cb-input:focus{outline:none;box-shadow:inset 0 0 0 1.5px var(--cb-text)}
.cb-av{display:inline-grid;place-items:center;flex:none;border-radius:50%;font-weight:700;letter-spacing:.02em;
  background:hsl(var(--h) calc(62% * var(--cb-sat)) 88%);color:hsl(var(--h) calc(45% * var(--cb-sat)) 24%)}
.cb[data-theme="dark"] .cb-av{background:hsl(var(--h) calc(32% * var(--cb-sat)) 28%);color:hsl(var(--h) calc(80% * var(--cb-sat)) 88%)}
.cb-thumb{display:inline-grid;place-items:center;flex:none;font-weight:700;
  background:hsl(var(--h) calc(52% * var(--cb-sat)) 85%);color:hsl(var(--h) calc(42% * var(--cb-sat)) 24%)}
.cb[data-theme="dark"] .cb-thumb{background:hsl(var(--h) calc(30% * var(--cb-sat)) 28%);color:hsl(var(--h) calc(75% * var(--cb-sat)) 88%)}
.cb-delta{display:inline-flex;align-items:center;gap:2px;height:20px;padding:0 7px 0 5px;border-radius:999px;background:var(--cb-up-soft);color:var(--cb-up);font-size:11px;font-weight:700}
.cb-delta.is-down{background:var(--cb-down-soft);color:var(--cb-down)}
.cb-delta.is-down svg{transform:rotate(180deg)}

.cb-tile{
  --cb-text:#14202a;--cb-muted:rgba(20,32,42,.76);--cb-faint:rgba(20,32,42,.7);
  --cb-well:rgba(20,32,42,.08);--cb-line:rgba(20,32,42,.12);--cb-line-2:rgba(20,32,42,.2);
  --cb-surface:rgba(255,255,255,.7);--cb-up:#1b5e4a;--cb-up-soft:rgba(255,255,255,.55);--cb-down:#8f3220;--cb-down-soft:rgba(255,255,255,.55);
  --cb-primary:#14202a;--cb-primary-ink:#14202a;--cb-c1:#14202a;--cb-c2:rgba(20,32,42,.32);--cb-c3:#14202a;--cb-rim:rgba(255,255,255,.4);
  color:var(--cb-text);border-radius:22px;
}
.cb-sky{background:var(--cb-sky)}.cb-mint{background:var(--cb-mint)}.cb-lemon{background:var(--cb-lemon)}.cb-coral{background:var(--cb-coral)}
.cb-ocean,.cb[data-palette="mono"]:not([data-theme="dark"]) .cb-sky{
  --cb-text:#f3f7f8;--cb-muted:rgba(243,247,248,.78);--cb-faint:rgba(243,247,248,.7);
  --cb-well:rgba(255,255,255,.12);--cb-line:rgba(255,255,255,.14);--cb-line-2:rgba(255,255,255,.24);
  --cb-surface:var(--cb-ocean);--cb-up:#8fe3c4;--cb-up-soft:rgba(143,227,196,.16);--cb-down:#ffb3a1;--cb-down-soft:rgba(255,179,161,.16);
  --cb-primary:#f3f7f8;--cb-primary-ink:#f3f7f8;--cb-c1:var(--cb-oc-1);--cb-c2:var(--cb-oc-2);--cb-c4:var(--cb-oc-3);--cb-rim:rgba(255,255,255,.1);
  color:var(--cb-text);
}
.cb-ocean{background:var(--cb-ocean);border-radius:22px}
.cb-hatch{background:repeating-linear-gradient(-45deg,var(--cb-hatch) 0 2px,transparent 2px 7px),var(--cb-hatch-bg)}
.cb-hatch-fc{border:1.5px dashed color-mix(in srgb,var(--cb-primary) 50%,transparent);background:repeating-linear-gradient(-45deg,color-mix(in srgb,var(--cb-hatch) 55%,transparent) 0 2px,transparent 2px 7px)}
.cb-lens{background:linear-gradient(180deg,var(--cb-primary-2),var(--cb-primary) 40%,var(--cb-primary-ink));box-shadow:inset 0 1px 0 rgba(255,255,255,.35)}
.cb-lens.is-fc{background:repeating-linear-gradient(-45deg,rgba(255,255,255,.28) 0 2px,transparent 2px 7px),linear-gradient(180deg,var(--cb-primary-2),var(--cb-primary))}
.cb-tip{background:var(--cb-pill);color:var(--cb-on-pill);box-shadow:var(--cb-shadow-pop)}
.cb-tip .is-up{color:#5ee6b4}.cb-tip .is-down{color:#ff9ea2}
.cb[data-theme="dark"] .cb-tip .is-up{color:#08775a}.cb[data-theme="dark"] .cb-tip .is-down{color:#c22d34}
.cb[data-palette="sereia"] .cb-mesh{display:none}
.cb[data-palette="sereia"]:not([data-theme="dark"]) .cb-tile{background:#fff;box-shadow:inset 0 0 0 1px var(--cb-line)}
@media(max-width:639.98px){
.cb-lista,.cb-lista tbody{display:block}.cb-lista thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.cb-lista tr{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 12px;align-items:center;padding:12px 16px}
.cb-lista td{padding:0!important;height:auto!important;white-space:normal!important}
}
.cb-mesh i{position:absolute;border-radius:50%;filter:blur(60px);opacity:.95}
.cb-mesh i:nth-child(1){width:62vmax;height:62vmax;left:-18vmax;top:-24vmax;background:radial-gradient(closest-side,var(--cb-mesh-a),transparent);animation:cb-drift-a 26s ease-in-out infinite alternate}
.cb-mesh i:nth-child(2){width:70vmax;height:70vmax;right:-24vmax;bottom:-30vmax;background:radial-gradient(closest-side,var(--cb-mesh-b),transparent);animation:cb-drift-b 32s ease-in-out infinite alternate}
.cb-mesh i:nth-child(3){width:46vmax;height:46vmax;right:8vmax;top:-16vmax;background:radial-gradient(closest-side,var(--cb-mesh-c),transparent);animation:cb-drift-c 22s ease-in-out infinite alternate}
@keyframes cb-drift-a{to{transform:translate3d(8vmax,6vmax,0) scale(1.08)}}
@keyframes cb-drift-b{to{transform:translate3d(-7vmax,-5vmax,0) scale(1.1)}}
@keyframes cb-drift-c{to{transform:translate3d(-6vmax,7vmax,0) scale(.92)}}
.cb-ping::after{content:'';position:absolute;inset:-4px;border-radius:50%;border:1.5px solid currentColor;opacity:0;animation:cb-ping 2.2s cubic-bezier(.2,.6,.3,1) infinite}
@keyframes cb-ping{0%{transform:scale(.4);opacity:.9}80%,100%{transform:scale(1.5);opacity:0}}
.cb-dock-btn{position:relative;display:grid;place-items:center;width:44px;height:44px;border-radius:50%;opacity:.74;transition:opacity .2s,background-color .2s}
.cb-dock-btn:hover,.cb-dock-btn:focus-visible,.cb-dock-btn[aria-current="page"],.cb-dock-btn[aria-expanded="true"]{opacity:1;background:rgba(255,255,255,.13)}
.cb-dock-btn:focus-visible{outline-color:var(--cb-on-dock)}
.cb-dock-btn[aria-current="page"]::after{content:'';position:absolute;right:3px;top:50%;width:5px;height:5px;margin-top:-2.5px;border-radius:50%;background:var(--cb-mint)}
.cb[data-palette="mono"]:not([data-theme="dark"]) .cb-dock-btn[aria-current="page"]::after{background:#fff}
.cb-tipr{position:absolute;left:calc(100% + 14px);top:50%;translate:0 -50%;padding:6px 10px;border-radius:10px;background:var(--cb-float);color:var(--cb-text);box-shadow:var(--cb-shadow-pop);font-size:12.5px;font-weight:600;white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .18s}
.cb-dock-btn:hover .cb-tipr,.cb-dock-btn:focus-visible .cb-tipr{opacity:1}
@media (max-width:1023.98px){
  .cb-dock-btn[aria-current="page"]::after{right:auto;left:50%;top:auto;bottom:3px;margin:0 0 0 -2.5px}
  .cb-tipr{display:none}
}
.cb-scroll{scrollbar-width:thin;scrollbar-color:var(--cb-line-2) transparent}
.cb-noscroll{scrollbar-width:none}.cb-noscroll::-webkit-scrollbar{display:none}
.cb-fade-x{-webkit-mask-image:linear-gradient(90deg,transparent,#000 14px,#000 calc(100% - 14px),transparent);mask-image:linear-gradient(90deg,transparent,#000 14px,#000 calc(100% - 14px),transparent)}
.cb-row{transition:background-color .15s}
.cb-row:hover{background:var(--cb-surface-2)}
.cb-dock-btn[data-on="true"]{opacity:1;background:rgba(255,255,255,.13)}
.cb-dock-btn[data-on="true"]::after{content:'';position:absolute;left:50%;bottom:3px;width:5px;height:5px;margin-left:-2.5px;border-radius:50%;background:var(--cb-mint)}
.cb[data-palette="mono"]:not([data-theme="dark"]) .cb-dock-btn[data-on="true"]::after{background:#fff}
@media (prefers-reduced-motion:reduce){.cb-mesh i,.cb-ping::after{animation:none}}
}
.cb-foto{display:inline-grid;place-items:center;flex:none;overflow:hidden;background:var(--cb-well);color:var(--cb-faint)}.cb-foto svg{width:62%;height:62%}.cb-foto img{width:100%;height:100%;object-fit:cover}
.cb-marca svg{width:100%;height:100%}
::view-transition-old(root),::view-transition-new(root){animation:none;mix-blend-mode:normal}
`;

export function Logo({ size = 40 }: { size?: number }) {
  return (
    <span
      className="cb-marca flex-none text-[var(--cb-primary)]"
      style={{ width: size * 0.9, height: size }}
      aria-hidden="true"
    >
      <svg>
        <use href="#logo" />
      </svg>
    </span>
  );
}

export function Foto({ p, size = 40 }: { p?: Produto; size?: number }) {
  return (
    <span
      className="cb-foto rounded-xl"
      style={{ width: size, height: size }}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: p ? loja.pic(p) : '' }}
    />
  );
}

export function Avatar({ m, size = 36, ring = false }: { m: Member; size?: number; ring?: boolean }) {
  return (
    <span
      className="cb-av"
      style={
        {
          ['--h' as string]: String(m.hue),
          width: size,
          height: size,
          fontSize: size <= 28 ? 11 : 12,
          boxShadow: ring ? '0 0 0 2px var(--cb-bg)' : undefined,
        } as CSSProperties
      }
      aria-hidden="true"
    >
      {m.initials}
    </span>
  );
}

function Count({
  value,
  format,
  duration = 1.2,
  delay = 0,
  className,
}: {
  value: number;
  format: (n: number) => string;
  duration?: number;
  delay?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const mv = useMotionValue(0);
  const text = useTransform(mv, (v) => format(v));
  useEffect(() => {
    if (reduce) {
      mv.set(value);
      return;
    }
    const c = animate(mv, value, { duration, delay, ease: [0.33, 1, 0.68, 1] });
    return () => c.stop();
  }, [value, duration, delay, reduce, mv]);
  return <motion.span className={className}>{text}</motion.span>;
}

function Delta({ v, points = false }: { v: number; points?: boolean }) {
  const down = v < 0;
  const txt = points
    ? `${Math.abs(v * 100).toFixed(1)} pt`
    : `${Math.abs(v * 100).toLocaleString('pt-BR', { maximumFractionDigits: Math.abs(v) < 1 ? 1 : 0 })}%`;
  return (
    <span className={`cb-delta ${down ? 'is-down' : ''}`}>
      <ArrowUp size={12} strokeWidth={2.4} aria-hidden="true" />
      <span className="sr-only">{down ? 'queda de ' : 'alta de '}</span>
      {txt}
    </span>
  );
}

function InfoDot({ text }: { text: string }) {
  return (
    <span
      className="cb-faint inline-grid place-items-center rounded-full"
      tabIndex={0}
      role="note"
      aria-label={text}
      title={text}
    >
      <Info size={14} aria-hidden="true" />
    </span>
  );
}

export function Segmented<T extends string>({
  items,
  value,
  onChange,
  label,
  small = false,
  tabs = false,
  counts,
}: {
  items: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  small?: boolean;
  tabs?: boolean;
  counts?: Partial<Record<T, number>>;
}) {
  const i = Math.max(
    0,
    items.findIndex((x) => x.id === value),
  );
  const onKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const n = (i + (e.key === 'ArrowRight' ? 1 : items.length - 1)) % items.length;
    const next = items[n];
    if (!next) return;
    onChange(next.id);
    const btn = e.currentTarget.querySelectorAll('button')[n];
    btn?.focus();
  };
  return (
    <div
      role={tabs ? 'tablist' : 'group'}
      aria-label={label}
      onKeyDown={onKey}
      className="cb-well relative inline-grid auto-cols-fr grid-flow-col rounded-full p-[3px]"
    >
      <span
        className="pointer-events-none absolute inset-y-[3px] left-[3px]"
        style={{ width: `calc((100% - 6px) / ${items.length})` }}
        aria-hidden="true"
      >
        <motion.span
          className="block h-full rounded-full bg-[var(--cb-glass-3)] shadow-[0_2px_8px_rgba(20,40,56,.1)] [.cb[data-theme=dark]_&]:bg-white/15"
          initial={false}
          animate={{ x: `${i * 100}%` }}
          transition={{ duration: 0.5, ease: EXPO }}
        />
      </span>
      {items.map((it) => {
        const on = it.id === value;
        const n = counts?.[it.id];
        return (
          <button
            key={it.id}
            type="button"
            role={tabs ? 'tab' : undefined}
            aria-selected={tabs ? on : undefined}
            aria-pressed={tabs ? undefined : on}
            tabIndex={tabs && !on ? -1 : 0}
            onClick={() => onChange(it.id)}
            className={`relative z-[1] inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full font-semibold transition-colors ${small ? 'h-7 px-[11px] text-xs' : 'h-8 px-3.5 text-[12.5px]'} ${on ? '' : 'cb-muted hover:text-[var(--cb-text)]'}`}
          >
            {it.label}
            {n !== undefined && (
              <span
                className={`min-w-5 rounded-full px-1.5 text-center text-[11px] font-semibold leading-[18px] transition-colors ${on ? 'bg-[var(--cb-primary-soft)] text-[var(--cb-primary-ink)]' : 'cb-well cb-faint'}`}
              >
                {n}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

interface PillItem<T extends string> {
  id: T;
  label: string;
  count?: number;

  trail?: ReactNode;

  attrs?: ButtonHTMLAttributes<HTMLButtonElement>;

  current?: boolean;

  sr?: string;
}

export function Filtro<T extends string>({
  id,
  items,
  value,
  onChange,
  label,
  small = false,
  counts,
}: {
  id: string;
  items: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  small?: boolean;
  counts?: Partial<Record<T, number>>;
}) {
  return (
    <>
      <label className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 text-[13px] font-semibold sm:hidden">
        {label}
        <select
          id={id}
          className="cb-input !text-base"
          value={value}
          onChange={(e) => onChange(e.target.value as T)}
        >
          {items.map((x) => (
            <option key={x.id} value={x.id}>
              {x.label}
              {counts ? ` (${num(counts[x.id] ?? 0)})` : ''}
            </option>
          ))}
        </select>
      </label>
      <div className="cb-noscroll -m-[3px] max-w-full overflow-x-auto p-[3px] max-sm:hidden">
        <div className="min-w-max">
          <Segmented
            tabs={!small}
            small={small}
            label={label}
            items={items}
            value={value}
            onChange={onChange}
            counts={counts}
          />
        </div>
      </div>
    </>
  );
}

function PillTabs<T extends string>({
  items,
  value,
  onSelect,
  label,
  variant,
}: {
  items: PillItem<T>[];
  value: T | null;
  onSelect: (v: T) => void;
  label: string;
  variant: 'ink' | 'glass';
}) {
  const track = useRef<HTMLDivElement>(null);
  const l = useMotionValue(0);
  const r = useMotionValue(0);
  const t = useMotionValue(0);
  const b = useMotionValue(0);
  const op = useMotionValue(0);
  const clip = useTransform([l, r, t, b], ([a, c, d, e]) => `inset(${d}px ${c}px ${e}px ${a}px round 999px)`);
  const prev = useRef<[number, number] | null>(null);
  const reduce = useReducedMotion();
  const place = useCallback(
    (animated: boolean) => {
      const box = track.current;
      if (!box) return;
      const el = value ? box.querySelector<HTMLElement>(`[data-tab="${value}"]`) : null;
      if (!el || !el.offsetWidth) {
        animate(op, 0, { duration: 0.2 });
        prev.current = null;
        return;
      }
      const W = box.scrollWidth,
        H = box.offsetHeight;
      const L0 = el.offsetLeft,
        R0 = W - (el.offsetLeft + el.offsetWidth);
      t.set(el.offsetTop);
      b.set(H - (el.offsetTop + el.offsetHeight));
      const p = prev.current;
      prev.current = [L0, R0];
      if (!animated || reduce || !p) {
        l.set(L0);
        r.set(R0);
        animate(op, 1, { duration: p || !animated ? 0 : 0.25 });
        return;
      }
      animate(op, 1, { duration: 0.2 });
      const right = L0 > p[0];
      animate(l, L0, { duration: right ? 0.55 : 0.36, ease: right ? IN_OUT : [0.22, 1, 0.36, 1] });
      animate(r, R0, { duration: right ? 0.36 : 0.55, ease: right ? [0.22, 1, 0.36, 1] : IN_OUT });
    },
    [value, reduce, l, r, t, b, op],
  );
  useLayoutEffect(() => {
    place(true);
  }, [place]);
  useEffect(() => {
    const box = track.current;
    if (!box) return;
    const ro = new ResizeObserver(() => place(false));
    ro.observe(box);
    return () => ro.disconnect();
  }, [place]);
  const ink = variant === 'ink';
  const labelRow = (copy: boolean) =>
    items.map((it) => {
      const on = it.id === value;
      const inner = (
        <>
          {it.label}
          {it.count ? (
            <span
              className={`min-w-5 rounded-full px-1.5 text-center text-[11px] font-bold leading-4 ${copy ? (ink ? 'bg-white/20 [.cb[data-theme=dark]_&]:bg-black/15' : 'cb-well') : 'cb-well'}`}
            >
              {it.count}
            </span>
          ) : null}
          {it.trail}
          {!copy && it.sr ? <span className="sr-only">{it.sr}</span> : null}
        </>
      );
      const cls = `inline-flex items-center gap-1.5 whitespace-nowrap rounded-full font-semibold ${ink ? 'px-4 py-2.5 text-[13.5px]' : 'px-[15px] py-2 text-[13.5px]'}`;
      return copy ? (
        <span key={it.id} className={cls}>
          {inner}
        </span>
      ) : (
        <button
          key={it.id}
          type="button"
          data-tab={it.id}
          aria-current={(it.current ?? on) ? 'page' : undefined}
          {...it.attrs}
          onClick={() => onSelect(it.id)}
          className={`${cls} relative z-[1] transition-colors ${ink ? (on ? '' : 'hover:bg-[var(--cb-well)]') : on ? '' : 'cb-muted hover:text-[var(--cb-text)]'}`}
        >
          {inner}
        </button>
      );
    });
  return (
    <nav
      aria-label={label}
      className={`cb-noscroll min-w-0 max-w-full overflow-x-auto rounded-full ${ink ? 'bg-[var(--cb-glass)] shadow-[inset_0_0_0_1px_var(--cb-rim)]' : 'bg-[var(--cb-glass)] shadow-[inset_0_0_0_1px_var(--cb-rim),var(--cb-shadow)] backdrop-blur-md'}`}
    >
      <div ref={track} className="relative flex w-max gap-0.5 p-1">
        {labelRow(false)}
        <motion.span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-[2] flex gap-0.5 p-1 ${ink ? 'bg-[var(--cb-pill)] text-[var(--cb-on-pill)]' : 'bg-[var(--cb-glass-3)] [.cb[data-theme=dark]_&]:bg-white/15'}`}
          style={{ clipPath: clip, opacity: op }}
        >
          {labelRow(true)}
        </motion.span>
      </div>
    </nav>
  );
}

function RiseTitle({ text }: { text: string }) {
  const words = text.split(' ');
  let n = 0;
  return (
    <h1
      aria-label={text}
      className="whitespace-nowrap text-[28px] font-semibold leading-[1.04] tracking-[-0.025em] lg:text-[clamp(28px,2.4vw,38px)]"
    >
      {words.map((w, wi) => (
        <span key={`${text}-${wi}`} aria-hidden="true">
          <span className="inline-block overflow-hidden pb-[.08em] align-top -mb-[.08em]">
            {[...w].map((c, ci) => {
              const d = n++ * 0.02;
              return (
                <motion.span
                  key={ci}
                  className="inline-block"
                  initial={{ y: '110%' }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.8, ease: EXPO, delay: d }}
                >
                  {c}
                </motion.span>
              );
            })}
          </span>
          {wi < words.length - 1 ? ' ' : null}
        </span>
      ))}
    </h1>
  );
}

function Odometer({ value }: { value: number }) {
  const s = num(value);
  return (
    <span className="inline-flex h-[1.3em] overflow-hidden leading-[1.3]" aria-hidden="true">
      {[...s].map((ch, i) =>
        /\d/.test(ch) ? (
          <span key={s.length - i} className="inline-block h-[1.3em] w-[.6em] overflow-hidden text-center">
            <motion.span
              className="flex flex-col"
              initial={false}
              animate={{ y: `${-Number(ch) * 1.3}em` }}
              transition={{ duration: 0.9, ease: EXPO }}
            >
              {'0123456789'.split('').map((d) => (
                <span key={d} className="h-[1.3em]">
                  {d}
                </span>
              ))}
            </motion.span>
          </span>
        ) : (
          <span key={`s${s.length - i}`}>{ch}</span>
        ),
      )}
    </span>
  );
}

export function Land({
  i = 0,
  className = '',
  children,
  as = 'section',
  label,
}: {
  i?: number;
  className?: string;
  children: ReactNode;
  as?: 'section' | 'div';
  label?: string;
}) {
  const Comp = as === 'section' ? motion.section : motion.div;
  return (
    <Comp
      aria-label={label}
      className={className}
      initial={{ opacity: 0, y: 26, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.9, ease: EXPO, delay: 0.05 + i * 0.07 }}
    >
      {children}
    </Comp>
  );
}

function useSize<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      if (e) setSize({ w: e.contentRect.width, h: e.contentRect.height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, size] as const;
}

function KpiTile({
  i,
  tone,
  label,
  tip,
  value,
  format,
  delta,
  nota,
  more,
  onMore,
  children,
}: {
  i: number;
  tone: 'sky' | 'mint' | 'lemon' | 'coral';
  label: string;
  tip: string;
  value: number;
  format: (n: number) => string;
  delta: number | null;
  nota: string;
  more: string;
  onMore: () => void;
  children: ReactNode;
}) {
  return (
    <motion.article
      className={`cb-tile cb-${tone} grid min-w-0 grid-rows-[auto_1fr_auto] gap-3 px-5 pb-4 pt-[18px] max-sm:gap-2 max-sm:p-3.5`}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.27 + i * 0.08 }}
      whileHover={{ y: -3, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } }}
    >
      <h2 className="cb-muted flex items-center gap-1.5 text-[12.5px] font-semibold">
        {label} <InfoDot text={tip} />
      </h2>
      <div className="flex items-end justify-between gap-3">
        <div className="grid min-w-0 gap-2">
          <p className="whitespace-nowrap text-[26px] font-semibold leading-[1.1] tracking-[-0.025em] max-sm:text-[22px]">
            <Count value={value} format={format} duration={1.3} delay={0.45} />
          </p>
          <p className="cb-faint flex flex-wrap items-center gap-1.5 text-[12.5px]">
            {delta !== null && <Delta v={delta} />}
            <span className={delta !== null ? 'max-sm:hidden' : ''}>{nota}</span>
          </p>
        </div>
        <div className="flex h-11 w-[84px] flex-none items-end justify-end max-sm:hidden" aria-hidden="true">
          {children}
        </div>
      </div>
      <button
        type="button"
        onClick={onMore}
        className="cb-muted inline-flex w-full items-center gap-1.5 border-t border-dashed border-[var(--cb-line-2)] pt-2.5 text-left text-[12.5px] font-semibold underline decoration-[var(--cb-line-2)] underline-offset-[3px] hover:decoration-current max-sm:text-xs"
      >
        {more}
      </button>
    </motion.article>
  );
}

function MiniBars({ values, delay }: { values: number[]; delay: number }) {
  const max = Math.max(...values, 1);
  return (
    <span className="flex h-[42px] items-stretch gap-[5px]">
      {values.map((v, i) => (
        <span key={i} className="cb-well relative w-[13px] overflow-hidden rounded-[5px]">
          <motion.span
            className="absolute inset-0 rounded-[5px]"
            style={{ background: i === values.length - 1 ? 'var(--cb-primary)' : 'var(--cb-c2)' }}
            initial={{ y: '100%' }}
            animate={{ y: `${fillY(v * 0.92, max)}%` }}
            transition={{ duration: 1, ease: EXPO, delay: delay + i * 0.08 }}
          />
        </span>
      ))}
    </span>
  );
}

function Spark({ pts, delay }: { pts: number[]; delay: number }) {
  const id = useId().replace(/:/g, '');
  const lo = Math.min(...pts) * 0.9,
    hi = Math.max(...pts);
  const xy = pts.map((v, i) => [4 + i * (76 / 7), 34 - ((v - lo) / (hi - lo || 1)) * 28] as const);
  const line = xy.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  const end = xy[xy.length - 1] ?? [80, 20];
  return (
    <svg viewBox="0 0 84 40" className="h-10 w-[84px] overflow-visible">
      <defs>
        <linearGradient id={`${id}g`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--cb-c1)', stopOpacity: 0.28 }} />
          <stop offset="1" style={{ stopColor: 'var(--cb-c1)', stopOpacity: 0 }} />
        </linearGradient>
      </defs>
      <motion.path
        d={`${line} L80 40 L4 40 Z`}
        fill={`url(#${id}g)`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: delay + 0.6 }}
      />
      <motion.path
        d={line}
        fill="none"
        stroke="var(--cb-c1)"
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.3, ease: IN_OUT, delay }}
      />
      <motion.circle
        cx={end[0]}
        cy={end[1]}
        r={3.2}
        fill="var(--cb-surface)"
        stroke="var(--cb-c1)"
        strokeWidth={2.2}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.5, ease: BACK, delay: delay + 1.15 }}
      />
    </svg>
  );
}

function Equaliser({ values, delay }: { values: number[]; delay: number }) {
  return (
    <span className="flex h-[42px] items-stretch gap-[3px]">
      {values.map((v, i) => (
        <span key={i} className="cb-well relative w-[5px] overflow-hidden rounded-[3px]">
          <motion.span
            className="absolute inset-0 rounded-[3px]"
            style={{ background: i === values.length - 1 ? 'var(--cb-primary)' : 'var(--cb-c2)' }}
            initial={{ y: '100%' }}
            animate={{ y: `${fillY(v, 1)}%` }}
            transition={{ duration: 0.9, ease: EXPO, delay: delay + i * 0.04 }}
          />
        </span>
      ))}
    </span>
  );
}

const TICKS = 31;
const GAUGE_ARC = 'M30 125 A90 90 0 0 1 210 125';
const TICK_LINES = Array.from({ length: TICKS }, (_, i) => {
  const a = Math.PI - (i / (TICKS - 1)) * Math.PI;
  const r1 = 104,
    r2 = i % 5 === 0 ? 113 : 109;
  return {
    x1: 120 + r1 * Math.cos(a),
    y1: 125 - r1 * Math.sin(a),
    x2: 120 + r2 * Math.cos(a),
    y2: 125 - r2 * Math.sin(a),
  };
});

function Gauge({ score, legenda }: { score: number; legenda: string }) {
  const id = useId().replace(/:/g, '');
  const reduce = useReducedMotion();
  const v = useMotionValue(0);
  const first = useRef(true);
  useEffect(() => {
    if (reduce) {
      v.set(Math.min(100, score));
      return;
    }
    const c = animate(v, Math.min(100, score), {
      duration: 1.7,
      delay: first.current ? 0.45 : 0,
      ease: IN_OUT,
    });
    first.current = false;
    return () => c.stop();
  }, [score, reduce, v]);
  const dash = useTransform(v, (x) => `${(x / 100) * Math.PI * 90} 600`);
  const kx = useTransform(v, (x) => 120 + 90 * Math.cos(Math.PI - (x / 100) * Math.PI));
  const ky = useTransform(v, (x) => 125 - 90 * Math.sin(Math.PI - (x / 100) * Math.PI));
  const txt = useTransform(v, (x) => `${Math.round(x >= 99.9 ? Math.max(score, x) : x)}%`);
  const [lit, setLit] = useState(-1);
  useMotionValueEvent(v, 'change', (x) => {
    const n = x > 0.5 ? Math.round((x / 100) * (TICKS - 1)) : -1;
    setLit((p) => (p === n ? p : n));
  });
  return (
    <div className="relative mx-auto mt-0.5 w-full max-w-[290px]">
      <svg
        viewBox="0 0 240 136"
        className="block h-auto w-full overflow-visible"
        role="img"
        aria-label={`${Math.round(score)}% da meta do mês`}
      >
        <defs>
          <linearGradient id={`${id}g`} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" style={{ stopColor: 'var(--cb-c2)' }} />
            <stop offset=".55" style={{ stopColor: 'var(--cb-c1)' }} />
            <stop offset="1" style={{ stopColor: 'var(--cb-c4)' }} />
          </linearGradient>
        </defs>
        <g>
          {TICK_LINES.map((t, i) => (
            <line
              key={i}
              x1={t.x1}
              y1={t.y1}
              x2={t.x2}
              y2={t.y2}
              stroke="var(--cb-primary)"
              strokeWidth={2}
              strokeLinecap="round"
              style={{ opacity: i <= lit ? 0.85 : 0.14, transition: 'opacity .25s' }}
            />
          ))}
        </g>
        <path d={GAUGE_ARC} fill="none" stroke="var(--cb-well)" strokeWidth={16} strokeLinecap="round" />
        <motion.path
          d={GAUGE_ARC}
          fill="none"
          stroke={`url(#${id}g)`}
          strokeWidth={16}
          strokeLinecap="round"
          strokeDasharray={dash}
        />
        <motion.circle
          r={10}
          cx={kx}
          cy={ky}
          fill="var(--cb-surface)"
          stroke="var(--cb-primary)"
          strokeWidth={3}
        />
        <motion.circle r={4} cx={kx} cy={ky} fill="var(--cb-primary)" />
      </svg>
      <div className="absolute inset-x-0 bottom-0 grid justify-items-center gap-0.5">
        <p className="flex items-center gap-1.5">
          <motion.b className="text-[34px] font-semibold leading-none tracking-[-0.035em]">{txt}</motion.b>
        </p>
        <small className="cb-faint text-xs">{legenda}</small>
      </div>
    </div>
  );
}
function RevenueChart({ a }: { a: Analise }) {
  const MONTH = a.mes,
    YEAR = a.ano;
  const [year, setYear] = useState<'cur' | 'prev'>('cur');
  const [pinned, setPinned] = useState(MONTH);
  const [shown, setShown] = useState(MONTH);
  const [capKey, setCapKey] = useState(0);
  const [entered, setEntered] = useState(false);
  const [plotRef, plot] = useSize<HTMLDivElement>();
  const colsRef = useRef<HTMLDivElement>(null);
  const btns = useRef<(HTMLButtonElement | null)[]>([]);
  const reduce = useReducedMotion();
  useEffect(() => {
    const t = window.setTimeout(() => setEntered(true), reduce ? 0 : 1500);
    return () => window.clearTimeout(t);
  }, [reduce]);
  const prev = a.prev,
    cur = a.cur,
    data = year === 'cur' ? cur : prev;
  const qtd = year === 'cur' ? a.qCur : a.qPrev;
  const max = topoEixo(Math.max(...cur, ...prev));
  const isFc = (i: number) => year === 'cur' && i > MONTH;
  const done = data.filter((_, i) => !isFc(i));
  const avg = done.reduce((x, y) => x + y, 0) / done.length;
  const total = done.reduce((x, y) => x + y, 0);
  const yr = year === 'cur' ? YEAR : YEAR - 1;
  const v = data[shown] ?? 0;
  const yoy =
    year === 'cur' && prev[shown] && shown !== MONTH ? ((cur[shown] ?? 0) - prev[shown]) / prev[shown] : null;
  const H = plot.h || 238;
  const barTop = (H * fillY(v, max)) / 100;
  const tipY = Math.max(-10, barTop - 96 - 14);
  const nearest = (x: number) => {
    const box = colsRef.current?.getBoundingClientRect();
    if (!box || !box.width) return shown;
    return Math.max(0, Math.min(11, Math.floor(((x - box.left) / box.width) * 12)));
  };
  const onKey = (i: number) => (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    const n =
      e.key === 'ArrowRight'
        ? i + 1
        : e.key === 'ArrowLeft'
          ? i - 1
          : e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? 11
              : -1;
    if (n < 0 || n > 11) return;
    e.preventDefault();
    setPinned(n);
    setShown(n);
    btns.current[n]?.focus();
  };
  const glide = entered ? { duration: 0.55, ease: EXPO } : { duration: 0.7, ease: EXPO, delay: 1.5 };
  return (
    <>
      <header className="mb-3.5 flex min-h-8 flex-wrap items-center gap-x-2.5 gap-y-1">
        <h2 className="flex items-center gap-1.5 text-[15px] font-semibold">
          Faturamento{' '}
          <InfoDot text="Por mês, com frete. Meses futuros são previsão: mesmo mês do ano passado vezes o crescimento deste ano." />
        </h2>
        <span className="cb-faint text-[12.5px] max-sm:order-3 max-sm:w-full">
          {money(total)} {year === 'cur' ? 'neste ano' : `em ${YEAR - 1}`}
        </span>
        <div className="ml-auto">
          <Segmented
            small
            label="Ano"
            items={[
              { id: 'prev', label: String(YEAR - 1) },
              { id: 'cur', label: String(YEAR) },
            ]}
            value={year}
            onChange={(y) => setYear(y as 'cur' | 'prev')}
          />
        </div>
      </header>
      <div className="relative pb-7">
        <div ref={plotRef} className="relative h-[238px] max-sm:h-[210px]">
          <div className="absolute inset-0 flex flex-col justify-between" aria-hidden="true">
            {Array.from({ length: 5 }, (_, i) => (
              <div key={i} className="relative h-0 pl-11 max-sm:pl-[38px]">
                <motion.i
                  className="block origin-left border-t border-dashed border-[var(--cb-line-2)]"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 1.1, ease: EXPO, delay: 0.55 + i * 0.06 }}
                />
                <span className="cb-faint absolute left-0 -top-2 w-9 whitespace-nowrap text-right text-[11px] max-sm:w-8">
                  <Count value={max * (1 - i / 4)} format={(n) => moneyK(n)} duration={0.9} />
                </span>
              </div>
            ))}
          </div>

          <motion.div
            className="pointer-events-none absolute left-11 right-0 top-0 z-[2] h-0 border-t-[1.5px] border-dashed border-[var(--cb-c4)] max-sm:left-[38px]"
            initial={{ opacity: 0, y: H }}
            animate={{ opacity: 1, y: H * (1 - avg / max) }}
            transition={{ duration: 1, ease: EXPO, delay: entered ? 0.15 : 1.3 }}
            aria-hidden="true"
          >
            <span className="absolute -top-[21px] right-0 rounded-md bg-[var(--cb-sea-soft)] px-[7px] py-px text-[11px] font-semibold text-[var(--cb-sea)]">
              média {moneyK(avg)}
            </span>
          </motion.div>
          <div
            ref={colsRef}
            role="group"
            aria-label={`Faturamento por mês, ${yr}. Use as setas para ler cada mês.`}
            className="absolute inset-y-0 left-11 right-0 grid grid-cols-12 max-sm:left-[38px]"
            onPointerMove={(e) => {
              if (e.pointerType === 'mouse') {
                const i = nearest(e.clientX);
                if (i !== shown) setShown(i);
              }
            }}
            onPointerLeave={(e) => {
              if (e.pointerType === 'mouse') setShown(pinned);
            }}
            onClick={(e) => {
              const i = nearest(e.clientX);
              setPinned(i);
              setShown(i);
              setCapKey((k) => k + 1);
            }}
          >
            <motion.div
              className="pointer-events-none absolute inset-y-0 left-0 z-[1] flex justify-center"
              style={{ width: 'calc(100% / 12)' }}
              initial={{ x: '0%', opacity: 0 }}
              animate={{ x: `${shown * 100}%`, opacity: 1 }}
              transition={{ x: glide, opacity: { duration: 0.3, delay: entered ? 0 : 1.4 } }}
              aria-hidden="true"
            >
              <span className="relative h-full w-[min(30px,66%)] overflow-hidden rounded-full">
                <motion.span
                  className={`cb-lens absolute inset-0 rounded-full ${isFc(shown) ? 'is-fc' : ''}`}
                  initial={{ y: '100%' }}
                  animate={{ y: `${fillY(v, max)}%` }}
                  transition={
                    entered ? { duration: 0.6, ease: EXPO } : { duration: 0.8, ease: EXPO, delay: 1.5 }
                  }
                >
                  <motion.span
                    key={capKey}
                    className="absolute left-1/2 top-[7px] -ml-[5px] h-2.5 w-2.5 rounded-full bg-white shadow-[0_0_0_4px_rgba(255,255,255,.3)]"
                    initial={{ scale: capKey ? 1.8 : 1 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.6, ease: BACK }}
                  />
                </motion.span>
              </span>
            </motion.div>
            {MONTHS.map((m, i) => (
              <button
                key={m}
                ref={(el) => {
                  btns.current[i] = el;
                }}
                type="button"
                tabIndex={i === pinned ? 0 : -1}
                aria-label={`${m} ${yr}: ${money(data[i] ?? 0)}${isFc(i) ? ', previsão' : ''}`}
                onFocus={() => setShown(i)}
                onBlur={() => setShown(pinned)}
                onKeyDown={onKey(i)}
                className="group relative flex h-full justify-center rounded-[10px] focus-visible:outline-offset-[-2px]"
              >
                <span className="relative h-full w-[min(30px,66%)] overflow-hidden rounded-full">
                  <motion.span
                    className={`absolute inset-0 rounded-full ${isFc(i) ? 'cb-hatch-fc' : 'cb-hatch'}`}
                    initial={{ y: '100%' }}
                    animate={{ y: `${fillY(data[i] ?? 0, max)}%` }}
                    transition={{
                      duration: entered ? 0.77 : 1.1,
                      ease: EXPO,
                      delay: (entered ? 0.05 : 0.55) + i * (entered ? 0.03 : 0.045),
                    }}
                  />
                </span>
                <motion.span
                  className={`absolute -bottom-[25px] text-[11px] transition-colors ${i === shown ? 'font-semibold' : 'cb-faint'}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.5 + i * 0.03 }}
                >
                  {m}
                </motion.span>
              </button>
            ))}

            <motion.div
              className="pointer-events-none absolute left-0 top-0 z-[3]"
              style={{ width: 'calc(100% / 12)' }}
              initial={{ x: '0%', y: tipY, opacity: 0, scale: 0.9 }}
              animate={{ x: `${shown * 100}%`, y: tipY, opacity: 1, scale: 1 }}
              transition={{
                x: glide,
                y: glide,
                opacity: { duration: 0.4, delay: entered ? 0 : 1.95 },
                scale: { duration: 0.5, ease: BACK, delay: entered ? 0 : 1.95 },
              }}
              aria-hidden="true"
            >
              <motion.div
                className="cb-tip absolute left-1/2 top-0 min-w-[164px] rounded-xl px-3 py-2.5 text-xs"
                initial={false}
                animate={{ x: `-${10 + (shown / 11) * 80}%` }}
                transition={glide}
              >
                <p className="mb-[7px] flex items-center justify-between gap-2 font-semibold">
                  <span>
                    {MONTHS[shown]} {yr}
                  </span>
                  {isFc(shown) && (
                    <em className="rounded-[5px] bg-[rgba(142,195,234,.25)] px-1.5 py-px text-[11px] not-italic">
                      Previsão
                    </em>
                  )}
                </p>
                <dl className="m-0 grid gap-1">
                  <div className="flex justify-between gap-[18px]">
                    <dt className="opacity-70">Vendas</dt>
                    <dd className="m-0 font-semibold">
                      <Count value={v} format={money} duration={0.6} />
                    </dd>
                  </div>
                  {!isFc(shown) && (
                    <div className="flex justify-between gap-[18px]">
                      <dt className="opacity-70">Pedidos</dt>
                      <dd className="m-0 font-semibold">
                        <Count value={qtd[shown] ?? 0} format={num} duration={0.6} />
                      </dd>
                    </div>
                  )}
                  <div className="flex justify-between gap-[18px]">
                    <dt className="opacity-70">vs ano passado</dt>
                    <dd className={`m-0 font-semibold ${yoy === null ? '' : yoy >= 0 ? 'is-up' : 'is-down'}`}>
                      {yoy === null ? '—' : `${yoy >= 0 ? '+' : '−'}${Math.abs(yoy * 100).toFixed(0)}%`}
                    </dd>
                  </div>
                </dl>
              </motion.div>
            </motion.div>
          </div>
        </div>
        <p className="sr-only" aria-live="polite">
          {MONTHS[shown]} {yr}: {money(v)}
          {isFc(shown) ? ' (previsão)' : ''}.
        </p>
      </div>
    </>
  );
}
function Heatmap({ h, scope }: { h: number[][]; scope: Scope }) {
  const max = Math.max(1, ...h.flat());
  const level = (v: number) => (v <= 0 ? 0 : Math.max(1, Math.ceil((v / max) * 4)));
  const [hot, setHot] = useState<{ r: number; c: number; x: number; y: number } | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  useEffect(() => {
    first.current = false;
  }, []);
  const busiest = h.flatMap((row, r) => row.map((v, c) => ({ v, r, c }))).sort((a, b) => b.v - a.v)[0];
  const show = (r: number, c: number, el: HTMLElement) => {
    const card = cardRef.current?.getBoundingClientRect();
    const rc = el.getBoundingClientRect();
    if (!card) return;
    setHot({ r, c, x: rc.left - card.left + rc.width / 2, y: rc.top - card.top });
  };
  return (
    <div ref={cardRef} className="relative">
      <header className="mb-3.5 flex min-h-8 items-center gap-2.5">
        <h2 className="flex items-center gap-1.5 text-[15px] font-semibold">
          Pedidos por horário <InfoDot text="Dia e hora em que os pedidos deste ano foram feitos." />
        </h2>
        <div className="cb-faint ml-auto flex items-center gap-1 text-[11px]" aria-hidden="true">
          <span className="mx-[3px]">0</span>
          {[0, 1, 2, 3, 4].map((l) => (
            <i
              key={l}
              className={`h-3.5 w-3.5 rounded ${l >= 3 ? 'max-sm:hidden' : ''}`}
              style={{ background: `var(--cb-heat-${l})` }}
            />
          ))}
          <span className="mx-[3px]">{max}</span>
        </div>
      </header>
      <div
        className="grid grid-cols-[98px_repeat(7,minmax(0,1fr))] items-center gap-[7px] max-md:grid-cols-[50px_repeat(7,minmax(0,1fr))] max-md:gap-[5px]"
        role="img"
        aria-label={
          busiest
            ? `Mais movimento: ${DAYS[busiest.c]}, ${DAYPARTS[busiest.r]}, com ${num(busiest.v)} pedidos.`
            : 'Pedidos por horário'
        }
        onPointerLeave={() => setHot(null)}
      >
        <span />
        {DAYS.map((d) => (
          <span key={d} className="cb-faint text-center text-[11px]">
            {d}
          </span>
        ))}
        {h.map((row, r) => (
          <div key={r} className="contents">
            <span className="cb-faint whitespace-nowrap text-[11px]">
              <span className="max-md:hidden">{DAYPARTS[r]}</span>
              <span className="md:hidden">{DAYPART_SHORT[r]}</span>
            </span>
            {row.map((v, c) => {
              const dist = Math.hypot(r - 1.5, c - 3);
              return (
                <span
                  key={c}
                  className="h-8 max-md:h-[26px]"
                  onPointerEnter={(e) => show(r, c, e.currentTarget)}
                >
                  <motion.i
                    key={`${scope}`}
                    className="block h-full rounded-[10px] max-md:rounded-[7px]"
                    style={{
                      background: `var(--cb-heat-${level(v)})`,
                      boxShadow:
                        hot && hot.r === r && hot.c === c
                          ? '0 0 0 2px var(--cb-surface), 0 0 0 3.5px var(--cb-primary)'
                          : undefined,
                      transition: 'background-color .35s, box-shadow .2s',
                    }}
                    initial={first.current ? { scale: 0.3, opacity: 0 } : { scale: 0.55, opacity: 0.4 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={
                      first.current
                        ? { duration: 0.7, ease: BACK, delay: 0.6 + (r * 7 + c) * 0.027 }
                        : { duration: 0.6, ease: BACK, delay: 0.1 + dist * 0.06 }
                    }
                  />
                </span>
              );
            })}
          </div>
        ))}
      </div>
      <AnimatePresence>
        {hot && (
          <motion.div
            className="cb-tip pointer-events-none absolute left-0 top-0 z-[3] grid gap-px whitespace-nowrap rounded-[10px] px-[11px] py-[7px] text-xs"
            initial={{ opacity: 0, scale: 0.94, x: hot.x, y: hot.y - 52 }}
            animate={{ opacity: 1, scale: 1, x: hot.x, y: hot.y - 52 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{
              x: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
              y: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
              default: { duration: 0.25, ease: BACK },
            }}
            style={{ translateX: '-50%' }}
            aria-hidden="true"
          >
            <b className="font-semibold">{plural(h[hot.r]?.[hot.c] ?? 0, 'pedido', 'pedidos')}</b>
            <span className="opacity-70">
              {DAYS[hot.c]}, {DAYPARTS[hot.r]}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
const GAP = 1.4;
function Donut({ a, scope }: { a: Analise; scope: Scope }) {
  const v = { total: a.totalPartes, label: 'Vendas por categoria', parts: a.partes };
  const parte = (x: number) => (v.total ? (x / v.total) * 100 : 0);
  const [focus, setFocus] = useState(-1);
  const first = useRef(true);
  useEffect(() => {
    first.current = false;
  }, []);
  let acc = 0;
  const segs = v.parts.map((p) => {
    const s = { start: acc, len: parte(p.value) };
    acc += s.len;
    return s;
  });
  const big = v.parts.reduce((b, p, j) => (p.value > (v.parts[b]?.value ?? 0) ? j : b), 0);
  const k = focus < 0 ? big : focus;
  const p = v.parts[k];
  return (
    <>
      <header className="mb-3.5 flex min-h-8 items-center">
        <h2 className="flex items-center gap-1.5 text-[15px] font-semibold">
          {v.label} <InfoDot text="Valor vendido neste mês, sem frete." />
        </h2>
      </header>
      <div className="grid grid-cols-[minmax(0,1fr)_168px] items-center gap-[18px] max-sm:grid-cols-1">
        <div className="min-w-0">
          <p className="text-[26px] font-semibold leading-[1.1] tracking-[-0.025em]">
            <Count value={v.total} format={money} duration={1.3} delay={first.current ? 0.8 : 0.1} />
          </p>
          <p className="cb-faint mt-1.5 text-[12.5px]">neste mês, sem frete</p>
          <ul className="m-0 mt-3.5 grid list-none gap-0.5 p-0">
            {v.parts.map((part, i) => (
              <li key={i}>
                <button
                  type="button"
                  aria-pressed={focus === i}
                  aria-label={`${part.label}: ${money(part.value)} (${Math.round(parte(part.value))}%)`}
                  onPointerEnter={() => setFocus(i)}
                  onPointerLeave={() => setFocus(-1)}
                  onFocus={() => setFocus(i)}
                  onBlur={() => setFocus(-1)}
                  onClick={() => setFocus((f) => (f === i ? -1 : i))}
                  className={`-ml-2 flex w-full items-center gap-[9px] rounded-[9px] px-2 py-1.5 transition-[background-color,opacity] duration-200 hover:bg-[var(--cb-well)] ${focus >= 0 && focus !== i ? 'opacity-40' : ''}`}
                >
                  <i
                    className="h-2.5 w-2.5 flex-none rounded-[3px]"
                    style={{ background: `var(--cb-c${part.cor})` }}
                  />
                  <motion.span
                    key={`${scope}-${part.label}`}
                    className="cb-muted flex-1 text-left text-[12.5px]"
                    initial={first.current ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, delay: 0.1 + i * 0.05 }}
                  >
                    {part.label}
                  </motion.span>
                  <b className="text-[12.5px] font-semibold">
                    <Count
                      value={part.value}
                      format={money}
                      duration={1.1}
                      delay={first.current ? 0.8 : 0.1}
                    />
                  </b>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="relative aspect-square w-[168px] max-sm:row-start-1 max-sm:w-40 max-sm:justify-self-center">
          <svg
            viewBox="0 0 160 160"
            className="block h-full w-full overflow-visible"
            role="img"
            aria-label={`${v.label} `}
          >
            <circle cx="80" cy="80" r="62" fill="none" stroke="var(--cb-well)" strokeWidth={20} />
            {segs.map((s, i) => (
              <motion.circle
                key={i}
                cx="80"
                cy="80"
                r="62"
                fill="none"
                strokeWidth={20}
                stroke={`var(--cb-c${i + 1})`}
                className="cursor-pointer"
                onPointerEnter={() => setFocus(i)}
                onPointerLeave={() => setFocus(-1)}
                initial={{ pathLength: 0, rotate: -90 }}
                animate={{
                  pathLength: Math.max(0, s.len - GAP) / 100,
                  strokeOpacity: s.len > 0 ? 1 : 0,
                  rotate: -90 + (s.start + GAP / 2) * 3.6,
                  opacity: focus < 0 || focus === i ? 1 : 0.32,
                  scale: focus === i ? 1.06 : 1,
                }}
                transition={{
                  pathLength: {
                    duration: first.current ? 1.1 : 0.9,
                    ease: IN_OUT,
                    delay: first.current ? 0.7 + i * 0.18 : 0.1,
                  },
                  rotate: {
                    duration: first.current ? 1.1 : 0.9,
                    ease: IN_OUT,
                    delay: first.current ? 0.7 + i * 0.18 : 0.1,
                  },
                  default: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
                }}
                style={{ originX: '50%', originY: '50%' }}
              />
            ))}
          </svg>
          <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
            <b className="text-[26px] font-semibold leading-[1.1] tracking-[-0.03em]">
              <Count value={p ? parte(p.value) : 0} format={(n) => `${Math.round(n)}%`} duration={0.6} />
            </b>
            <small className="cb-faint text-xs">{p?.label}</small>
          </div>
        </div>
      </div>
    </>
  );
}

type OrderTab = 'all' | OrderStatus;
const ORDER_TABS: { id: OrderTab; label: string }[] = [
  { id: 'all', label: 'Todos' },
  ...([...FLOW, 'cancelled'] as OrderStatus[]).map((id) => ({ id, label: CURTO[id] })),
];

function StatusDot({ s }: { s: OrderStatus }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[12.5px] font-medium">
      <span className="h-2 w-2 rounded-full" style={{ background: STATUS_DOT[s] }} aria-hidden="true" />
      {STATUS_LABEL[s]}
    </span>
  );
}

function OrdersView({
  orders,
  onOpen,
  dono,
  busca,
}: {
  orders: Order[];
  onOpen: (id: string) => void;
  dono: boolean;
  busca: string;
}) {
  const [mais, setMais] = useState(40);
  const [tab, setTab] = useState<OrderTab>('all');
  const [ch, setCh] = useState<'all' | Channel>('all');
  const [q, setQ] = useState(busca);
  const counts = useMemo(() => {
    const c: Partial<Record<OrderTab, number>> = { all: orders.length };
    ([...FLOW, 'cancelled'] as OrderStatus[]).forEach((s) => {
      c[s] = orders.filter((o) => o.status === s).length;
    });
    return c;
  }, [orders]);
  const shown = orders.filter(
    (o) =>
      (tab === 'all' || o.status === tab) &&
      (ch === 'all' || o.channel === ch) &&
      (!q.trim() ||
        loja
          .norm(`${o.id} ${o.customer} ${o.fone} ${o.lines.map((l) => l.name).join(' ')}`)
          .includes(loja.norm(q.trim().replace(/^#/, '')))),
  );
  const open = orders.filter(isOpen);
  const week = orders.filter(
    (o) => o.placed > Date.now() - 7 * 864e5 && o.status !== 'pending' && o.status !== 'cancelled',
  );
  const weekRev = week.reduce((s, o) => s + orderTotal(o), 0);
  const stats = [
    {
      label: 'Em aberto',
      value: open.length,
      f: num,
      meta: dono ? `${money(open.reduce((s, o) => s + orderTotal(o), 0))} a concluir` : 'A concluir',
    },
    {
      label: 'Para separar',
      value: orders.filter((o) => o.status === 'paid').length,
      f: num,
      meta: 'Já pagos',
    },
    ...(dono
      ? [
          {
            label: 'Vendas em 7 dias',
            value: weekRev,
            f: money,
            meta: plural(week.length, 'pedido', 'pedidos'),
          },
          {
            label: 'Ticket médio',
            value: weekRev / Math.max(1, week.length),
            f: money2,
            meta: 'Últimos 7 dias',
          },
        ]
      : [
          {
            label: 'Em separação',
            value: orders.filter((o) => o.status === 'packed').length,
            f: num,
            meta: 'Prontos para envio ou retirada',
          },
          {
            label: 'Aguardando',
            value: orders.filter((o) => o.status === 'pending').length,
            f: num,
            meta: 'Pagamento pendente',
          },
        ]),
  ];
  return (
    <div className="flex flex-col gap-4">
      <section
        aria-label="Resumo dos pedidos"
        className="grid grid-cols-2 gap-4 max-sm:gap-2.5 xl:grid-cols-4"
      >
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            className={`${i === 0 ? 'cb-tile cb-sky' : 'cb-pane'} grid min-w-0 content-start gap-1.5 rounded-[22px] px-5 py-[18px] max-sm:p-4`}
            initial={{ opacity: 0, y: 26, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.9, ease: EXPO, delay: 0.1 + i * 0.07 }}
          >
            <p className="cb-muted text-[12.5px] font-semibold">{s.label}</p>
            <p className="text-[26px] font-semibold leading-[1.1] tracking-[-0.025em] max-sm:text-[22px]">
              <Count value={s.value} format={s.f} duration={1.1} delay={0.3} />
            </p>
            <p className="cb-faint truncate text-[12.5px]">{s.meta}</p>
          </motion.div>
        ))}
      </section>

      <motion.div
        className="grid gap-3"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.3 }}
      >
        <Filtro
          id="f-situacao"
          label="Situação"
          items={ORDER_TABS}
          value={tab}
          onChange={setTab}
          counts={counts}
        />
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Recebimento">
            {(
              [
                ['all', 'Todos'],
                ['online', 'Entrega'],
                ['store', 'Retirada'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-pressed={ch === id}
                onClick={() => setCh(id)}
                className={`h-8 rounded-full px-[13px] text-[12.5px] font-semibold transition-colors ${ch === id ? 'bg-[var(--cb-pill)] text-[var(--cb-on-pill)]' : 'cb-muted bg-[var(--cb-glass-2)] shadow-[inset_0_0_0_1px_var(--cb-line)] hover:text-[var(--cb-text)]'}`}
              >
                {label}
              </button>
            ))}
          </div>
          <label className="relative ml-auto min-w-0 flex-[1_1_220px] sm:max-w-[320px]">
            <span className="sr-only">Buscar pedidos</span>
            <Search
              size={16}
              className="cb-faint pointer-events-none absolute left-[13px] top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              className="cb-input rounded-full pl-9 max-md:text-base"
              placeholder="Pedido, cliente ou produto"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </label>
        </div>
      </motion.div>

      <Land i={4} className="cb-pane overflow-hidden" label="Pedidos">
        <div className="cb-scroll overflow-x-auto">
          <table className="cb-lista w-full border-collapse text-[13.5px]">
            <thead>
              <tr className="cb-muted bg-[var(--cb-surface-2)] text-left text-xs">
                <th
                  scope="col"
                  className="whitespace-nowrap border-b border-[var(--cb-line)] py-2.5 pl-5 pr-3.5 font-semibold max-sm:pl-4"
                >
                  Pedido
                </th>
                <th
                  scope="col"
                  className="whitespace-nowrap border-b border-[var(--cb-line)] px-3.5 py-2.5 font-semibold"
                >
                  Cliente
                </th>
                <th
                  scope="col"
                  className="whitespace-nowrap border-b border-[var(--cb-line)] px-3.5 py-2.5 font-semibold max-md:hidden"
                >
                  Feito
                </th>
                <th
                  scope="col"
                  className="whitespace-nowrap border-b border-[var(--cb-line)] px-3.5 py-2.5 font-semibold max-lg:hidden"
                >
                  Recebimento
                </th>
                <th
                  scope="col"
                  className="whitespace-nowrap border-b border-[var(--cb-line)] px-3.5 py-2.5 text-right font-semibold max-md:hidden"
                >
                  Itens
                </th>
                <th
                  scope="col"
                  className="whitespace-nowrap border-b border-[var(--cb-line)] px-3.5 py-2.5 text-right font-semibold"
                >
                  Total
                </th>
                <th
                  scope="col"
                  className="whitespace-nowrap border-b border-[var(--cb-line)] py-2.5 pl-3.5 pr-5 font-semibold max-sm:hidden"
                >
                  Situação
                </th>
              </tr>
            </thead>
            <tbody key={`${tab}-${ch}`}>
              {shown.slice(0, mais).map((o, i) => (
                <motion.tr
                  key={o.id}
                  tabIndex={0}
                  aria-label={`Pedido ${o.id}, ${o.customer}, ${STATUS_LABEL[o.status]}`}
                  onClick={() => onOpen(o.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onOpen(o.id);
                    }
                  }}
                  className="cb-row cursor-pointer border-b border-[var(--cb-line)] last:border-b-0 focus-visible:outline-offset-[-2px]"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.5,
                    ease: [0.22, 1, 0.36, 1],
                    delay: Math.min(i, 10) * 0.035 + 0.1,
                  }}
                >
                  <td className="h-[52px] whitespace-nowrap py-1.5 pl-5 pr-3.5 font-semibold tracking-[.01em] max-sm:hidden">
                    {o.id}
                  </td>
                  <td className="whitespace-nowrap px-3.5 py-1.5">
                    <span className="flex items-center gap-2.5 leading-[1.3]">
                      <Avatar
                        m={{ initials: initialsOf(o.customer), name: o.customer, hue: o.hue }}
                        size={28}
                      />
                      <span className="min-w-0">
                        <b className="block font-semibold">{o.customer}</b>
                        <small className="cb-faint block text-xs">
                          <span className="sm:hidden">
                            {o.id}, {relTime(o.placed)}
                          </span>
                          <span className="max-sm:hidden">{o.fone}</span>
                        </small>
                      </span>
                    </span>
                  </td>
                  <td className="cb-muted whitespace-nowrap px-3.5 py-1.5 max-md:hidden">
                    {relTime(o.placed)}
                  </td>
                  <td className="whitespace-nowrap px-3.5 py-1.5 max-lg:hidden">
                    <span className="cb-muted inline-flex items-center gap-1.5">
                      {o.channel === 'online' ? (
                        <Truck size={15} aria-hidden="true" />
                      ) : (
                        <Store size={15} aria-hidden="true" />
                      )}
                      {o.channel === 'online' ? 'Entrega' : 'Retirada'}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-3.5 py-1.5 text-right max-md:hidden">{itemsOf(o)}</td>
                  <td className="whitespace-nowrap px-3.5 py-1.5 text-right font-semibold">
                    {money2(orderTotal(o))}
                  </td>
                  <td className="whitespace-nowrap py-1.5 pl-3.5 pr-5 max-sm:col-span-2 max-sm:!pl-[38px]">
                    <StatusDot s={o.status} />
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
          {!shown.length && (
            <div className="cb-muted grid place-items-center gap-1.5 px-4 py-14 text-center">
              <b className="font-semibold text-[var(--cb-text)]">Nenhum pedido aqui</b>
              <span>Troque a situação ou limpe a busca.</span>
            </div>
          )}
          {shown.length > mais && (
            <div className="grid place-items-center p-4">
              <button type="button" className="cb-btn" onClick={() => setMais((m) => m + 60)}>
                Mostrar mais {num(Math.min(60, shown.length - mais))}
              </button>
            </div>
          )}
        </div>
      </Land>
    </div>
  );
}

export function Sheet({
  open,
  onClose,
  title,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const back = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!open) return;
    back.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const t = window.setTimeout(() => closeRef.current?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKey);
      back.current?.focus();
    };
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[70]">
          <motion.div
            className="absolute inset-0 bg-[rgba(14,24,32,.28)] backdrop-blur-[6px] [.cb[data-theme=dark]_&]:bg-black/60"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={typeof title === 'string' ? title : 'Detalhes'}
            className="cb-float absolute bottom-3 right-3 top-3 flex w-[min(460px,calc(100vw-24px))] flex-col overflow-hidden rounded-[28px] max-sm:inset-0 max-sm:w-full max-sm:rounded-none"
            initial={{ x: '105%' }}
            animate={{ x: 0 }}
            exit={{ x: '105%' }}
            transition={{ duration: 0.55, ease: EXPO }}
          >
            <div className="flex items-center gap-2.5 border-b border-[var(--cb-line)] px-[22px] py-5">
              <h2 className="text-[22px] font-bold tracking-[-0.02em]">{title}</h2>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label="Fechar"
                className="cb-muted ml-auto grid h-9 w-9 place-items-center rounded-full transition-colors hover:bg-[var(--cb-well)] hover:text-[var(--cb-text)]"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <div className="cb-scroll grid flex-1 content-start gap-[18px] overflow-y-auto p-[22px]">
              {children}
            </div>
            {footer && (
              <div className="flex items-center justify-end gap-2 border-t border-[var(--cb-line)] px-[22px] py-3.5 max-sm:pb-[max(14px,env(safe-area-inset-bottom))]">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function OrderSheet({
  order,
  onClose,
  onStatus,
}: {
  order: Order | null;
  onClose: () => void;
  onStatus: (o: Order, s: OrderStatus) => void;
}) {
  const [cancela, setCancela] = useState(false);
  useEffect(() => {
    setCancela(false);
  }, [order?.n]);
  const [held, setHeld] = useState<Order | null>(order);
  useEffect(() => {
    if (order) setHeld(order);
  }, [order]);
  const o = order ?? held;
  const reach = o ? FLOW.indexOf(o.status) : 0;
  const next = o && reach >= 0 ? FLOW[reach + 1] : undefined;
  return (
    <Sheet
      open={!!order}
      onClose={onClose}
      title={o ? `Pedido ${o.id}` : 'Pedido'}
      footer={
        o &&
        (next ? (
          <>
            <button
              type="button"
              className="cb-btn cb-btn-ghost"
              onClick={() => {
                if (cancela) onStatus(o, 'cancelled');
                setCancela(!cancela);
              }}
            >
              {cancela ? 'Confirmar cancelamento' : 'Cancelar pedido'}
            </button>
            <button type="button" className="cb-btn cb-btn-ink" onClick={() => onStatus(o, next)}>
              Marcar: {STATUS_LABEL[next].toLowerCase()}
            </button>
          </>
        ) : (
          <button type="button" className="cb-btn cb-btn-ink" onClick={onClose}>
            Concluir
          </button>
        ))
      }
    >
      {o && (
        <>
          <div className="cb-faint flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px]">
            <StatusDot s={o.status} />
            <span>Feito {relTime(o.placed)}</span>
            <span className="inline-flex items-center gap-1.5">
              {o.channel === 'online' ? (
                <Truck size={14} aria-hidden="true" />
              ) : (
                <Store size={14} aria-hidden="true" />
              )}
              {o.channel === 'online' ? 'Entrega' : 'Retirada'}
            </span>
          </div>
          {o.status === 'cancelled' ? (
            <p className="cb-well rounded-[14px] p-3.5 text-[13px]">
              Pedido cancelado. O estoque foi devolvido.
            </p>
          ) : (
            <ol
              className="relative m-0 grid list-none grid-cols-5 p-0"
              aria-label={`Andamento: ${STATUS_LABEL[o.status]}`}
            >
              <span
                className="cb-well absolute left-[10%] right-[10%] top-[13px] h-[3px] rounded-full"
                aria-hidden="true"
              >
                <motion.span
                  className="block h-full origin-left rounded-full bg-[var(--cb-primary)]"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: reach / 4 }}
                  transition={{ duration: 0.8, ease: EXPO, delay: 0.25 }}
                />
              </span>
              {FLOW.map((s, i) => {
                const done = i <= reach;
                return (
                  <li
                    key={s}
                    className="relative grid justify-items-center gap-1.5 text-center"
                    aria-current={i === reach ? 'step' : undefined}
                  >
                    <motion.span
                      className={`grid h-7 w-7 place-items-center rounded-full text-[11px] font-bold ${done ? 'bg-[var(--cb-pill)] text-[var(--cb-on-pill)]' : 'bg-[var(--cb-surface)] shadow-[inset_0_0_0_1.5px_var(--cb-line-2)] cb-faint'}`}
                      initial={false}
                      animate={{ scale: i === reach ? [0.7, 1.12, 1] : 1 }}
                      transition={{ duration: 0.6, ease: BACK, delay: 0.25 + i * 0.08 }}
                    >
                      {done ? <Check size={14} strokeWidth={2.6} aria-hidden="true" /> : i + 1}
                    </motion.span>
                    <span className={`text-[11px] ${i === reach ? 'font-semibold' : 'cb-faint'}`}>
                      {CURTO[s]}
                    </span>
                  </li>
                );
              })}
            </ol>
          )}
          <section className="grid gap-3 border-t border-[var(--cb-line)] pt-[18px]" aria-label="Itens">
            <h3 className="text-[15px] font-semibold">Itens</h3>
            <ul className="m-0 grid list-none gap-3 p-0">
              {o.lines.map((l) => (
                <li key={l.name} className="flex items-center gap-3">
                  <Foto p={l.prod} />
                  <span className="min-w-0 flex-1">
                    <b className="block truncate font-semibold">{l.name}</b>
                    <small className="cb-faint text-xs">
                      {l.qty} × {money2(l.price)}
                    </small>
                  </span>
                  <b className="font-semibold">{money2(l.qty * l.price)}</b>
                </li>
              ))}
            </ul>
            <dl className="m-0 grid gap-1.5 text-[13.5px]">
              <div className="cb-muted flex justify-between">
                <dt>Subtotal</dt>
                <dd className="m-0">{money2(subtotal(o))}</dd>
              </div>
              <div className="cb-muted flex justify-between">
                <dt>Frete</dt>
                <dd className="m-0">{o.frete ? money2(o.frete) : 'Grátis'}</dd>
              </div>
              <div className="flex justify-between border-t border-dashed border-[var(--cb-line-2)] pt-2 text-[15px] font-semibold">
                <dt>Total</dt>
                <dd className="m-0">{money2(orderTotal(o))}</dd>
              </div>
            </dl>
          </section>
          <section className="grid grid-cols-2 gap-3" aria-label="Recebimento e pagamento">
            <div className="cb-well rounded-[14px] p-3.5">
              <h3 className="cb-faint mb-1 text-xs font-semibold">
                {o.channel === 'store' ? 'Retirada' : 'Entregar em'}
              </h3>
              <p className="text-[13px]">
                {o.customer}
                <br />
                {o.fone}
                <br />
                {o.address}
              </p>
            </div>
            <div className="cb-well rounded-[14px] p-3.5">
              <h3 className="cb-faint mb-1 text-xs font-semibold">Pagamento</h3>
              <p className="text-[13px]">
                {o.payment}
                <br />
                <span className="cb-muted">
                  {o.status === 'pending'
                    ? 'Ainda não confirmado'
                    : o.status === 'cancelled'
                      ? 'Pedido cancelado'
                      : 'Confirmado'}
                </span>
              </p>
            </div>
            <div className="cb-well col-span-2 rounded-[14px] p-3.5">
              <h3 className="cb-faint mb-1 text-xs font-semibold">Responsável</h3>
              <p className="text-[13px]">{o.resp || 'Ninguém ainda. Quem mudar a situação assume.'}</p>
            </div>
          </section>
          <section className="grid gap-3 border-t border-[var(--cb-line)] pt-[18px]" aria-label="Histórico">
            <h3 className="text-[15px] font-semibold">Histórico</h3>
            <ol className="m-0 grid list-none gap-3 p-0">
              <AnimatePresence initial={false}>
                {[...o.history].reverse().map((h) => (
                  <motion.li
                    key={h.status}
                    layout
                    className="flex gap-3"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <span
                      className="mt-1.5 h-2 w-2 flex-none rounded-full"
                      style={{ background: STATUS_DOT[h.status] }}
                      aria-hidden="true"
                    />
                    <span className="grid">
                      <b className="text-[13.5px] font-semibold">
                        {h.status === 'pending' ? 'Pedido feito' : STATUS_LABEL[h.status]}
                      </b>
                      <small className="cb-faint text-xs">
                        {quando(h.t)} · {h.by}
                      </small>
                    </span>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ol>
          </section>
        </>
      )}
    </Sheet>
  );
}
const PALETTE_OPTS: { id: CorbelPalette; label: string; sw: string[] }[] = [
  { id: 'sereia', label: 'Sereia', sw: ['#5b0a78', '#1fb8a6', '#ffffff', '#d3b2e0'] },
  { id: 'ambar', label: 'Âmbar', sw: ['#ffc20e', '#0e0e0e', '#f5f3ef', '#ee9a6b'] },
  { id: 'mono', label: 'Neutro', sw: ['#121212', '#ffffff', '#e2e2de', '#a6a6a1'] },
  { id: 'pastel', label: 'Pastel', sw: ['#a9d2f1', '#a7e1ca', '#f1e08f', '#f6b4a3'] },
  { id: 'ocean', label: 'Oceano', sw: ['#173f5f', '#9fcbef', '#9fdce0', '#8fc6d6'] },
  { id: 'sage', label: 'Sálvia', sw: ['#234a3a', '#bfe0c4', '#ece2a8', '#e9c9a7'] },
];

const CALM: [number, number, number, number] = [0.22, 1, 0.36, 1];
export function Switch({
  on,
  onChange,
  label,
}: {
  on: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`relative inline-flex h-7 w-12 flex-none items-center rounded-full p-[3px] transition-colors duration-300 ${on ? 'bg-[var(--cb-pill)]' : 'bg-[var(--cb-line-2)]'}`}
    >
      <motion.span
        aria-hidden="true"
        className={`block h-[22px] w-[22px] rounded-full shadow-[0_1px_3px_rgba(0,0,0,.2)] ${on ? 'bg-[var(--cb-on-pill)]' : 'bg-white'}`}
        initial={false}
        animate={{ x: on ? 20 : 0 }}
        transition={{ duration: 0.4, ease: CALM }}
      />
    </button>
  );
}

export function Field({
  label,
  children,
  hint,
  err,
  wide = false,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
  err?: string | null;
  wide?: boolean;
}) {
  return (
    <label className={`grid min-w-0 content-start gap-1.5 ${wide ? 'sm:col-span-2' : ''}`}>
      <span className="cb-muted text-[12.5px] font-semibold">{label}</span>
      {children}
      {err ? (
        <span className="text-[12px] font-semibold text-[var(--cb-down)]">{err}</span>
      ) : hint ? (
        <span className="cb-faint text-[12px]">{hint}</span>
      ) : null}
    </label>
  );
}

export function SetCard({
  i,
  title,
  sub,
  children,
  action,
}: {
  i: number;
  title: string;
  sub: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <motion.section
      aria-label={title}
      className="cb-pane grid gap-[18px] p-4 sm:px-[22px] sm:py-5"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: CALM, delay: 0.05 + i * 0.07 }}
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-[17px] font-semibold tracking-[-0.01em]">{title}</h2>
          <p className="cb-faint mt-0.5 text-[13px]">{sub}</p>
        </div>
        {action}
      </header>
      {children}
    </motion.section>
  );
}

export function Row({
  title,
  desc,
  children,
  id,
}: {
  title: string;
  desc: string;
  children: ReactNode;
  id?: string;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
      <span className="grid min-w-0 flex-1 basis-[220px] gap-px">
        <b id={id} className="font-semibold">
          {title}
        </b>
        <small className="cb-faint text-[12.5px]">{desc}</small>
      </span>
      {children}
    </div>
  );
}

function PalettePicker({ value, onChange }: { value: CorbelPalette; onChange: (p: CorbelPalette) => void }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (i: number) => (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    const d =
      e.key === 'ArrowRight' || e.key === 'ArrowDown'
        ? 1
        : e.key === 'ArrowLeft' || e.key === 'ArrowUp'
          ? -1
          : 0;
    if (!d) return;
    e.preventDefault();
    const n = (i + d + PALETTE_OPTS.length) % PALETTE_OPTS.length;
    const opt = PALETTE_OPTS[n];
    if (!opt) return;
    onChange(opt.id);
    refs.current[n]?.focus();
  };
  return (
    <div
      role="radiogroup"
      aria-labelledby="cb-set-pal"
      className="grid w-full grid-cols-2 gap-2 sm:w-auto sm:grid-cols-3"
    >
      {PALETTE_OPTS.map((p, i) => {
        const on = p.id === value;
        return (
          <button
            key={p.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(p.id)}
            onKeyDown={onKey(i)}
            className={`relative flex items-center gap-2.5 rounded-[14px] p-2 pr-3.5 text-[13px] font-semibold transition-[background-color,box-shadow] duration-300 ${on ? 'bg-[var(--cb-glass-3)] shadow-[inset_0_0_0_1.5px_var(--cb-text)]' : 'bg-[var(--cb-glass-2)] shadow-[inset_0_0_0_1px_var(--cb-line-2)] hover:bg-[var(--cb-glass-3)]'}`}
          >
            <span
              aria-hidden="true"
              className="grid h-8 w-8 flex-none grid-cols-2 overflow-hidden rounded-[10px] shadow-[inset_0_0_0_1px_rgba(0,0,0,.08)]"
            >
              {p.sw.map((c) => (
                <i key={c} style={{ background: c }} />
              ))}
            </span>
            {p.label}
            <AnimatePresence initial={false}>
              {on && (
                <motion.span
                  aria-hidden="true"
                  className="ml-auto grid h-[18px] w-[18px] place-items-center rounded-full bg-[var(--cb-pill)] text-[var(--cb-on-pill)]"
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.7 }}
                  transition={{ duration: 0.35, ease: CALM }}
                >
                  <Check size={11} strokeWidth={3} />
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        );
      })}
    </div>
  );
}

export const INPUT = 'cb-input';

export type Aviso = (t: string) => void;

export function CopiarCsv({ linhas, toast }: { linhas: () => (string | number)[][]; toast: Aviso }) {
  const [ok, setOk] = useState(false);
  const copiar = () => {
    const csv = linhas()
      .map((r) =>
        r
          .map((c) => {
            const s = String(c);
            return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
          })
          .join(';'),
      )
      .join('\n');
    navigator.clipboard.writeText(csv).then(
      () => {
        setOk(true);
        window.setTimeout(() => setOk(false), 1600);
        toast('Dados copiados. Cole no Excel.');
      },
      () => toast('O navegador bloqueou a cópia'),
    );
  };
  return (
    <button type="button" className="cb-btn cb-btn-ink max-sm:flex-1" onClick={copiar}>
      {ok ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}Copiar dados
    </button>
  );
}

function Painel({
  i,
  titulo,
  dica,
  className,
  children,
}: {
  i: number;
  titulo: string;
  dica?: string;
  className: string;
  children: ReactNode;
}) {
  return (
    <Land i={i} className={`cb-pane col-span-12 p-5 max-sm:p-4 ${className}`} label={titulo}>
      <header className="mb-3.5 flex min-h-8 items-center">
        <h2 className="flex items-center gap-1.5 text-[15px] font-semibold">
          {titulo} {dica && <InfoDot text={dica} />}
        </h2>
      </header>
      {children}
    </Land>
  );
}

function Barras({
  itens,
  f,
  vazio = 'Sem vendas no período.',
}: {
  itens: [string, number, string?][];
  f: (n: number) => string;
  vazio?: string;
}) {
  const max = Math.max(1, ...itens.map((x) => x[1]));
  if (!itens.length) return <p className="cb-muted">{vazio}</p>;
  return (
    <ul className="m-0 grid list-none gap-3 p-0">
      {itens.map(([nome, v, extra], i) => (
        <li key={nome} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1.5">
          <span className="truncate text-[13px]">
            {nome}
            {extra && <span className="cb-faint"> · {extra}</span>}
          </span>
          <b className="text-[13px] font-semibold">{f(v)}</b>
          <span className="cb-well col-span-2 h-2 overflow-hidden rounded-full" aria-hidden="true">
            <motion.span
              className="block h-full origin-left rounded-full bg-[var(--cb-primary)]"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: v / max }}
              transition={{ duration: 0.9, ease: EXPO, delay: 0.2 + i * 0.05 }}
            />
          </span>
        </li>
      ))}
    </ul>
  );
}

function ListaProdutos({ itens, vazio, onAbrir }: { itens: Produto[]; vazio: string; onAbrir: () => void }) {
  if (!itens.length) return <p className="cb-muted">{vazio}</p>;
  return (
    <ul className="m-0 grid list-none gap-1 p-0">
      {itens.slice(0, 6).map((p) => (
        <li key={p.sku}>
          <button
            type="button"
            onClick={onAbrir}
            className="cb-row -mx-2 flex w-[calc(100%+16px)] items-center gap-3 rounded-[12px] px-2 py-1.5 text-left"
          >
            <Foto p={p} size={38} />
            <span className="min-w-0 flex-1 truncate text-[13px] font-semibold">{p.nome}</span>
            <Estoque n={p.est} min={p.min} />
          </button>
        </li>
      ))}
    </ul>
  );
}

export function Estoque({ n, min = 3 }: { n: number; min?: number }) {
  const cor = n < 1 ? 'var(--cb-down)' : n < min ? 'var(--cb-warn)' : 'var(--cb-up)';
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[12.5px] font-medium">
      <span className="h-2 w-2 rounded-full" style={{ background: cor }} aria-hidden="true" />
      {n < 1 ? 'Sem estoque' : plural(n, 'unidade', 'unidades')}
    </span>
  );
}

export function Busca({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) {
  return (
    <label className="relative min-w-0 flex-[1_1_220px] sm:max-w-[320px]">
      <span className="sr-only">{placeholder}</span>
      <Search
        size={16}
        className="cb-faint pointer-events-none absolute left-[13px] top-1/2 -translate-y-1/2"
        aria-hidden="true"
      />
      <input
        className="cb-input rounded-full pl-9 max-md:text-base"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}

export const TH =
  'whitespace-nowrap border-b border-[var(--cb-line)] px-3.5 py-2.5 font-semibold first:pl-5 last:pr-5 max-sm:first:pl-4';
export const TD = 'whitespace-nowrap px-3.5 py-2 first:pl-5 last:pr-5 max-sm:first:pl-4';
export function Tabela({
  cols,
  children,
  label,
}: {
  cols: [string, string?][];
  children: ReactNode;
  label: string;
}) {
  return (
    <Land i={2} className="cb-pane overflow-hidden" label={label}>
      <div className="cb-scroll overflow-x-auto">
        <table className="cb-lista w-full border-collapse text-[13.5px]">
          <thead>
            <tr className="cb-muted bg-[var(--cb-surface-2)] text-left text-xs">
              {cols.map(([c, k]) => (
                <th key={c} scope="col" className={`${TH} ${k ?? ''}`}>
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>{children}</tbody>
        </table>
      </div>
    </Land>
  );
}

function DashboardView({ onGo, toast }: { onGo: (v: View, q?: string) => void; toast: Aviso }) {
  const S = useLoja();
  const [scope, setScope] = useState<Scope>('all');
  const a = analisar(S, scope);
  const mes = MESES[a.mes] ?? '',
    antes = MESES[(a.mes + 11) % 12] ?? '';
  const nota = `vs mesmos dias de ${antes}`;
  const falta = a.meta - a.fat;
  const [t1, t2] =
    falta <= 0
      ? ['Meta batida', `Passou ${money(-falta)} da meta de ${mes}.`]
      : [
          a.ritmo >= a.meta ? 'No ritmo da meta' : 'Abaixo do ritmo',
          `Faltam ${money(falta)}. No ritmo atual, ${mes} fecha em ${money(a.ritmo)}.`,
        ];
  const baixo = S.p.filter((p) => p.ativo && p.est < p.min).sort((x, y) => x.est - y.est);
  const estimados = S.p.filter((p) => p.estimado).length;
  const linhas = () => [
    ['Indicador', 'Valor'],
    ['Canal', SCOPES.find((s) => s.id === scope)?.label ?? ''],
    [`Faturamento de ${mes}`, money2(a.fat)],
    ['Pedidos pagos', a.ped],
    ['Ticket médio', money2(a.ticket)],
    ['Em aberto', money2(a.aberto)],
    [],
    ['Mês', String(a.ano - 1), String(a.ano)],
    ...MONTHS.map((m, i) => [
      m + (i > a.mes ? ' (previsão)' : ''),
      money2(a.prev[i] ?? 0),
      money2(a.cur[i] ?? 0),
    ]),
  ];
  return (
    <div className="flex flex-col gap-4">
      <motion.div
        className="flex flex-wrap items-center justify-between gap-2.5"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.15 }}
      >
        <div className="max-sm:flex-1 max-sm:[&>div]:w-full">
          <Segmented tabs label="Recebimento" items={SCOPES} value={scope} onChange={setScope} />
        </div>
        <p className="cb-faint flex items-center gap-1.5 text-[12.5px] max-md:hidden">
          <Clock size={15} aria-hidden="true" />
          {mes.charAt(0).toUpperCase() + mes.slice(1)} de {a.ano}, até agora
        </p>
        <div className="flex gap-2 max-sm:w-full">
          <button type="button" className="cb-btn max-sm:flex-1" onClick={() => onGo('orders')}>
            <ShoppingCart size={16} aria-hidden="true" />
            Ver pedidos
          </button>
          <CopiarCsv linhas={linhas} toast={toast} />
        </div>
      </motion.div>
      <div className="@container" role="tabpanel" aria-label={SCOPES.find((s) => s.id === scope)?.label}>
        <div className="grid grid-cols-12 gap-4 max-sm:gap-3">
          <section
            aria-label="Indicadores"
            className="col-span-12 grid grid-cols-2 gap-4 max-sm:gap-2.5 @[760px]:grid-cols-4"
          >
            <KpiTile
              i={0}
              tone="sky"
              label="Faturamento"
              tip="Pedidos pagos deste mês, com frete."
              value={a.fat}
              format={money}
              delta={a.dFat}
              nota={nota}
              more="Ver relatórios"
              onMore={() => onGo('reports')}
            >
              <Spark key={scope} pts={a.oito} delay={0.45} />
            </KpiTile>
            <KpiTile
              i={1}
              tone="mint"
              label="Pedidos pagos"
              tip="Neste mês. As barras mostram as últimas 10 semanas."
              value={a.ped}
              format={num}
              delta={a.dPed}
              nota={nota}
              more="Ver pedidos"
              onMore={() => onGo('orders')}
            >
              <Equaliser values={a.semanas.map((v) => v / Math.max(1, ...a.semanas))} delay={0.45} />
            </KpiTile>
            <KpiTile
              i={2}
              tone="lemon"
              label="Ticket médio"
              tip="Faturamento dividido pelos pedidos pagos do mês."
              value={a.ticket}
              format={money2}
              delta={a.dTicket}
              nota={nota}
              more="Ver clientes"
              onMore={() => onGo('customers')}
            >
              <MiniBars values={a.ultimos3} delay={0.45} />
            </KpiTile>
            <KpiTile
              i={3}
              tone="coral"
              label="Em aberto"
              tip="Pedidos ainda não entregues, de qualquer data."
              value={a.aberto}
              format={money}
              delta={null}
              nota={plural(a.nAberto, 'pedido', 'pedidos')}
              more="Concluir pedidos"
              onMore={() => onGo('orders')}
            >
              <Package size={34} strokeWidth={1.6} />
            </KpiTile>
          </section>
          <Land
            i={1}
            className="cb-ocean col-span-12 flex flex-col p-5 max-sm:p-4 @[700px]:grid @[700px]:grid-cols-2 @[700px]:items-center @[700px]:gap-x-6 @[1100px]:col-span-4 @[1100px]:flex @[1100px]:items-stretch"
            label="Meta do mês"
          >
            <header className="mb-3.5 flex min-h-8 items-center @[700px]:col-span-2">
              <h2 className="flex items-center gap-1.5 text-[15px] font-semibold">
                Meta do mês{' '}
                <InfoDot text="Faturamento do mês dividido pela meta definida em Configurações." />
              </h2>
            </header>
            <Gauge score={a.pctMeta * 100} legenda={`de ${money(a.meta)}`} />
            <div className="flex flex-col @[1100px]:contents">
              <div className="mt-4 grid gap-1" aria-live="polite">
                <h3 className="text-sm font-semibold">{t1}</h3>
                <p className="cb-muted text-[12.5px]">{t2}</p>
              </div>
              <button
                type="button"
                onClick={() => onGo('settings')}
                className="mt-auto inline-flex items-center gap-1.5 self-start pt-3.5 text-[12.5px] font-semibold underline decoration-[var(--cb-line-2)] underline-offset-[3px] hover:decoration-current"
              >
                Alterar meta <ArrowRight size={14} aria-hidden="true" />
              </button>
            </div>
          </Land>
          <Land i={2} className="cb-pane col-span-12 p-5 max-sm:p-4 @[1100px]:col-span-8" label="Faturamento">
            <RevenueChart a={a} />
          </Land>
          <Land
            i={3}
            className="cb-pane col-span-12 p-5 max-sm:p-4 @[1100px]:col-span-7"
            label="Pedidos por horário"
          >
            <Heatmap h={a.heat} scope={scope} />
          </Land>
          <Land
            i={4}
            className="cb-pane col-span-12 p-5 max-sm:p-4 @[1100px]:col-span-5"
            label="Vendas por categoria"
          >
            <Donut a={a} scope={scope} />
          </Land>
          <Painel
            i={5}
            titulo="Mais vendidos"
            dica="Valor vendido nos últimos 3 meses, sem frete."
            className="@[1100px]:col-span-7"
          >
            <Barras
              itens={a.top.map((p) => [p.nome, p.valor, plural(p.un, 'unidade', 'unidades')])}
              f={money}
            />
          </Painel>
          <Painel
            i={6}
            titulo="Repor estoque"
            dica="Itens visíveis abaixo do estoque mínimo."
            className="@[1100px]:col-span-5"
          >
            <ListaProdutos itens={baixo} vazio="Estoque em dia." onAbrir={() => onGo('stock', 'repor')} />
          </Painel>
          {estimados > 0 && loja.pode('precos') && (
            <Land
              i={7}
              className="cb-pane col-span-12 flex flex-wrap items-center justify-between gap-3 p-5 max-sm:p-4"
              label="Preços estimados"
            >
              <p className="min-w-0 flex-1 basis-[240px]">
                <b className="font-semibold">
                  {plural(estimados, 'produto', 'produtos')} com preço estimado.
                </b>{' '}
                <span className="cb-muted">Troque pelo preço real da loja.</span>
              </p>
              <button type="button" className="cb-btn" onClick={() => onGo('products', 'estimados')}>
                Revisar preços
              </button>
            </Land>
          )}
        </div>
      </div>
    </div>
  );
}

type FiltroP = 'todos' | 'estimados' | 'baixo' | 'semfoto' | 'ocultos';
const FILTROS: { id: FiltroP; label: string; f: (p: Produto) => boolean }[] = [
  { id: 'todos', label: 'Todos', f: () => true },
  { id: 'estimados', label: 'Preço estimado', f: (p) => p.estimado },
  { id: 'baixo', label: 'Repor', f: (p) => p.est < p.min },
  { id: 'semfoto', label: 'Sem foto', f: (p) => !p.foto },
  { id: 'ocultos', label: 'Ocultos', f: (p) => !p.ativo },
];
const reais = (c: number) => (c ? (c / 100).toFixed(2).replace('.', ',') : '');

async function reduzirFoto(f: File) {
  const b = await createImageBitmap(f),
    k = Math.min(1, 900 / Math.max(b.width, b.height)),
    c = document.createElement('canvas');
  c.width = Math.max(1, b.width * k);
  c.height = Math.max(1, b.height * k);
  const x = c.getContext('2d');
  if (!x) throw new Error('canvas');
  x.fillStyle = '#fff';
  x.fillRect(0, 0, c.width, c.height);
  x.drawImage(b, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.8);
}

const TAMANHOS = [
  'Único',
  'P',
  'M',
  'G',
  'GG',
  'XGG',
  'X1',
  'X2',
  '38',
  '40',
  '42',
  '44',
  '46',
  '48',
  '50',
  '52',
];

function Grade({ inicial, livre }: { inicial: Record<string, number>; livre: boolean }) {
  const [g, setG] = useState(inicial);
  const usados = TAMANHOS.filter((t) => t in g).concat(Object.keys(g).filter((t) => !TAMANHOS.includes(t)));
  const alterna = (t: string) =>
    setG((v) => {
      const { [t]: tinha, ...resto } = v;
      return tinha === undefined ? { ...v, [t]: 1 } : resto;
    });
  return (
    <fieldset className="grid gap-2.5" disabled={!livre}>
      <legend className="mb-2 text-[13px] font-semibold">
        Estoque por tamanho: {usados.reduce((a, t) => a + (g[t] || 0), 0)} un.
      </legend>
      <input type="hidden" name="grade" value={JSON.stringify(g)} />
      <div className="flex flex-wrap gap-1.5">
        {TAMANHOS.map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={t in g}
            className={`cb-btn cb-btn-sm ${t in g ? 'cb-btn-ink' : ''}`}
            onClick={() => alterna(t)}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-4 gap-2 max-sm:grid-cols-3">
        {usados.map((t) => (
          <label key={t} className="grid gap-1 text-[12.5px] font-semibold">
            {t}
            <input
              type="number"
              min={0}
              aria-label={`Estoque do tamanho ${t}`}
              className={INPUT}
              value={Number.isNaN(g[t]) ? '' : g[t]}
              onChange={(e) => {
                const n = e.target.valueAsNumber;
                setG((v) => ({ ...v, [t]: n }));
              }}
            />
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function ProdutoForm({
  p,
  cats,
  onPronto,
  toast,
}: {
  p: Produto | null;
  cats: string[];
  onPronto: () => void;
  toast: Aviso;
}) {
  const [foto, setFoto] = useState(p?.foto ?? '');
  const [erro, setErro] = useState('');
  const [apagar, setApagar] = useState(false);
  const cadastro = loja.pode('produtos'),
    precos = loja.pode('precos'),
    estoque = loja.pode('estoque');
  const enviar = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const v = Object.fromEntries(new FormData(e.currentTarget)) as Partial<FormProduto>;
    const msg = loja.gravarProduto({ ...v, foto }, p?.sku);
    setErro(msg);
    if (msg) return;
    toast('Produto salvo');
    onPronto();
  };
  return (
    <form id="cb-fprod" onSubmit={enviar} noValidate className="grid gap-3.5">
      <div className="flex items-center gap-4">
        <Foto
          p={{
            ...(p ?? {
              sku: '',
              nome: '',
              marca: '',
              cat: '',
              preco: 0,
              de: 0,
              est: 0,
              min: 0,
              grade: null,
              estimado: false,
              desc: '',
              ativo: true,
            }),
            foto,
          }}
          size={84}
        />
        {cadastro && (
          <Field label="Foto" hint="JPG, PNG ou WebP">
            <input
              id="p-foto"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="w-full text-[13px]"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) reduzirFoto(f).then(setFoto, () => setErro('Não foi possível abrir a foto.'));
              }}
            />
          </Field>
        )}
      </div>
      <Field label="Nome">
        <input
          id="p-nome"
          name="nome"
          className={INPUT}
          maxLength={90}
          defaultValue={p?.nome}
          disabled={!cadastro}
        />
      </Field>
      <div className="grid gap-3.5 sm:grid-cols-2">
        <Field label="Cor">
          <input
            id="p-marca"
            name="marca"
            className={INPUT}
            maxLength={40}
            defaultValue={p?.marca}
            disabled={!cadastro}
          />
        </Field>
        <Field label="Categoria">
          <input
            id="p-cat"
            name="cat"
            className={INPUT}
            maxLength={40}
            defaultValue={p?.cat}
            list="cb-cats"
            disabled={!cadastro}
          />
        </Field>
        <datalist id="cb-cats">
          {cats.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
        <Field
          label="Preço (R$)"
          hint={p?.estimado ? 'Estimado. Mude para confirmar.' : 'Vazio mostra “Consultar preço”'}
        >
          <input
            id="p-preco"
            name="preco"
            inputMode="decimal"
            className={INPUT}
            defaultValue={reais(p?.preco ?? 0)}
            disabled={!precos}
          />
        </Field>
        <Field label="Preço antigo" hint="Opcional, para promoção">
          <input
            id="p-de"
            name="de"
            inputMode="decimal"
            className={INPUT}
            defaultValue={reais(p?.de ?? 0)}
            disabled={!precos}
          />
        </Field>
      </div>
      <Grade inicial={p?.grade ?? (p ? { Único: p.est } : { P: 1, M: 1, G: 1, GG: 1 })} livre={estoque} />
      <Field label="Descrição">
        <textarea
          id="p-desc"
          name="desc"
          rows={4}
          maxLength={600}
          className={`${INPUT} h-auto py-2.5`}
          defaultValue={p?.desc}
          disabled={!cadastro}
        />
      </Field>
      {erro && (
        <p role="alert" className="font-semibold text-[var(--cb-down)]">
          {erro}
        </p>
      )}
      {p && cadastro && (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="cb-btn"
            onClick={() => {
              loja.duplicar(p.sku);
              toast('Produto duplicado');
              onPronto();
            }}
          >
            <Copy size={16} aria-hidden="true" />
            Duplicar
          </button>
          <button
            type="button"
            className="cb-btn cb-btn-ghost"
            onClick={() => {
              if (!apagar) {
                setApagar(true);
                return;
              }
              loja.excluir(p.sku);
              toast('Produto excluído');
              onPronto();
            }}
          >
            {apagar ? 'Confirmar: excluir para sempre' : 'Excluir produto'}
          </button>
        </div>
      )}
    </form>
  );
}

function Reajuste({ cats, onPronto, toast }: { cats: string[]; onPronto: () => void; toast: Aviso }) {
  const S = useLoja();
  const [cat, setCat] = useState('');
  const [pct, setPct] = useState('5');
  const k = parseFloat(pct.replace(',', '.')),
    ok = k > -100 && k <= 500;
  const alvo = S.p.filter((p) => p.preco && (!cat || p.cat === cat)),
    ex = alvo[0];
  return (
    <form
      id="cb-freaj"
      className="grid gap-3.5"
      onSubmit={(e) => {
        e.preventDefault();
        if (!ok) return;
        toast(`${plural(loja.reajustar(cat, k), 'preço mudou', 'preços mudaram')}`);
        onPronto();
      }}
    >
      <Field label="Categoria">
        <select id="r-cat" className={INPUT} value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="">Todas</option>
          {cats.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </Field>
      <Field
        label="Mudança em %"
        hint="Use -10 para baixar 10%"
        err={ok ? null : 'Digite uma porcentagem válida.'}
      >
        <input
          id="r-pct"
          inputMode="decimal"
          className={INPUT}
          value={pct}
          onChange={(e) => setPct(e.target.value)}
        />
      </Field>
      {ok && ex && (
        <p className="cb-well rounded-[14px] p-3.5 text-[13px]">
          {plural(alvo.length, 'produto muda', 'produtos mudam')}. {ex.nome}: {money2(ex.preco / 100)} para{' '}
          {money2(Math.round((ex.preco * (100 + k)) / 100) / 100)}.
        </p>
      )}
    </form>
  );
}

function ProductsView({ toast, filtroInicial }: { toast: Aviso; filtroInicial: string }) {
  const S = useLoja();
  const [f, setF] = useState<FiltroP>(
    FILTROS.some((x) => x.id === filtroInicial) ? (filtroInicial as FiltroP) : 'todos',
  );
  const [q, setQ] = useState('');
  const [aberto, setAberto] = useState<string | null>(null);
  const [reaj, setReaj] = useState(false);
  const fechar = useCallback(() => setAberto(null), []);
  const fecharReaj = useCallback(() => setReaj(false), []);
  const cadastro = loja.pode('produtos'),
    precos = loja.pode('precos'),
    estoque = loja.pode('estoque');
  const counts = Object.fromEntries(FILTROS.map((x) => [x.id, S.p.filter(x.f).length])) as Record<
    FiltroP,
    number
  >;
  const filtro = FILTROS.find((x) => x.id === f) ?? FILTROS[0]!;
  const lista = S.p.filter(
    (p) => filtro.f(p) && loja.norm(`${p.nome} ${p.marca} ${p.cat}`).includes(loja.norm(q.trim())),
  );
  const p = S.p.find((x) => x.sku === aberto) ?? null;
  const cats = [...new Set(S.p.map((x) => x.cat))].sort((a, b) => a.localeCompare(b));
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-3">
        <Filtro id="f-produtos" label="Mostrar" items={FILTROS} value={f} onChange={setF} counts={counts} />
        <div className="flex flex-wrap items-center gap-2.5">
          <Busca value={q} onChange={setQ} placeholder="Nome, cor ou categoria" />
          <div className="ml-auto flex flex-wrap gap-2 max-sm:ml-0 max-sm:w-full">
            {precos && (
              <button type="button" className="cb-btn max-sm:flex-1" onClick={() => setReaj(true)}>
                <Percent size={16} aria-hidden="true" />
                Reajustar
              </button>
            )}
            {cadastro && (
              <button type="button" className="cb-btn cb-btn-ink max-sm:flex-1" onClick={() => setAberto('')}>
                <Plus size={16} aria-hidden="true" />
                Novo produto
              </button>
            )}
          </div>
        </div>
      </div>
      <Tabela
        label="Produtos"
        cols={[
          ['Produto'],
          ['Cor', 'max-lg:hidden'],
          ['Preço', 'text-right'],
          ['Estoque'],
          ...(cadastro ? ([['No site']] as [string][]) : []),
          ...(cadastro || precos || estoque ? ([['', '']] as [string, string][]) : []),
        ]}
      >
        {lista.map((x) => (
          <tr
            key={x.sku}
            className="cb-row max-sm:!grid-cols-[auto_minmax(0,1fr)_auto] border-b border-[var(--cb-line)] last:border-b-0"
          >
            <td className={`${TD} max-sm:col-span-2`}>
              <span className="flex items-center gap-3">
                <Foto p={x} size={44} />
                <span>
                  <b className="block font-semibold">{x.nome}</b>
                  <small className="cb-faint text-xs">
                    {x.cat}
                    {x.grade && Object.keys(x.grade).length > 1 ? `, ${Object.keys(x.grade).join(' ')}` : ''}
                  </small>
                </span>
              </span>
            </td>
            <td className={`${TD} cb-muted max-lg:hidden`}>{x.marca || 'Várias'}</td>
            <td className={`${TD} text-right font-semibold`}>
              {x.preco ? money2(x.preco / 100) : 'Consultar'}
              {x.estimado && <small className="cb-faint block text-xs font-medium">estimado</small>}
            </td>
            <td className={TD}>
              <span className="flex items-center gap-2.5 max-sm:gap-1.5">
                <span className="cb-muted text-xs sm:hidden">Estoque</span>
                {estoque && (
                  <input
                    key={x.est}
                    type="number"
                    min={0}
                    defaultValue={x.est}
                    data-est={x.sku}
                    aria-label={`Estoque de ${x.nome}`}
                    className="cb-input !w-[76px] max-sm:!w-[60px] max-sm:!text-base"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') e.currentTarget.blur();
                    }}
                    onBlur={(e) => {
                      const n = Number(e.target.value);
                      if (e.target.value === '' || !Number.isInteger(n) || n < 0) {
                        e.target.value = String(x.est);
                        toast('Estoque inválido');
                      } else if (n !== x.est) {
                        loja.mudarEstoque(x.sku, n);
                        toast('Estoque atualizado');
                      }
                    }}
                  />
                )}
                <span className={estoque ? 'max-xl:hidden' : ''}>
                  <Estoque n={x.est} min={x.min} />
                </span>
              </span>
            </td>
            {cadastro && (
              <td className={`${TD} max-sm:flex max-sm:items-center max-sm:justify-end max-sm:gap-1.5`}>
                <span className="cb-muted text-xs sm:hidden">Site</span>
                <Switch
                  on={x.ativo}
                  label={`Mostrar ${x.nome} no site`}
                  onChange={(v) => {
                    loja.mudarVisivel(x.sku, v);
                    toast(v ? 'Produto visível' : 'Produto oculto');
                  }}
                />
              </td>
            )}
            {(cadastro || precos || estoque) && (
              <td className={`${TD} text-right max-sm:col-start-3`}>
                <button
                  type="button"
                  className="cb-btn cb-btn-sm"
                  aria-label={`Editar ${x.nome}`}
                  onClick={() => setAberto(x.sku)}
                >
                  Editar
                </button>
              </td>
            )}
          </tr>
        ))}
      </Tabela>
      {!lista.length && <p className="cb-muted text-center">Nenhum produto encontrado.</p>}
      <Sheet
        open={aberto !== null}
        onClose={fechar}
        title={aberto ? 'Editar produto' : 'Novo produto'}
        footer={
          <button type="submit" form="cb-fprod" className="cb-btn cb-btn-ink">
            Salvar produto
          </button>
        }
      >
        <ProdutoForm key={aberto ?? 'x'} p={p} cats={cats} onPronto={fechar} toast={toast} />
      </Sheet>
      <Sheet
        open={reaj}
        onClose={fecharReaj}
        title="Reajustar preços"
        footer={
          <button type="submit" form="cb-freaj" className="cb-btn cb-btn-ink">
            Aplicar reajuste
          </button>
        }
      >
        <Reajuste cats={cats} onPronto={fecharReaj} toast={toast} />
      </Sheet>
    </div>
  );
}

function ImportView({ toast }: { toast: Aviso }) {
  const [txt, setTxt] = useState(() => loja.csv());
  const [erro, setErro] = useState('');
  const aplicar = () => {
    const r = loja.importar(txt);
    setErro(r.erro ?? '');
    if (r.ok) {
      toast(r.ok);
      setTxt(loja.csv());
    }
  };
  return (
    <SetCard
      i={0}
      title="Atualizar catálogo por planilha"
      sub="Código existente atualiza o produto. Sem código, cria outro. Aceita linhas coladas do Excel."
    >
      <Field label="Arquivo CSV">
        <input
          id="csvf"
          type="file"
          accept=".csv,text/csv"
          onChange={(e) => {
            e.target.files?.[0]?.text().then(setTxt, () => setErro('Não foi possível abrir o arquivo.'));
          }}
        />
      </Field>
      <Field label="Conteúdo">
        <textarea
          id="csvt"
          rows={15}
          spellCheck={false}
          className={`${INPUT} cb-scroll h-auto py-3 font-mono !text-[13px]`}
          value={txt}
          onChange={(e) => setTxt(e.target.value)}
        />
      </Field>
      {erro && (
        <p role="alert" id="csve" className="font-semibold text-[var(--cb-down)]">
          {erro}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="button" className="cb-btn cb-btn-ink" onClick={aplicar}>
          Aplicar planilha
        </button>
        <button
          type="button"
          className="cb-btn"
          onClick={() =>
            navigator.clipboard.writeText(txt).then(
              () => toast('Planilha copiada'),
              () => toast('O navegador bloqueou a cópia'),
            )
          }
        >
          <Copy size={16} aria-hidden="true" />
          Copiar
        </button>
      </div>
    </SetCard>
  );
}

function CustomersView({ onPedidos }: { onPedidos: (fone: string) => void }) {
  const S = useLoja();
  const [q, setQ] = useState('');
  const todos = clientes(S),
    volta = todos.filter((c) => c.pedidos > 1).length;
  const lista = todos.filter((c) => loja.norm(`${c.nome} ${c.fone}`).includes(loja.norm(q.trim())));
  const stats = [
    ['Clientes', num(todos.length), 'Agrupados por telefone'],
    [
      'Compraram de novo',
      `${Math.round((volta / Math.max(1, todos.length)) * 100)}%`,
      plural(volta, 'cliente', 'clientes'),
    ],
    [
      'Gasto médio',
      money(todos.reduce((a, c) => a + c.gasto, 0) / Math.max(1, todos.length)),
      'Por cliente, no total',
    ],
  ];
  return (
    <div className="flex flex-col gap-4">
      <Resumo stats={stats} />
      <div className="flex">
        <Busca value={q} onChange={setQ} placeholder="Nome ou telefone" />
      </div>
      <Tabela
        label="Clientes"
        cols={[
          ['Cliente'],
          ['Pedidos', 'text-right'],
          ['Total gasto', 'text-right'],
          ['Último pedido', 'max-sm:hidden'],
          ['', ''],
        ]}
      >
        {lista.map((c) => (
          <tr key={c.fone + c.nome} className="cb-row border-b border-[var(--cb-line)] last:border-b-0">
            <td className={TD}>
              <span className="flex items-center gap-2.5">
                <Avatar m={{ initials: initialsOf(c.nome), name: c.nome, hue: corDe(c.nome) }} size={32} />
                <span>
                  <b className="block font-semibold">{c.nome}</b>
                  <small className="cb-faint text-xs">{c.fone}</small>
                </span>
              </span>
            </td>
            <td className={`${TD} text-right max-sm:order-3 max-sm:text-left`}>
              {c.pedidos}
              <span className="cb-muted sm:hidden">
                {c.pedidos === 1 ? ' pedido' : ' pedidos'}, {relTime(c.ultimo)}
              </span>
            </td>
            <td className={`${TD} text-right font-semibold max-sm:order-2`}>{money2(c.gasto)}</td>
            <td className={`${TD} cb-muted max-sm:hidden`}>{relTime(c.ultimo)}</td>
            <td className={`${TD} text-right max-sm:order-4`}>
              <button type="button" className="cb-btn cb-btn-sm" onClick={() => onPedidos(c.fone)}>
                Ver pedidos
              </button>
            </td>
          </tr>
        ))}
      </Tabela>
    </div>
  );
}

export function Resumo({ stats }: { stats: (string | number | null)[][] }) {
  return (
    <section
      aria-label="Resumo"
      className={`grid grid-cols-2 gap-4 max-sm:gap-2.5 ${stats.length === 3 ? 'xl:grid-cols-3' : 'xl:grid-cols-4'}`}
    >
      {stats.map(([t, v, m, d], i) => (
        <Land
          key={t}
          as="div"
          i={i}
          className={`${i === 0 ? 'cb-tile cb-sky' : 'cb-pane'} grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-1.5 px-5 py-[18px] max-sm:p-4`}
        >
          <p className="cb-muted text-[12.5px] font-semibold">{t}</p>
          <p className="text-[26px] font-semibold leading-[1.1] tracking-[-0.025em] max-sm:text-[clamp(17px,5.4vw,22px)]">
            {v}
          </p>
          <p className="cb-faint flex flex-wrap items-center gap-1.5 text-[12.5px]">
            {typeof d === 'number' && <Delta v={d} />}
            {m}
          </p>
        </Land>
      ))}
    </section>
  );
}

type Periodo = '7' | '30' | '84';
function ReportsView({ onGo, toast }: { onGo: (v: View) => void; toast: Aviso }) {
  const S = useLoja();
  const [per, setPer] = useState<Periodo>('30');
  const [sel, setSel] = useState(-1);
  const r = relatorio(S, Number(per) as 7 | 30 | 84);
  const max = topoEixo(Math.max(...r.barras.map((b) => b.v))),
    semana = per === '84',
    pula = per === '30' ? 5 : semana ? 3 : 1;
  const nome = (b: { de: number; ate: number }) =>
    semana ? `${diaMes(b.de)} a ${diaMes(b.ate - 1)}` : diaMes(b.de);
  const b = r.barras[sel];
  const linhas = () => [
    ['Período', 'Pedidos', 'Faturamento'],
    ...r.barras.map((x) => [nome(x), x.q, money2(x.v)]),
    [],
    ['Produto', 'Unidades', 'Valor'],
    ...r.produtos.map((p) => [p.nome, p.un, money2(p.valor)]),
  ];
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <Segmented<Periodo>
          tabs
          label="Período"
          items={[
            { id: '7', label: '7 dias' },
            { id: '30', label: '30 dias' },
            { id: '84', label: '12 semanas' },
          ]}
          value={per}
          onChange={(v) => {
            setPer(v);
            setSel(-1);
          }}
        />
        <CopiarCsv linhas={linhas} toast={toast} />
      </div>
      <Resumo
        stats={[
          ['Faturamento', money(r.fat), 'vs período anterior', r.dFat],
          ['Pedidos pagos', num(r.ped), 'vs período anterior', r.dPed],
          ['Unidades vendidas', num(r.un), 'vs período anterior', r.dUn],
          [
            'Cancelamentos',
            `${(r.taxaCanc * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`,
            plural(r.canc, 'pedido', 'pedidos'),
            null,
          ],
        ]}
      />
      <div className="grid grid-cols-12 gap-4 max-sm:gap-3">
        <Painel i={1} titulo={semana ? 'Faturamento por semana' : 'Faturamento por dia'} className="">
          <p className="cb-muted mb-3 h-5 text-[13px]" aria-live="polite">
            {b
              ? `${nome(b)}: ${money2(b.v)}, ${plural(b.q, 'pedido', 'pedidos')}`
              : 'Passe o mouse ou toque numa barra.'}
          </p>
          <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 pb-7">
            <div
              className="cb-faint flex h-[200px] flex-col justify-between text-right text-[11px] [&>span]:leading-[0]"
              aria-hidden="true"
            >
              <span>{moneyK(max)}</span>
              <span>{moneyK(max / 2)}</span>
              <span>0</span>
            </div>
            <div
              className="relative flex h-[200px] gap-[2px] border-y border-[var(--cb-line-2)]"
              onPointerLeave={() => setSel(-1)}
            >
              <span
                className="absolute inset-x-0 top-1/2 border-t border-dashed border-[var(--cb-line-2)]"
                aria-hidden="true"
              />
              {r.barras.map((x, i) => (
                <button
                  key={x.de}
                  type="button"
                  aria-label={`${nome(x)}: ${money2(x.v)}, ${plural(x.q, 'pedido', 'pedidos')}`}
                  onPointerEnter={() => setSel(i)}
                  onFocus={() => setSel(i)}
                  onClick={() => setSel(i)}
                  className="relative flex flex-1 items-end justify-center focus-visible:outline-offset-[-2px]"
                >
                  <motion.i
                    key={per}
                    className={`block w-full max-w-9 origin-bottom rounded-t-[4px] bg-[var(--cb-primary)] transition-opacity ${sel >= 0 && sel !== i ? 'opacity-45' : ''}`}
                    style={{ height: `${(x.v / max) * 100}%` }}
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{ duration: 0.8, ease: EXPO, delay: i * 0.015 }}
                  />
                  {(r.barras.length - 1 - i) % pula === 0 && (
                    <span className="cb-faint absolute -bottom-6 whitespace-nowrap text-[11px]">
                      {diaMes(x.de)}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
          <details className="text-[13px]">
            <summary className="cb-muted cursor-pointer py-1 font-semibold">Ver em tabela</summary>
            <table className="mt-2 w-full max-w-[520px] text-left">
              <thead>
                <tr className="cb-muted">
                  <th className="py-1 font-semibold">Período</th>
                  <th className="font-semibold">Pedidos</th>
                  <th className="text-right font-semibold">Faturamento</th>
                </tr>
              </thead>
              <tbody>
                {r.barras.map((x) => (
                  <tr key={x.de} className="border-t border-[var(--cb-line)]">
                    <td className="py-1">{nome(x)}</td>
                    <td>{x.q}</td>
                    <td className="text-right">{money2(x.v)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </Painel>
        <Painel i={2} titulo="Produtos" dica="Valor vendido no período, sem frete." className="lg:col-span-7">
          <Barras
            itens={r.produtos.map((p) => [p.nome, p.valor, plural(p.un, 'unidade', 'unidades')])}
            f={money2}
          />
        </Painel>
        <div className="col-span-12 grid content-start gap-4 max-sm:gap-3 lg:col-span-5">
          <Painel i={3} titulo="Pagamento" className="">
            <Barras itens={r.pagamento} f={money2} />
          </Painel>
          <Painel
            i={4}
            titulo="Vendas por funcionário"
            dica="Quem mudou a situação do pedido por último."
            className=""
          >
            <Barras itens={r.equipe} f={money2} />
          </Painel>
          <Painel i={4} titulo="Recebimento" className="">
            <Barras itens={r.canais} f={money2} />
          </Painel>
        </div>
        <Painel i={5} titulo="Itens parados" dica="Com estoque, sem venda no período." className="">
          <ListaProdutos
            itens={r.parados}
            vazio="Todos os itens venderam."
            onAbrir={() => onGo('products')}
          />
        </Painel>
      </div>
    </div>
  );
}

function HistoryView() {
  const S = useLoja();
  return S.log.length ? (
    <Tabela label="Histórico de alterações" cols={[['Quando'], ['Quem'], ['O quê']]}>
      {S.log.map((l, i) => (
        <tr key={`${l.d}-${i}`} className="border-b border-[var(--cb-line)] last:border-b-0">
          <td className={`${TD} cb-muted max-sm:order-2`}>{quando(l.d)}</td>
          <td className={TD}>
            {l.nome} <span className="cb-faint">{l.id}</span>
          </td>
          <td className={`${TD} !whitespace-normal max-sm:order-3 max-sm:col-span-2`}>{l.t}</td>
        </tr>
      ))}
    </Tabela>
  ) : (
    <p className="cb-pane cb-muted p-10 text-center">Nenhuma alteração ainda.</p>
  );
}

function SettingsView({
  theme,
  palette,
  onTheme,
  toast,
}: {
  theme: CorbelTheme;
  palette: CorbelPalette;
  onTheme: (t: CorbelTheme, el?: HTMLElement | null) => void;
  toast: Aviso;
}) {
  const S = useLoja();
  const [erro, setErro] = useState('');
  const [zerar, setZerar] = useState(false);
  const [erroF, setErroF] = useState('');
  const salvarFrete = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget),
      v = (k: string) => String(f.get(k) ?? '').trim();
    const frete = {
      gratis: loja.cents(v('gratis')),
      local: loja.cents(v('local')),
      ajuste: Number(v('ajuste').replace(',', '.')),
      preparo: Number(v('preparo')),
    };
    if (
      !(frete.gratis >= 0) ||
      !(frete.local >= 0) ||
      !v('ajuste') ||
      !(frete.ajuste >= -90 && frete.ajuste <= 300) ||
      !Number.isInteger(frete.preparo) ||
      frete.preparo < 1
    ) {
      setErroF('Confira os valores do frete.');
      return;
    }
    setErroF('');
    loja.ajustar({ frete });
    toast('Frete salvo');
  };
  const salvarMeta = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const c = loja.cents(String(new FormData(e.currentTarget).get('meta')));
    if (!(c > 0)) {
      setErro('Informe um valor maior que zero.');
      return;
    }
    setErro('');
    loja.ajustar({ meta: c });
    toast('Meta salva');
  };
  return (
    <div className="grid gap-4 pb-2">
      {loja.pode('vendas') && (
        <SetCard i={0} title="Meta do mês" sub="Usada no medidor do dashboard.">
          <form onSubmit={salvarMeta} noValidate className="flex flex-wrap items-start gap-2.5">
            <Field label="Faturamento desejado (R$)" err={erro || null}>
              <input
                id="cb-meta"
                name="meta"
                inputMode="decimal"
                className={INPUT}
                defaultValue={reais(S.cfg.meta)}
              />
            </Field>
            <button type="submit" className="cb-btn cb-btn-ink mt-[25px]">
              Salvar meta
            </button>
          </form>
        </SetCard>
      )}
      {loja.pode('precos') && (
        <SetCard i={1} title="Frete" sub="Usado na calculadora e na compra.">
          <form onSubmit={salvarFrete} noValidate className="grid gap-3.5">
            <div className="grid gap-3.5 sm:grid-cols-2">
              <Field label="PAC grátis acima de (R$)">
                <input
                  id="f-gratis"
                  name="gratis"
                  inputMode="decimal"
                  className={INPUT}
                  defaultValue={reais(S.cfg.frete.gratis)}
                />
              </Field>
              <Field label="Motoboy em Divinópolis (R$)">
                <input
                  id="f-local"
                  name="local"
                  inputMode="decimal"
                  className={INPUT}
                  defaultValue={reais(S.cfg.frete.local)}
                />
              </Field>
              <Field label="Ajuste do PAC e SEDEX (%)" hint="Use 10 para subir 10%">
                <input
                  id="f-ajuste"
                  name="ajuste"
                  inputMode="decimal"
                  className={INPUT}
                  defaultValue={String(S.cfg.frete.ajuste)}
                />
              </Field>
              <Field label="Dias para preparar">
                <input
                  id="f-preparo"
                  name="preparo"
                  type="number"
                  min={1}
                  max={30}
                  className={INPUT}
                  defaultValue={S.cfg.frete.preparo}
                />
              </Field>
            </div>
            {erroF && (
              <p role="alert" className="font-semibold text-[var(--cb-down)]">
                {erroF}
              </p>
            )}
            <button type="submit" className="cb-btn cb-btn-ink justify-self-start">
              Salvar frete
            </button>
          </form>
        </SetCard>
      )}
      <SetCard i={1} title="Aparência" sub="Vale neste navegador.">
        <Row title="Tema" desc="Claro ou escuro.">
          <Segmented<CorbelTheme>
            items={[
              { id: 'light', label: 'Claro' },
              { id: 'dark', label: 'Escuro' },
            ]}
            value={theme}
            label="Tema"
            onChange={(t) =>
              onTheme(t, document.activeElement instanceof HTMLElement ? document.activeElement : null)
            }
          />
        </Row>
        <div className="border-t border-[var(--cb-line)] pt-4">
          <Row id="cb-set-pal" title="Cores" desc="Paleta do painel.">
            <PalettePicker value={palette} onChange={(p) => loja.ajustar({ paleta: p })} />
          </Row>
        </div>
      </SetCard>
      <SetCard i={2} title="Minha senha" sub="Vale para o seu acesso.">
        <TrocaSenha toast={toast} />
      </SetCard>
      {loja.pode('equipe') && (
        <SetCard
          i={3}
          title="Dados de teste"
          sub="Apaga pedidos, produtos e funcionários deste navegador e recria os exemplos."
        >
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="cb-btn"
              onClick={() => {
                if (!zerar) {
                  setZerar(true);
                  return;
                }
                loja.restaurar();
                setZerar(false);
                toast('Dados restaurados');
              }}
            >
              {zerar ? 'Confirmar: apagar e recriar' : 'Restaurar dados'}
            </button>
            {zerar && (
              <button type="button" className="cb-btn cb-btn-ghost" onClick={() => setZerar(false)}>
                Manter como está
              </button>
            )}
          </div>
        </SetCard>
      )}
    </div>
  );
}

export type View =
  | 'dashboard'
  | 'orders'
  | 'products'
  | 'stock'
  | 'import'
  | 'customers'
  | 'reports'
  | 'catalogs'
  | 'team'
  | 'history'
  | 'settings';
const PAGES: Record<View, { id: View; label: string; icon: LucideIcon }> = {
  dashboard: { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
  orders: { id: 'orders', label: 'Pedidos', icon: ShoppingCart },
  products: { id: 'products', label: 'Produtos', icon: Package },
  stock: { id: 'stock', label: 'Estoque', icon: Boxes },
  import: { id: 'import', label: 'Planilha', icon: FileSpreadsheet },
  customers: { id: 'customers', label: 'Clientes', icon: Users },
  reports: { id: 'reports', label: 'Relatórios', icon: ChartColumn },
  catalogs: { id: 'catalogs', label: 'Catálogos', icon: BookOpen },
  team: { id: 'team', label: 'Equipe', icon: UserCog },
  history: { id: 'history', label: 'Histórico', icon: History },
  settings: { id: 'settings', label: 'Configurações', icon: Settings },
};
const TABS: View[] = ['dashboard', 'orders', 'products', 'stock', 'customers', 'reports'];
const SUBS: Partial<Record<View, View[]>> = { products: ['products', 'catalogs', 'import'] };
const tabDe = (v: View): View | null =>
  v === 'import' || v === 'catalogs' ? 'products' : TABS.includes(v) ? v : null;

const PRECISA: Record<View, Perm[]> = {
  dashboard: ['vendas'],
  orders: ['pedidos'],
  products: ['estoque', 'precos', 'produtos'],
  stock: ['estoque'],
  catalogs: ['catalogos'],
  import: ['produtos'],
  customers: ['vendas'],
  reports: ['vendas'],
  team: ['equipe'],
  history: ['equipe'],
  settings: [],
};
const podeVer = (v: View) =>
  !PRECISA[v].length || (PRECISA[v].some(loja.pode) && (v !== 'import' || loja.pode('precos')));
const PHONE_MORE: { id: string; label: string; items: { id: View; sub?: boolean }[] }[] = [
  {
    id: 'primary',
    label: 'Loja',
    items: [
      { id: 'products' },
      { id: 'catalogs', sub: true },
      { id: 'import', sub: true },
      { id: 'stock' },
      { id: 'customers' },
      { id: 'reports' },
      { id: 'team' },
      { id: 'history' },
    ],
  },
  { id: 'tools', label: 'Painel', items: [{ id: 'settings' }] },
];

function MoreSheet({
  view,
  onGo,
  onClose,
  triggerRef,
}: {
  view: View;
  onGo: (v: View) => void;
  onClose: () => void;
  triggerRef: RefObject<HTMLButtonElement | null>;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => {
    onClose();
    triggerRef.current?.focus();
  }, [onClose, triggerRef]);
  useEffect(() => {
    (
      ref.current?.querySelector<HTMLElement>('[aria-current=page]') ??
      ref.current?.querySelector<HTMLElement>('[data-sheet-item]')
    )?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
        return;
      }
      if (e.key !== 'Tab' || !ref.current) return;
      const els = [...ref.current.querySelectorAll<HTMLElement>('button')];
      const first = els[0],
        last = els[els.length - 1];
      if (!first || !last) return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    const mq = window.matchMedia('(min-width: 1024px)');
    const wide = () => {
      if (mq.matches) onClose();
    };
    document.addEventListener('keydown', onKey);
    mq.addEventListener('change', wide);
    return () => {
      document.removeEventListener('keydown', onKey);
      mq.removeEventListener('change', wide);
    };
  }, [close, onClose]);
  return (
    <>
      <motion.button
        type="button"
        tabIndex={-1}
        aria-label="Fechar menu"
        onClick={close}
        className="fixed inset-0 z-[44] cursor-default bg-[rgba(10,16,20,.32)] backdrop-blur-[2px] lg:hidden"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      />
      <motion.div
        ref={ref}
        id="cb-more-sheet"
        role="dialog"
        aria-modal="true"
        aria-label="Mais páginas"
        className="cb-float cb-scroll fixed inset-x-3 bottom-[calc(max(12px,env(safe-area-inset-bottom))+68px)] z-[45] mx-auto max-h-[calc(100dvh-110px)] max-w-[380px] overflow-y-auto rounded-[24px] p-2 text-[var(--cb-text)] lg:hidden"
        initial={{ opacity: 0, y: 16, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 10, scale: 0.98, transition: { duration: 0.16 } }}
        transition={{ duration: 0.35, ease: BACK }}
        style={{ transformOrigin: 'bottom center' }}
      >
        <div className="flex items-center justify-between px-2.5 pb-0.5 pt-1">
          <p className="text-[15px] font-bold">Mais</p>
          <button
            type="button"
            onClick={close}
            aria-label="Fechar"
            className="cb-muted grid h-9 w-9 place-items-center rounded-full hover:bg-[var(--cb-well)] hover:text-[var(--cb-text)]"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        {PHONE_MORE.map((g) => ({ ...g, items: g.items.filter((x) => podeVer(x.id)) }))
          .filter((g) => g.items.length)
          .map((g) => (
            <nav key={g.id} aria-labelledby={`cb-more-${g.id}`} className="mt-0.5">
              <p
                id={`cb-more-${g.id}`}
                className="cb-faint px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-[0.06em]"
              >
                {g.label}
              </p>
              <ul className="m-0 grid list-none gap-0.5 p-0">
                {g.items.map(({ id, sub }) => {
                  const p = PAGES[id];
                  const on = id === view;
                  return (
                    <li key={id}>
                      <button
                        type="button"
                        data-sheet-item=""
                        aria-current={on ? 'page' : undefined}
                        onClick={() => {
                          onGo(id);
                          close();
                        }}
                        className={`flex h-11 w-full items-center gap-3 rounded-[14px] pr-3 text-left text-[14.5px] font-semibold transition-colors ${sub ? 'pl-9' : 'pl-3'} ${on ? 'bg-[var(--cb-pill)] text-[var(--cb-on-pill)]' : 'hover:bg-[var(--cb-well)]'}`}
                      >
                        <p.icon size={sub ? 16 : 18} aria-hidden="true" className={on ? '' : 'cb-muted'} />
                        {p.label}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>
          ))}
      </motion.div>
    </>
  );
}

export default function PainelDaLoja() {
  const S = useLoja();
  return S.eu && !S.eu.trocar ? <CorbelDashboard key={S.eu.id} /> : <Entrar />;
}

function CorbelDashboard() {
  const S = useLoja();
  const vendas = loja.pode('vendas');
  const theme: CorbelTheme = S.cfg.tema;
  const palette = PALETTE_OPTS.find((p) => p.id === S.cfg.paleta)?.id ?? 'sereia';
  const reduce = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const [pedida, setView] = useState<View>('dashboard');
  const tabs = TABS.filter(podeVer);

  const view: View = podeVer(pedida) ? pedida : (tabs[0] ?? 'settings');
  const [busca, setBusca] = useState('');
  const [openOrder, setOpenOrder] = useState<number | null>(null);
  const [bell, setBell] = useState(false);
  const [toasts, setToasts] = useState<{ id: number; text: string }[]>([]);
  const [moreSheet, setMoreSheet] = useState(false);
  const sheetBtnRef = useRef<HTMLButtonElement | null>(null);
  const closeSheet = useCallback(() => setMoreSheet(false), []);
  const closeOrder = useCallback(() => setOpenOrder(null), []);
  const orders = S.o.map(paraPainel);

  const toast = useCallback((text: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t.slice(-2), { id, text }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2800);
  }, []);
  const go = useCallback((v: View, q = '') => {
    setBusca(q);
    setView(v);
    setBell(false);
    mainRef.current?.scrollTo({ top: 0 });
    if (window.matchMedia('(max-width: 1023.98px)').matches) window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const setThemeTo = (next: CorbelTheme, btn?: HTMLElement | null) => {
    if (next === theme) return;
    const flip = () => {
      if (rootRef.current) rootRef.current.dataset.theme = next;
      loja.ajustar({ tema: next });
    };
    if (!document.startViewTransition || reduce || !btn) {
      flip();
      return;
    }
    const r = btn.getBoundingClientRect(),
      x = r.left + r.width / 2,
      y = r.top + r.height / 2;
    const end = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    document
      .startViewTransition(flip)
      .ready.then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
          {
            duration: 620,
            easing: 'cubic-bezier(.65,0,.35,1)',
            pseudoElement: '::view-transition-new(root)',
          },
        );
      })
      .catch(() => {});
  };
  const mudar = (o: Order, s: OrderStatus) => {
    loja.mudarPedido(o.n, STATUS_LABEL[s]);
    toast(`Pedido ${o.id}: ${STATUS_LABEL[s].toLowerCase()}`);
  };

  useEffect(() => {
    if (!bell) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setBell(false);
    };
    const onDown = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest('[data-cb-bell]')) setBell(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onDown);
    };
  }, [bell]);

  const avisos: { id: string; icon: LucideIcon; text: string; sub: string; abrir: () => void }[] = [
    ...(!podeVer('orders') ? [] : orders)
      .filter((o) => o.status === 'pending' || o.status === 'paid')
      .slice(0, 5)
      .map((o) => ({
        id: `p${o.n}-${o.status}`,
        icon: ShoppingCart,
        text: `Pedido ${o.id} de ${o.customer}`,
        sub: `${STATUS_LABEL[o.status]}, ${relTime(o.placed)}`,
        abrir: () => {
          go('orders');
          setOpenOrder(o.n);
        },
      })),
    ...(podeVer('products')
      ? S.p
          .filter((p) => p.ativo && p.est < 1)
          .slice(0, 4)
          .map((p) => ({
            id: `e${p.sku}`,
            icon: TriangleAlert,
            text: `${p.nome} acabou`,
            sub: 'Repor estoque',
            abrir: () => go('stock', 'repor'),
          }))
      : []),
  ];
  const novos = avisos.filter((n) => !S.lidas.includes(n.id));
  const openOrders = orders.filter(isOpen).length;
  const curTab = tabDe(view),
    subsTodas = curTab ? SUBS[curTab]?.filter(podeVer) : undefined,
    subs = subsTodas && subsTodas.length > 1 ? subsTodas : undefined;
  const inSheet = !['dashboard', 'orders'].includes(view);
  const irLoja = () => {
    location.hash = '#inicio';
  };
  const dockBtns: {
    id: string;
    label: string;
    icon: LucideIcon;
    onClick: (el: HTMLButtonElement) => void;
    current?: boolean;
    expanded?: boolean;
    className?: string;
  }[] = [
    ...(['team', 'history'] as View[])
      .filter(podeVer)
      .map((v) => ({
        id: v,
        label: PAGES[v].label,
        icon: PAGES[v].icon,
        onClick: () => go(v),
        current: view === v,
        className: 'max-lg:hidden',
      })),
    {
      id: 'settings',
      label: 'Configurações',
      icon: Settings,
      onClick: () => go('settings'),
      current: view === 'settings',
      className: 'max-lg:hidden',
    },
    { id: 'loja', label: 'Ver site', icon: Store, onClick: irLoja },
    {
      id: 'more',
      label: 'Mais páginas',
      icon: MoreHorizontal,
      onClick: () => {
        setBell(false);
        setMoreSheet((o) => !o);
      },
      expanded: moreSheet,
      className: 'lg:hidden',
    },
    { id: 'bell', label: 'Avisos', icon: Bell, onClick: () => setBell((b) => !b), expanded: bell },
    {
      id: 'theme',
      label: theme === 'dark' ? 'Usar tema claro' : 'Usar tema escuro',
      icon: theme === 'dark' ? Sun : Moon,
      onClick: (el) => setThemeTo(theme === 'dark' ? 'light' : 'dark', el),
    },
  ];
  const badge =
    'absolute right-px top-0.5 h-[18px] min-w-[18px] rounded-full bg-[var(--cb-coral)] px-[5px] text-center text-[11px] font-bold leading-[18px] text-[#14202a]';

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={rootRef}
        data-theme={theme}
        data-palette={palette}
        className="cb relative isolate min-h-[100dvh] w-full min-w-0 overflow-x-clip lg:h-[100dvh] lg:overflow-hidden"
      >
        <style>{STYLE}</style>
        <div
          className="cb-mesh pointer-events-none fixed inset-0 -z-10 overflow-hidden lg:absolute"
          aria-hidden="true"
        >
          <i />
          <i />
          <i />
        </div>
        <div className="relative mx-auto flex w-full max-w-[100rem] flex-col lg:h-full">
          <div className="fixed inset-x-0 bottom-[max(12px,env(safe-area-inset-bottom))] z-40 flex justify-center lg:absolute lg:inset-x-auto lg:bottom-0 lg:left-5 lg:top-0 lg:items-center">
            <motion.nav
              aria-label="Ferramentas"
              data-cb-bell=""
              className="relative flex gap-1 rounded-full bg-[var(--cb-dock)] p-1.5 text-[var(--cb-on-dock)] shadow-[0_20px_40px_-18px_rgba(10,20,30,.5)] max-lg:max-w-[calc(100vw-16px)] lg:flex-col lg:p-2 [.cb[data-theme=dark]_&]:shadow-[inset_0_0_0_1px_var(--cb-line),0_20px_40px_-18px_rgba(0,0,0,.6)] [.cb[data-theme=dark]_&]:backdrop-blur-[18px]"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, ease: EXPO, delay: 0.1 }}
            >
              {vendas && (
                <button
                  type="button"
                  onClick={() => go('dashboard')}
                  aria-current={view === 'dashboard' ? 'page' : undefined}
                  aria-label="Dashboard"
                  className="cb-dock-btn lg:hidden"
                >
                  <LayoutGrid size={18} aria-hidden="true" />
                </button>
              )}
              {podeVer('orders') && (
                <button
                  type="button"
                  onClick={() => go('orders')}
                  aria-current={view === 'orders' ? 'page' : undefined}
                  aria-label={`Pedidos, ${openOrders} em aberto`}
                  className="cb-dock-btn lg:hidden"
                >
                  <ShoppingCart size={18} aria-hidden="true" />
                  {openOrders > 0 && <span className={badge}>{openOrders}</span>}
                </button>
              )}
              {dockBtns.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  ref={b.id === 'more' ? sheetBtnRef : undefined}
                  onClick={(e) => b.onClick(e.currentTarget)}
                  aria-label={b.id === 'bell' && novos.length ? `Avisos, ${novos.length} novos` : b.label}
                  aria-current={b.current ? 'page' : undefined}
                  aria-expanded={b.expanded}
                  aria-haspopup={b.id === 'bell' || b.id === 'more' ? 'dialog' : undefined}
                  data-on={b.id === 'more' && inSheet ? 'true' : undefined}
                  className={`cb-dock-btn ${b.className ?? ''}`}
                >
                  <b.icon size={18} aria-hidden="true" />
                  {b.id === 'bell' && novos.length > 0 && (
                    <span
                      className="absolute right-[11px] top-[10px] h-2 w-2 rounded-full bg-[var(--cb-down)] shadow-[0_0_0_2px_var(--cb-dock)]"
                      aria-hidden="true"
                    />
                  )}
                  <span className="cb-tipr">{b.label}</span>
                </button>
              ))}
              <AnimatePresence>
                {bell && (
                  <div className="absolute bottom-[calc(100%+10px)] left-1/2 w-[min(360px,calc(100vw-24px))] -translate-x-1/2 lg:bottom-auto lg:left-[calc(100%+14px)] lg:top-1/2 lg:translate-x-0 lg:-translate-y-1/2">
                    <motion.div
                      role="dialog"
                      aria-label="Avisos"
                      className="cb-float overflow-hidden rounded-[22px] text-[var(--cb-text)]"
                      initial={{ opacity: 0, scale: 0.95, y: 8 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.97, y: 4, transition: { duration: 0.15 } }}
                      transition={{ duration: 0.35, ease: BACK }}
                    >
                      <div className="flex items-center justify-between border-b border-[var(--cb-line)] px-4 py-3.5">
                        <b className="text-sm font-bold">Avisos</b>
                        <button
                          type="button"
                          className="text-[12.5px] font-semibold text-[var(--cb-primary-ink)] hover:underline"
                          onClick={() => loja.lerAvisos(avisos.map((n) => n.id))}
                        >
                          Marcar como lidos
                        </button>
                      </div>
                      <ul className="m-0 list-none p-0">
                        {avisos.map((n) => {
                          const on = !S.lidas.includes(n.id);
                          return (
                            <li key={n.id} className="border-b border-[var(--cb-line)] last:border-b-0">
                              <button
                                type="button"
                                onClick={() => {
                                  loja.lerAvisos([n.id]);
                                  n.abrir();
                                }}
                                className={`flex w-full gap-[11px] px-4 py-3 text-left transition-colors hover:bg-[var(--cb-well)] ${on ? 'bg-[var(--cb-primary-soft)]' : ''}`}
                              >
                                <span className="cb-well grid h-8 w-8 flex-none place-items-center rounded-full text-[var(--cb-primary)]">
                                  <n.icon size={16} aria-hidden="true" />
                                </span>
                                <span className="grid min-w-0 text-[13.5px]">
                                  {n.text}
                                  <small className="cb-faint text-xs">
                                    {n.sub}
                                    {on ? ' · novo' : ''}
                                  </small>
                                </span>
                              </button>
                            </li>
                          );
                        })}
                        {!avisos.length && <li className="cb-muted px-4 py-6 text-center">Nada pendente.</li>}
                      </ul>
                    </motion.div>
                  </div>
                )}
              </AnimatePresence>
            </motion.nav>
          </div>

          <motion.header
            className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3.5 px-4 pb-3 pt-4 sm:px-6 lg:grid-cols-[auto_1fr_auto] lg:gap-5 lg:pb-5 lg:pl-[104px] lg:pr-7 lg:pt-[22px]"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EXPO }}
          >
            <button
              type="button"
              onClick={() => go('dashboard')}
              className="inline-flex min-w-0 items-center gap-2.5 rounded-[14px] text-left"
              aria-label="Porto das Sereias: início do painel"
            >
              <Logo />
              <span className="grid min-w-0 leading-[1.2]">
                <b className="truncate text-[17px] font-bold tracking-[-0.02em] max-md:text-[15px]">
                  Porto das Sereias
                </b>
                <small className="cb-muted whitespace-nowrap text-xs">Protótipo, dados de teste</small>
              </span>
            </button>
            <div className="hidden min-w-0 justify-self-center lg:block">
              <PillTabs<View>
                variant="ink"
                label="Principal"
                value={curTab}
                onSelect={(v) => go(v)}
                items={tabs.map((id) => ({
                  id,
                  label: PAGES[id].label,
                  count: id === 'orders' ? openOrders : undefined,
                }))}
              />
            </div>
            <div className="flex items-center gap-2.5 justify-self-end">
              <span className="grid text-right leading-tight max-sm:hidden">
                <b className="text-[13px] font-semibold">{S.eu?.nome}</b>
                <small className="cb-muted text-xs">
                  {S.eu?.cargo}, ID {S.eu?.id}
                </small>
              </span>
              <button type="button" className="cb-btn cb-btn-sm" onClick={loja.sair}>
                <LogOut size={15} aria-hidden="true" />
                Sair
              </button>
            </div>
          </motion.header>

          <main
            ref={mainRef}
            className="cb-scroll min-w-0 flex-1 px-4 pb-[120px] sm:px-6 lg:overflow-y-auto lg:pb-10 lg:pl-[104px] lg:pr-7"
          >
            <div className="mb-5 flex min-h-12 flex-wrap items-center gap-x-[clamp(20px,2.4vw,36px)] gap-y-3 max-md:mb-4">
              <RiseTitle key={view} text={PAGES[view].label} />
              {subs && (
                <PillTabs<View>
                  variant="glass"
                  label="Nesta seção"
                  value={view}
                  onSelect={(v) => go(v)}
                  items={subs.map((id) => ({ id, label: id === 'products' ? 'Todos' : PAGES[id].label }))}
                />
              )}
              {podeVer('orders') && (
                <button
                  type="button"
                  onClick={() => go('orders')}
                  className="cb-pane ml-auto inline-flex h-[34px] items-center gap-[7px] !rounded-full pl-3 pr-[13px] text-[13.5px] font-semibold"
                >
                  <span
                    className="cb-ping relative h-[7px] w-[7px] rounded-full bg-[var(--cb-primary)] text-[var(--cb-primary)]"
                    aria-hidden="true"
                  />
                  <Odometer value={openOrders} />
                  <span className="sr-only">{openOrders}</span>
                  <span className="font-medium">em aberto</span>
                </button>
              )}
            </div>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={view + busca} exit={{ opacity: 0, y: -8, transition: { duration: 0.2 } }}>
                {view === 'dashboard' && <DashboardView onGo={go} toast={toast} />}
                {view === 'orders' && (
                  <OrdersView
                    orders={orders}
                    onOpen={(id) => setOpenOrder(Number(id.slice(1)))}
                    dono={vendas}
                    busca={busca}
                  />
                )}
                {view === 'products' && <ProductsView toast={toast} filtroInicial={busca} />}
                {view === 'stock' && <StockView toast={toast} filtroInicial={busca} />}
                {view === 'catalogs' && <CatalogsView toast={toast} />}
                {view === 'team' && <TeamView toast={toast} />}
                {view === 'import' && <ImportView toast={toast} />}
                {view === 'customers' && <CustomersView onPedidos={(f) => go('orders', f)} />}
                {view === 'reports' && <ReportsView onGo={go} toast={toast} />}
                {view === 'history' && <HistoryView />}
                {view === 'settings' && (
                  <SettingsView theme={theme} palette={palette} onTheme={setThemeTo} toast={toast} />
                )}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>

        <AnimatePresence>
          {moreSheet && (
            <MoreSheet view={view} onGo={(v) => go(v)} onClose={closeSheet} triggerRef={sheetBtnRef} />
          )}
        </AnimatePresence>
        <OrderSheet
          order={orders.find((o) => o.n === openOrder) ?? null}
          onClose={closeOrder}
          onStatus={mudar}
        />

        <div
          className="pointer-events-none fixed inset-x-3 bottom-[92px] z-[90] grid justify-items-center gap-2 lg:bottom-[18px]"
          role="status"
          aria-live="polite"
        >
          <AnimatePresence>
            {toasts.map((t) => (
              <motion.div
                key={t.id}
                layout
                className="pointer-events-auto flex max-w-[min(400px,calc(100vw-36px))] items-center gap-2.5 rounded-full bg-[var(--cb-pill)] py-2.5 pl-2.5 pr-4 text-[13.5px] font-semibold text-[var(--cb-on-pill)] shadow-[var(--cb-shadow-pop)]"
                initial={{ opacity: 0, y: 16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.98, transition: { duration: 0.2 } }}
                transition={{ duration: 0.45, ease: BACK }}
              >
                <span className="grid h-[26px] w-[26px] flex-none place-items-center rounded-full bg-[var(--cb-mint)] text-[#14202a]">
                  <Check size={14} strokeWidth={2.4} aria-hidden="true" />
                </span>
                {t.text}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </MotionConfig>
  );
}
