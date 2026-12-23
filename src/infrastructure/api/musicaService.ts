import ApiClient, { type Query } from './apiClient';
import type { DataIso, Id, PagedResult } from '../../domain/models/common';
import type { FiltroMusicas, MaisTocadaResponse, MusicaRequest, MusicaResponse, MusicaResumoResponse } from '../../domain/models/louvor';

export const musicaService = {
  listar: (filtro: FiltroMusicas) => ApiClient.get<PagedResult<MusicaResumoResponse>>('/musicas', { query: filtro as Query }),
  tags: (incluirInativas = false) => ApiClient.get<string[]>('/musicas/tags', { query: { incluirInativas } }),
  maisTocadas: (filtro: { de?: DataIso; ate?: DataIso; top?: number }) =>
    ApiClient.get<MaisTocadaResponse[]>('/musicas/mais-tocadas', { query: filtro }),
  obter: (id: Id) => ApiClient.get<MusicaResponse>(`/musicas/${id}`),
  criar: (dados: MusicaRequest) => ApiClient.post<MusicaResponse>('/musicas', dados),
  atualizar: (id: Id, dados: MusicaRequest) => ApiClient.put<MusicaResponse>(`/musicas/${id}`, dados),
  alterarStatus: (id: Id, ativo: boolean) => ApiClient.patch<boolean>(`/musicas/${id}/status`, { ativo }),
};
