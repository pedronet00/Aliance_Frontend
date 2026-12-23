import type { StatusConfirmacao, StatusCulto, StatusEscala } from '../../../domain/models/enums';
import type { EscalaResumoResponse } from '../../../domain/models/ministerio';
import { ROTULO_CONFIRMACAO, ROTULO_STATUS_ESCALA } from '../../../domain/models/rotulos';
import { Badge, type TomBadge } from '../comum/Badge';

const TOM_CONFIRMACAO: Record<StatusConfirmacao, TomBadge> = { Pendente: 'gold', Confirmado: 'success', Recusado: 'danger' };

/** Com o culto cancelado, é isso que importa: a situação da escala deixa de valer. */
export function BadgeStatusEscala({ status, cultoStatus }: { status: StatusEscala; cultoStatus?: StatusCulto | null }) {
  if (cultoStatus === 'Cancelado') return <Badge tom="danger" ponto>Culto cancelado</Badge>;
  return <Badge tom={status === 'Publicada' ? 'success' : 'neutro'} ponto>{ROTULO_STATUS_ESCALA[status]}</Badge>;
}

export function BadgeConfirmacao({ confirmacao }: { confirmacao: StatusConfirmacao }) {
  return <Badge tom={TOM_CONFIRMACAO[confirmacao]}>{ROTULO_CONFIRMACAO[confirmacao]}</Badge>;
}

/** Quantas pessoas responderam. Em rascunho ninguém foi avisado, então só mostra o tamanho da equipe. */
export function ResumoConfirmacoes({ escala: e }: { escala: EscalaResumoResponse }) {
  if (e.pessoas === 0) return <span className="muted">Ninguém escalado</span>;
  if (e.status === 'Rascunho') return <span>{e.pessoas} {e.pessoas === 1 ? 'pessoa' : 'pessoas'}</span>;
  return (
    <div className="escala-confirmacoes">
      <span>{e.confirmados} de {e.pessoas} {e.confirmados === 1 ? 'confirmou' : 'confirmaram'}</span>
      {e.pendentes > 0 && <Badge tom="gold">{e.pendentes} sem resposta</Badge>}
      {e.recusados > 0 && <Badge tom="danger">{e.recusados} {e.recusados === 1 ? 'recusa' : 'recusas'}</Badge>}
    </div>
  );
}
