import { ChevronsLeft, ChevronsRight, X } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../../application/contexts/AuthContext';
import logoClara from '../../../assets/brand/logo-horizontal-clara.png';
import simboloClaro from '../../../assets/brand/simbolo-claro.png';
import { MENU_IGREJA, MENU_SUPERADMIN, type GrupoMenu } from './navegacao';

interface Props {
  recolhida: boolean;
  aberta: boolean;
  onAlternarRecolhida: () => void;
  onFechar: () => void;
}

export function Sidebar({ recolhida, aberta, onAlternarRecolhida, onFechar }: Props) {
  const { pode, usuario, igrejaId, isSuperAdmin } = useAuth();

  const grupos: GrupoMenu[] = (igrejaId ? MENU_IGREJA : []).map(g => ({
    ...g,
    itens: g.itens.filter(i => (!i.policy || pode(i.policy)) && (!i.exigeMembro || !!usuario?.membroId)),
  })).filter(g => g.itens.length > 0);
  if (isSuperAdmin) grupos.push(...MENU_SUPERADMIN);

  return (
    <aside className={`sidebar ${recolhida ? 'recolhida' : ''} ${aberta ? 'aberta' : ''}`} aria-label="Menu principal">
      <div className="sidebar-topo">
        <img src={logoClara} alt="Aliance" className="sidebar-logo" />
        <img src={simboloClaro} alt="Aliance" className="sidebar-simbolo" />
        <button type="button" className="sidebar-fechar" onClick={onFechar} aria-label="Fechar menu"><X size={20} /></button>
      </div>

      <nav className="sidebar-nav">
        {grupos.map((grupo, gi) => (
          <div key={grupo.titulo ?? gi} className="sidebar-grupo">
            {grupo.titulo && <p className="sidebar-grupo-titulo">{grupo.titulo}</p>}
            <ul>
              {grupo.itens.map(item => (
                <li key={item.para}>
                  <NavLink
                    to={item.para}
                    end={item.exato}
                    className={({ isActive }) => `sidebar-link ${isActive ? 'ativo' : ''}`}
                    title={recolhida ? item.rotulo : undefined}
                    onClick={onFechar}
                  >
                    <item.icone size={19} aria-hidden="true" />
                    <span className="sidebar-rotulo">{item.rotulo}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <button type="button" className="sidebar-recolher" onClick={onAlternarRecolhida} aria-label={recolhida ? 'Expandir menu' : 'Recolher menu'} aria-expanded={!recolhida}>
        {recolhida ? <ChevronsRight size={18} /> : <><ChevronsLeft size={18} /><span className="sidebar-rotulo">Recolher menu</span></>}
      </button>
    </aside>
  );
}
