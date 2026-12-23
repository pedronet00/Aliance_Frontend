import { ChevronLeft } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface Props {
  titulo: ReactNode;
  descricao?: ReactNode;
  acoes?: ReactNode;
  voltar?: { para: string; rotulo: string };
}

export function PageHeader({ titulo, descricao, acoes, voltar }: Props) {
  return (
    <header className="page-header">
      <div className="titulo">
        {voltar && <Link to={voltar.para} className="voltar"><ChevronLeft size={16} /> {voltar.rotulo}</Link>}
        <h1>{titulo}</h1>
        {descricao && <p className="descricao">{descricao}</p>}
      </div>
      {acoes && <div className="acoes">{acoes}</div>}
    </header>
  );
}
