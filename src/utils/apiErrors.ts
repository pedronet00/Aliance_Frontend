import toast from 'react-hot-toast';
import { ApiError } from '../infrastructure/api/apiClient';

/** Mensagem do erro (a primeira da API, se houver) ou o texto padrão. */
export const errorMessage = (err: unknown, fallback: string) =>
  err instanceof Error && err.message ? err.message : fallback;

/** Código do primeiro erro da API (ex.: "CONFLICT"), ou null. */
export const errorCode = (err: unknown): string | null => (err instanceof ApiError ? err.code : null);

export type ErrosDeCampo = Record<string, string>;

/**
 * Normaliza o `target` da API para o nome do campo no formulário:
 * "$.endereco.cep" / "Endereco.Cep" / "request.Valor" → "endereco.cep" / "valor".
 */
export function normalizarCampo(target: string): string {
  return target
    .replace(/^\$\.?/, '')
    .replace(/^request\.?/i, '')
    .split('.')
    .filter(Boolean)
    .map(parte => parte.charAt(0).toLowerCase() + parte.slice(1))
    .join('.');
}

/** Separa os erros que têm campo (para mostrar junto ao input) dos gerais (para o toast). */
export function separarErros(err: unknown): { campos: ErrosDeCampo; gerais: string[] } {
  if (!(err instanceof ApiError)) return { campos: {}, gerais: [errorMessage(err, 'Ocorreu um erro inesperado.')] };
  const campos: ErrosDeCampo = {};
  const gerais: string[] = [];
  for (const e of err.errors) {
    const campo = e.target ? normalizarCampo(e.target) : '';
    if (campo) campos[campo] ??= e.message;
    else gerais.push(e.message);
  }
  return { campos, gerais };
}

/**
 * Trata o erro de uma ação: erros com `target` vão para os campos (se houver onde mostrar),
 * o resto vira toast. Devolve os erros de campo encontrados.
 */
export function tratarErro(err: unknown, fallback: string, definirCampos?: (erros: ErrosDeCampo) => void): ErrosDeCampo {
  const { campos, gerais } = separarErros(err);
  const temCampos = Object.keys(campos).length > 0;
  if (temCampos && definirCampos) {
    definirCampos(campos);
    toast.error(gerais[0] ?? 'Revise os campos destacados.', { id: 'revise-campos' });
  } else {
    const mensagem = gerais[0] ?? Object.values(campos)[0] ?? fallback;
    toast.error(mensagem || fallback);
  }
  return campos;
}
