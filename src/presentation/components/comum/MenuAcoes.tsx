import { ChevronDown, MoreHorizontal } from 'lucide-react';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import './MenuAcoes.css';

export interface ItemAcao {
  rotulo: string;
  icone?: ReactNode;
  onClick: () => void;
  perigo?: boolean;
  oculto?: boolean;
  desabilitado?: boolean;
}

/** Botão que abre uma lista de ações (navegável por teclado). */
export function MenuAcoes({ itens, rotulo = 'Ações', compacto }: { itens: ItemAcao[]; rotulo?: string; compacto?: boolean }) {
  const [aberto, setAberto] = useState(false);
  const raiz = useRef<HTMLDivElement>(null);
  const botao = useRef<HTMLButtonElement>(null);
  const idMenu = useId();
  const visiveis = itens.filter(i => !i.oculto);

  useEffect(() => {
    if (!aberto) return;
    raiz.current?.querySelector<HTMLButtonElement>('[role=menuitem]:not(:disabled)')?.focus();
    const fora = (e: MouseEvent) => { if (!raiz.current?.contains(e.target as Node)) setAberto(false); };
    document.addEventListener('mousedown', fora);
    return () => document.removeEventListener('mousedown', fora);
  }, [aberto]);

  if (visiveis.length === 0) return null;

  const aoTeclar = (e: React.KeyboardEvent) => {
    const botoes = Array.from(raiz.current?.querySelectorAll<HTMLButtonElement>('[role=menuitem]:not(:disabled)') ?? []);
    const i = botoes.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); botoes[(i + 1) % botoes.length]?.focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); botoes[(i - 1 + botoes.length) % botoes.length]?.focus(); }
    if (e.key === 'Escape') { e.stopPropagation(); setAberto(false); botao.current?.focus(); }
    if (e.key === 'Tab') setAberto(false);
  };

  return (
    <div className="menu-acoes" ref={raiz} onKeyDown={aoTeclar}>
      <button
        ref={botao} type="button" className={`btn btn-secondary ${compacto ? 'btn-sm btn-icon' : ''}`}
        aria-haspopup="menu" aria-expanded={aberto} aria-controls={aberto ? idMenu : undefined} aria-label={compacto ? rotulo : undefined}
        onClick={() => setAberto(a => !a)}
      >
        {compacto ? <MoreHorizontal size={17} /> : <>{rotulo} <ChevronDown size={16} /></>}
      </button>
      {aberto && (
        <div className="menu-acoes-lista animate-in" role="menu" id={idMenu}>
          {visiveis.map(item => (
            <button
              key={item.rotulo} type="button" role="menuitem" disabled={item.desabilitado}
              className={`menu-acoes-item ${item.perigo ? 'perigo' : ''}`}
              onClick={() => { setAberto(false); item.onClick(); }}
            >
              {item.icone}{item.rotulo}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
