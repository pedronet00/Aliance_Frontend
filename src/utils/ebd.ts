import { startOfWeek } from 'date-fns';
import { paraDataIso } from './formatters';

/** Domingo mais recente (hoje, se for domingo). */
export const ultimoDomingo = () => paraDataIso(startOfWeek(new Date()));

/** A partir de quantas faltas seguidas o aluno é destacado. */
export const FALTAS_ALERTA = 3;

export function descreverFaixa(min: number | null, max: number | null) {
  if (min != null && max != null) return min === max ? `${min} anos` : `${min} a ${max} anos`;
  if (min != null) return `A partir de ${min} anos`;
  if (max != null) return `Até ${max} anos`;
  return 'Todas as idades';
}
