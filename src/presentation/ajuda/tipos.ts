import type { ReactNode } from 'react';

export interface SecaoAjuda { titulo: string; itens: ReactNode[]; }

/** Conteúdo do "?" de uma tela. Os textos ficam nesta pasta, um arquivo por módulo. */
export interface AjudaTela { titulo: string; resumo: string; secoes: SecaoAjuda[]; }

/** Monta a ajuda descartando o que o usuário não pode fazer (`podeX && ...`). */
export function montarAjuda(tela: string, resumo: string, secoes: (SecaoAjuda | false)[]): AjudaTela {
  return {
    titulo: `Como usar: ${tela}`,
    resumo,
    secoes: secoes.filter(s => s !== false).map(s => ({ ...s, itens: s.itens.filter(Boolean) })).filter(s => s.itens.length > 0),
  };
}
