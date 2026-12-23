import { Link } from 'react-router-dom';
import type { ContribuicaoResponse } from '../../../domain/models/financeiro';
import { Badge } from '../comum/Badge';

/** Quem contribuiu: membro (com link), pessoa avulsa ou anônimo. */
export function Contribuinte({ c, link = true }: { c: Pick<ContribuicaoResponse, 'membroId' | 'membroNome' | 'nomeContribuinte' | 'anonima'>; link?: boolean }) {
  if (c.membroId && c.membroNome) {
    return link ? <Link to={`/membros/${c.membroId}`} onClick={e => e.stopPropagation()}>{c.membroNome}</Link> : <>{c.membroNome}</>;
  }
  if (c.nomeContribuinte) return <>{c.nomeContribuinte} <span className="cell-sub">(não membro)</span></>;
  return <span className="muted">Anônimo</span>;
}

export function BadgeStatusContribuicao({ status }: { status: ContribuicaoResponse['status'] }) {
  return status === 'Estornada' ? <Badge tom="danger" ponto>Estornada</Badge> : <Badge tom="success" ponto>Confirmada</Badge>;
}
