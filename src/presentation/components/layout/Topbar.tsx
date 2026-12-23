import { Building2, ChevronDown, KeyRound, LogOut, Menu, Moon, Sun } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../application/contexts/AuthContext';
import { useTheme } from '../../../application/contexts/ThemeContext';
import { ROTULO_PERFIL } from '../../../domain/models/rotulos';
import { Avatar } from '../comum/Avatar';

export function Topbar({ onAbrirMenu }: { onAbrirMenu: () => void }) {
  const { usuario, perfis, logout, igrejaId, congregacaoFixa, isSuperAdmin } = useAuth();
  const { isDark, alternarTema } = useTheme();
  const navigate = useNavigate();
  const [menuAberto, setMenuAberto] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuAberto) return;
    const fora = (e: MouseEvent) => { if (!menuRef.current?.contains(e.target as Node)) setMenuAberto(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuAberto(false); };
    document.addEventListener('mousedown', fora);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', fora); document.removeEventListener('keydown', esc); };
  }, [menuAberto]);

  const sair = async () => {
    setMenuAberto(false);
    await logout();
    navigate('/entrar', { replace: true });
  };

  const rotuloTema = isDark ? 'Usar tema claro' : 'Usar tema escuro';

  return (
    <header className="topbar">
      <button type="button" className="btn btn-ghost btn-icon topbar-menu" onClick={onAbrirMenu} aria-label="Abrir menu">
        <Menu size={22} />
      </button>

      <div className="topbar-contexto">
        {igrejaId ? (
          <>
            <Building2 size={18} aria-hidden="true" className="topbar-contexto-icone" />
            <div className="topbar-contexto-texto">
              <span className="topbar-igreja">{usuario?.igrejaNome ?? 'Igreja'}</span>
              <span className="topbar-congregacao">{congregacaoFixa ? congregacaoFixa.nome : 'Todas as congregações'}</span>
            </div>
          </>
        ) : isSuperAdmin ? (
          <div className="topbar-contexto-texto">
            <span className="topbar-igreja">Equipe Aliance</span>
            <span className="topbar-congregacao">Nenhuma igreja selecionada</span>
          </div>
        ) : null}
      </div>

      <div className="topbar-acoes">
        <button type="button" className="btn btn-ghost btn-icon" onClick={alternarTema} aria-label={rotuloTema} title={rotuloTema}>
          {isDark ? <Sun size={19} /> : <Moon size={19} />}
        </button>

        <div className="usuario-menu" ref={menuRef}>
          <button type="button" className="usuario-botao" onClick={() => setMenuAberto(a => !a)} aria-haspopup="menu" aria-expanded={menuAberto}>
            <Avatar nome={usuario?.nome} tamanho={34} />
            <span className="usuario-textos">
              <span className="usuario-nome">{usuario?.nome}</span>
              <span className="usuario-perfil">{perfis.map(p => ROTULO_PERFIL[p]).join(', ')}</span>
            </span>
            <ChevronDown size={16} aria-hidden="true" />
          </button>
          {menuAberto && (
            <div className="usuario-dropdown animate-in" role="menu">
              <div className="usuario-dropdown-cabecalho">
                <strong>{usuario?.nome}</strong>
                <span>{usuario?.email}</span>
              </div>
              <Link to="/minha-conta" role="menuitem" className="usuario-dropdown-item" onClick={() => setMenuAberto(false)}>
                <KeyRound size={16} /> Alterar senha
              </Link>
              <button type="button" role="menuitem" className="usuario-dropdown-item perigo" onClick={sair}>
                <LogOut size={16} /> Sair
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
