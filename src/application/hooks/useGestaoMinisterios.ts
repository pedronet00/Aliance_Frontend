import { useCallback } from 'react';
import type { Id } from '../../domain/models/common';
import { membroService } from '../../infrastructure/api/membroService';
import { useAuth } from '../contexts/AuthContext';
import { useFetch } from './useFetch';

/**
 * Quais ministérios o usuário pode gerenciar: a gestão, todos; o líder, só os que lidera
 * (vem do cadastro de membro vinculado). Serve para esconder ações: quem barra é a API.
 */
export function useGestaoMinisterios() {
  const { pode, usuario } = useAuth();
  const gestao = pode('Gestao');
  const membroId = usuario?.membroId;
  const carregar = useCallback(() => membroService.obter(membroId!), [membroId]);
  const { data, carregando } = useFetch(!gestao && pode('Ministerios') && membroId ? carregar : null);
  const liderados = (data?.ministerios ?? []).filter(m => m.ehLider).map(m => m.ministerioId);

  return {
    gestao,
    carregando,
    podeGerenciar: (ministerioId: Id) => gestao || liderados.includes(ministerioId),
    gerenciaAlgum: gestao || liderados.length > 0,
  };
}
