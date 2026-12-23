import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import './EmptyState.css';

interface Props {
  icone: LucideIcon;
  titulo: string;
  /** Explique o próximo passo ("Cadastre uma programação semanal e use Gerar cultos"). */
  descricao?: ReactNode;
  acao?: ReactNode;
  compacto?: boolean;
}

export function EmptyState({ icone: Icone, titulo, descricao, acao, compacto }: Props) {
  return (
    <div className={`empty-state ${compacto ? 'compacto' : ''}`}>
      <div className="empty-state-icone" aria-hidden="true"><Icone size={compacto ? 20 : 26} /></div>
      <p className="empty-state-titulo">{titulo}</p>
      {descricao && <p className="empty-state-descricao">{descricao}</p>}
      {acao && <div className="empty-state-acao">{acao}</div>}
    </div>
  );
}
