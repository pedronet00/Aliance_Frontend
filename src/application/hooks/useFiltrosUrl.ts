import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';

/**
 * Lê da URL, e não do último render: o `setSearchParams` do React Router não enfileira mudanças,
 * e duas seguidas (limpar e já escolher outro filtro) trariam de volta o valor antigo.
 */
const paramsDaUrl = () => new URLSearchParams(window.location.search);

/**
 * Filtros guardados na URL (link compartilhável, voltar do navegador preserva).
 * `definir` muda uma ou mais chaves; por padrão volta para a página 1.
 */
export function useFiltrosUrl() {
  const [params, setParams] = useSearchParams();
  const definir = useCallback((mudancas: Record<string, string | null | undefined>, manterPagina = false) => {
    setParams(() => {
      const novo = paramsDaUrl();
      for (const [k, v] of Object.entries(mudancas)) { if (v) novo.set(k, v); else novo.delete(k); }
      if (!manterPagina) novo.delete('pagina');
      return novo;
    }, { replace: true });
  }, [setParams]);
  const limpar = useCallback((manter: string[] = []) => {
    setParams(() => {
      const atual = paramsDaUrl();
      const novo = new URLSearchParams();
      for (const k of manter) { const v = atual.get(k); if (v) novo.set(k, v); }
      return novo;
    }, { replace: true });
  }, [setParams]);
  return { params, definir, limpar };
}
