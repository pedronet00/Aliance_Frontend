import { useCallback, useState } from 'react';

/** Estado de paginação; `reiniciar()` volta para a página 1 (ao mudar filtros). */
export function usePaginacao(tamanhoInicial = 30) {
  const [pagina, setPagina] = useState(1);
  const [tamanhoPagina, setTamanhoPagina] = useState(tamanhoInicial);
  const reiniciar = useCallback(() => setPagina(1), []);
  const mudarTamanho = useCallback((t: number) => { setTamanhoPagina(t); setPagina(1); }, []);
  return { pagina, tamanhoPagina, setPagina, mudarTamanho, reiniciar };
}
