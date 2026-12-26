import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { RodapeAgnus } from '../comum/RodapeAgnus';
import { AvisoModoIgreja } from './AvisoModoIgreja';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import './Layout.css';

const CHAVE_RECOLHIDA = '@Aliance:menuRecolhido';

export function Layout() {
  const [recolhida, setRecolhida] = useState(() => localStorage.getItem(CHAVE_RECOLHIDA) === 'true');
  const [aberta, setAberta] = useState(false);
  const { pathname } = useLocation();

  // Volta ao topo a cada troca de página.
  useEffect(() => { document.querySelector('.layout-conteudo')?.scrollTo(0, 0); window.scrollTo(0, 0); }, [pathname]);

  const alternarRecolhida = () => {
    setRecolhida(r => {
      localStorage.setItem(CHAVE_RECOLHIDA, String(!r));
      return !r;
    });
  };

  return (
    <div className={`layout ${recolhida ? 'menu-recolhido' : ''}`}>
      <a href="#conteudo" className="pular-conteudo">Pular para o conteúdo</a>
      <Sidebar recolhida={recolhida} aberta={aberta} onAlternarRecolhida={alternarRecolhida} onFechar={() => setAberta(false)} />
      {aberta && <div className="sidebar-fundo" onClick={() => setAberta(false)} aria-hidden="true" />}
      <div className="layout-principal">
        <AvisoModoIgreja />
        <Topbar onAbrirMenu={() => setAberta(true)} />
        <main id="conteudo" className="layout-conteudo" tabIndex={-1}>
          <Outlet />
        </main>
        <RodapeAgnus />
      </div>
    </div>
  );
}
