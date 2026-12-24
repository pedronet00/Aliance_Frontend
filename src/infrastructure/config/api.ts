const PADRAO = import.meta.env.DEV ? 'http://localhost:5101/api/v1' : 'https://api.aliance.app.br/api/v1';

/** URL base da API. Pode ser trocada por `VITE_API_URL` (sem barra no fim). */
export const API_BASE_URL: string = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/+$/, '') || PADRAO;
