import { endOfMonth, startOfMonth, startOfYear, subMonths } from 'date-fns';
import { formatarData, hojeIso, paraDataIso } from '../../../utils/formatters';

export interface Periodo { de: string; ate: string; }

export type AtalhoPeriodo = 'mes' | 'mesPassado' | 'ano' | 'anoPassado';

export const ROTULO_ATALHO: Record<AtalhoPeriodo, string> = {
  mes: 'Este mês', mesPassado: 'Mês passado', ano: 'Este ano', anoPassado: 'Ano passado',
};

export function periodoDoAtalho(atalho: AtalhoPeriodo, hoje = new Date()): Periodo {
  switch (atalho) {
    case 'mes': return { de: paraDataIso(startOfMonth(hoje)), ate: hojeIso() };
    case 'mesPassado': { const m = subMonths(hoje, 1); return { de: paraDataIso(startOfMonth(m)), ate: paraDataIso(endOfMonth(m)) }; }
    case 'ano': return { de: paraDataIso(startOfYear(hoje)), ate: hojeIso() };
    case 'anoPassado': { const a = hoje.getFullYear() - 1; return { de: `${a}-01-01`, ate: `${a}-12-31` }; }
  }
}

export function atalhoDoPeriodo(p: Periodo): AtalhoPeriodo | null {
  return (Object.keys(ROTULO_ATALHO) as AtalhoPeriodo[]).find(a => { const x = periodoDoAtalho(a); return x.de === p.de && x.ate === p.ate; }) ?? null;
}

export const descreverPeriodo = (p: Periodo) => {
  const atalho = atalhoDoPeriodo(p);
  return atalho ? ROTULO_ATALHO[atalho] : `${formatarData(p.de)} a ${formatarData(p.ate)}`;
};
