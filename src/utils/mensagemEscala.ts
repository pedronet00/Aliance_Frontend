import type { EscalaResponse } from '../domain/models/ministerio';
import { formatarDataExtenso, formatarHora } from './formatters';

/** Quem ainda serve: quem recusou não entra na mensagem. */
export const escalados = (e: EscalaResponse) => e.itens.filter(i => i.confirmacao !== 'Recusado');

/** Texto para colar no WhatsApp (asteriscos viram negrito). As escalas devem ser do mesmo culto ou evento. */
export function montarMensagemEscala(escalas: EscalaResponse[]): string {
  const comEquipe = escalas.filter(e => escalados(e).length > 0);
  if (comEquipe.length === 0) return '';
  const { evento, inicio, local } = comEquipe[0];
  const data = formatarDataExtenso(inicio);

  const cabecalho = [
    `*Escala: ${evento}*`,
    `📅 ${data.charAt(0).toUpperCase()}${data.slice(1)}, às ${formatarHora(inicio)}`,
    local && `📍 ${local}`,
  ].filter(Boolean).join('\n');

  const blocos = comEquipe.map(e => {
    const porFuncao = new Map<string, { funcao: string; nomes: string[] }>();
    for (const i of escalados(e)) {
      const grupo = porFuncao.get(i.funcaoId) ?? { funcao: i.funcao, nomes: [] };
      grupo.nomes.push(i.nome);
      porFuncao.set(i.funcaoId, grupo);
    }
    return [
      `*${e.ministerio}*`,
      ...[...porFuncao.values()].map(g => `${g.funcao}: ${g.nomes.join(', ')}`),
      e.observacoes?.trim() && `Obs.: ${e.observacoes.trim()}`,
    ].filter(Boolean).join('\n');
  });

  return [cabecalho, ...blocos, 'Se não puder servir, avise o líder do ministério o quanto antes. Deus abençoe!'].join('\n\n');
}
