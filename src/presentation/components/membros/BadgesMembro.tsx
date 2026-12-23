import type { SituacaoMembro, StatusMembro } from '../../../domain/models/enums';
import { ROTULO_SITUACAO, ROTULO_STATUS_MEMBRO } from '../../../domain/models/rotulos';
import { Badge, type TomBadge } from '../comum/Badge';

const TOM_SITUACAO: Record<SituacaoMembro, TomBadge> = { Membro: 'brand', Congregado: 'neutro', Visitante: 'gold' };
const TOM_STATUS: Record<StatusMembro, TomBadge> = {
  Ativo: 'success', Inativo: 'neutro', EmDisciplina: 'gold', Transferido: 'neutro', Falecido: 'neutro', Desligado: 'danger',
};

export function BadgeSituacao({ situacao }: { situacao: SituacaoMembro }) {
  return <Badge tom={TOM_SITUACAO[situacao]}>{ROTULO_SITUACAO[situacao]}</Badge>;
}

export function BadgeStatusMembro({ status }: { status: StatusMembro }) {
  return <Badge tom={TOM_STATUS[status]} ponto>{ROTULO_STATUS_MEMBRO[status]}</Badge>;
}
