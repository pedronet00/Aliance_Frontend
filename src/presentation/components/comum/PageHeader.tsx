import { ChevronLeft } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { AjudaTela } from '../../ajuda/tipos';
import { BotaoAjuda } from './BotaoAjuda';

interface Props {
  titulo: ReactNode;
  descricao?: ReactNode;
  acoes?: ReactNode;
  voltar?: { para: string; rotulo: string };
  /** Mostra o "?" ao lado do título, com as instruções da tela. */
  ajuda?: AjudaTela;
}

export function PageHeader({ titulo, descricao, acoes, voltar, ajuda }: Props) {
  return (
    <header className="page-header">
      <div className="titulo">
        {voltar && <Link to={voltar.para} className="voltar"><ChevronLeft size={16} /> {voltar.rotulo}</Link>}
        {ajuda ? <div className="titulo-com-ajuda"><h1>{titulo}</h1><BotaoAjuda ajuda={ajuda} /></div> : <h1>{titulo}</h1>}
        {descricao && <p className="descricao">{descricao}</p>}
      </div>
      {acoes && <div className="acoes">{acoes}</div>}
    </header>
  );
}
