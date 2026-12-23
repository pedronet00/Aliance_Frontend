import { ChevronLeft, ChevronRight } from 'lucide-react';
import { formatarNumero } from '../../../utils/formatters';
import './Paginacao.css';

interface Props {
  pagina: number;
  totalPaginas: number;
  total: number;
  tamanhoPagina: number;
  onPagina: (pagina: number) => void;
  onTamanho?: (tamanho: number) => void;
  rotuloItens?: [string, string];
}

export function Paginacao({ pagina, totalPaginas, total, tamanhoPagina, onPagina, onTamanho, rotuloItens = ['registro', 'registros'] }: Props) {
  if (total === 0) return null;
  const inicio = (pagina - 1) * tamanhoPagina + 1;
  const fim = Math.min(pagina * tamanhoPagina, total);
  return (
    <nav className="paginacao" aria-label="Paginação">
      <span className="paginacao-info">
        {formatarNumero(inicio)}–{formatarNumero(fim)} de {formatarNumero(total)} {total === 1 ? rotuloItens[0] : rotuloItens[1]}
      </span>
      <div className="paginacao-controles">
        {onTamanho && (
          <label className="paginacao-tamanho">
            <span>Por página</span>
            <select className="select" value={tamanhoPagina} onChange={e => onTamanho(Number(e.target.value))}>
              {[15, 30, 50, 100].map(n => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
        )}
        <button type="button" className="btn btn-secondary btn-sm btn-icon" onClick={() => onPagina(pagina - 1)} disabled={pagina <= 1} aria-label="Página anterior">
          <ChevronLeft size={16} />
        </button>
        <span className="paginacao-pagina" aria-current="page">Página {pagina} de {Math.max(totalPaginas, 1)}</span>
        <button type="button" className="btn btn-secondary btn-sm btn-icon" onClick={() => onPagina(pagina + 1)} disabled={pagina >= totalPaginas} aria-label="Próxima página">
          <ChevronRight size={16} />
        </button>
      </div>
    </nav>
  );
}
