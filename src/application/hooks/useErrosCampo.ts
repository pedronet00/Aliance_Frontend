import { useCallback, useState } from 'react';
import { tratarErro, type ErrosDeCampo } from '../../utils/apiErrors';

/** Erros por campo de um formulário, preenchidos a partir do `target` dos erros da API. */
export function useErrosCampo() {
  const [erros, setErros] = useState<ErrosDeCampo>({});

  const limpar = useCallback((campo?: string) => {
    setErros(atual => {
      if (!campo) return {};
      if (!(campo in atual)) return atual;
      const copia = { ...atual };
      delete copia[campo];
      return copia;
    });
  }, []);

  /** Mostra os erros da API: com campo no formulário, sem campo em toast. */
  const tratar = useCallback((err: unknown, fallback: string) => tratarErro(err, fallback, setErros), []);

  return { erros, setErros, limpar, tratar };
}
