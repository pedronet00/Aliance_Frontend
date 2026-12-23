import { useCallback } from 'react';
import { ministerioService } from '../../infrastructure/api/ministerioService';
import { useAuth } from '../contexts/AuthContext';
import { useFetch } from './useFetch';
import { useGestaoMinisterios } from './useGestaoMinisterios';

/** Músicas e repertório: a gestão ou quem lidera algum ministério de louvor ativo (a API valida). */
export function usePodeLouvor() {
  const { pode } = useAuth();
  const { gestao, podeGerenciar, carregando } = useGestaoMinisterios();
  const carregar = useCallback(() => ministerioService.listar(), []);
  const { data, carregando: carregandoLista } = useFetch(!gestao && pode('Ministerios') ? carregar : null);
  return {
    podeLouvor: gestao || (data ?? []).some(m => m.ehLouvor && podeGerenciar(m.id)),
    carregando: carregando || carregandoLista,
  };
}
