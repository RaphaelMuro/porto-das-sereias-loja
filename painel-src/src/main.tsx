import { createRoot } from 'react-dom/client';
import './painel.css';
import Painel from './corbel.tsx';
import { compra, iniciar } from './dados.js';

declare global {
  const EM: {
    painel: (abre: boolean) => void;
    compra: object;
    iniciar: () => void;
    foto: (img: string) => string;
  };
}

const raiz = createRoot(document.getElementById('painel')!);

EM.compra = compra;
EM.iniciar = iniciar;
EM.painel = (abre) => raiz.render(abre ? <Painel /> : null);
