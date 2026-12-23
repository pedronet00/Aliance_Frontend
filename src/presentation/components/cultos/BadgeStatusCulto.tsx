import type { StatusCulto } from '../../../domain/models/enums';
import { ROTULO_STATUS_CULTO } from '../../../domain/models/rotulos';
import { Badge } from '../comum/Badge';

const TOM: Record<StatusCulto, 'brand' | 'success' | 'danger'> = { Agendado: 'brand', Realizado: 'success', Cancelado: 'danger' };

export function BadgeStatusCulto({ status }: { status: StatusCulto }) {
  return <Badge tom={TOM[status]} ponto>{ROTULO_STATUS_CULTO[status]}</Badge>;
}

/** Marca de cor do tipo de culto (cor só identifica; o texto ao lado diz o nome). */
export function CorTipo({ cor, tamanho = 10 }: { cor: string | null; tamanho?: number }) {
  return <span aria-hidden="true" style={{ display: 'inline-block', width: tamanho, height: tamanho, borderRadius: 3, flexShrink: 0, background: cor ?? 'var(--chart-neutro)' }} />;
}
