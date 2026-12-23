import { useCallback } from 'react';
import type { Id } from '../../domain/models/common';
import { membroService } from '../../infrastructure/api/membroService';
import { useAuth } from '../contexts/AuthContext';
import { useFetch } from './useFetch';

/** Classes da EBD em que o usuário registra a chamada: a gestão, todas; o professor, só as dele (a API valida). */
export function useMinhasClasses() {
  const { pode, usuario } = useAuth();
  const gestao = pode('Gestao');
  const membroId = usuario?.membroId;
  const carregar = useCallback(() => membroService.obter(membroId!), [membroId]);
  const { data } = useFetch(!gestao && membroId ? carregar : null);
  const minhas = (data?.classesEbd ?? []).filter(c => c.professor).map(c => c.classeId);
  return { gestao, podeChamada: (classeId: Id) => gestao || minhas.includes(classeId) };
}
