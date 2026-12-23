import { useCallback, useEffect, useState } from 'react';

interface Estado<T> {
  fonte: unknown;
  versao: number;
  data: T | undefined;
  erro: unknown;
}

/**
 * Carrega dados de uma função assíncrona. Passe a função memoizada (useCallback): quando ela muda,
 * recarrega. Com `null`, não carrega nada. Os dados anteriores ficam visíveis enquanto recarrega.
 */
export function useFetch<T>(carregar: (() => Promise<T>) | null) {
  const [versao, setVersao] = useState(0);
  const [estado, setEstado] = useState<Estado<T>>({ fonte: null, versao: -1, data: undefined, erro: undefined });

  useEffect(() => {
    if (!carregar) return;
    let ativo = true;
    carregar().then(
      data => { if (ativo) setEstado({ fonte: carregar, versao, data, erro: undefined }); },
      erro => { if (ativo) setEstado(s => ({ fonte: carregar, versao, data: s.data, erro })); },
    );
    return () => { ativo = false; };
  }, [carregar, versao]);

  const atual = estado.fonte === carregar && estado.versao === versao;
  const recarregar = useCallback(() => setVersao(v => v + 1), []);
  /** Atualiza os dados localmente (ex.: depois de uma ação que devolve o objeto atualizado). */
  const definirData = useCallback((valor: T | ((anterior: T | undefined) => T)) => {
    setEstado(s => ({ ...s, data: typeof valor === 'function' ? (valor as (a: T | undefined) => T)(s.data) : valor }));
  }, []);

  return {
    data: estado.data,
    erro: atual ? estado.erro : undefined,
    carregando: !!carregar && !atual,
    recarregar,
    definirData,
  };
}
