import ApiClient, { type Query } from './apiClient';
import type { Id } from '../../domain/models/common';
import type {
  AtualizarEscalaRequest, AtualizarIntegranteRequest, AvisoEscala, CriarEscalaRequest, EscalaItemRequest, EscalaResponse, EscalaResumoResponse,
  FiltroEscalas, IntegranteRequest, MinhaEscalaResponse, MinisterioRequest, MinisterioResponse, MinisterioResumoResponse,
  EscalaDoMembroResponse, ResponderEscalaRequest,
} from '../../domain/models/ministerio';

export const ministerioService = {
  listar: (filtro: { congregacaoId?: Id; incluirInativos?: boolean } = {}) =>
    ApiClient.get<MinisterioResumoResponse[]>('/ministerios', { query: filtro }),
  obter: (id: Id) => ApiClient.get<MinisterioResponse>(`/ministerios/${id}`),
  criar: (dados: MinisterioRequest) => ApiClient.post<MinisterioResponse>('/ministerios', dados),
  atualizar: (id: Id, dados: MinisterioRequest) => ApiClient.put<MinisterioResponse>(`/ministerios/${id}`, dados),
  alterarStatus: (id: Id, ativo: boolean) => ApiClient.patch<boolean>(`/ministerios/${id}/status`, { ativo }),
  adicionarFuncao: (id: Id, nome: string) => ApiClient.post<MinisterioResponse>(`/ministerios/${id}/funcoes`, { nome }),
  removerFuncao: (id: Id, funcaoId: Id) => ApiClient.delete<MinisterioResponse>(`/ministerios/${id}/funcoes/${funcaoId}`),
  adicionarIntegrante: (id: Id, dados: IntegranteRequest) => ApiClient.post<MinisterioResponse>(`/ministerios/${id}/integrantes`, dados),
  atualizarIntegrante: (id: Id, integranteId: Id, dados: AtualizarIntegranteRequest) =>
    ApiClient.put<MinisterioResponse>(`/ministerios/${id}/integrantes/${integranteId}`, dados),
  removerIntegrante: (id: Id, integranteId: Id) => ApiClient.delete<MinisterioResponse>(`/ministerios/${id}/integrantes/${integranteId}`),
};

export const escalaService = {
  listar: (filtro: FiltroEscalas) => ApiClient.get<EscalaResumoResponse[]>('/escalas', { query: filtro as Query }),
  minhas: () => ApiClient.get<MinhaEscalaResponse[]>('/escalas/minhas'),
  responderMinha: (itemId: Id, dados: ResponderEscalaRequest) => ApiClient.post<boolean>(`/escalas/minhas/${itemId}/responder`, dados),
  obter: (id: Id) => ApiClient.get<EscalaResponse>(`/escalas/${id}`),
  criar: (dados: CriarEscalaRequest) => ApiClient.post<EscalaResponse>('/escalas', dados),
  atualizar: (id: Id, dados: AtualizarEscalaRequest) => ApiClient.put<EscalaResponse>(`/escalas/${id}`, dados),
  excluir: (id: Id) => ApiClient.delete<AvisoEscala>(`/escalas/${id}`),
  adicionarItem: (id: Id, dados: EscalaItemRequest) => ApiClient.post<EscalaResponse>(`/escalas/${id}/itens`, dados),
  removerItem: (id: Id, itemId: Id) => ApiClient.delete<EscalaResponse>(`/escalas/${id}/itens/${itemId}`),
  publicar: (id: Id) => ApiClient.post<AvisoEscala>(`/escalas/${id}/publicar`),
  /** Sem membro: para todos que ainda não receberam. */
  reenviar: (id: Id, membroId?: Id) => ApiClient.post<AvisoEscala>(`/escalas/${id}/reenviar`, membroId ? { membroId } : undefined),
  /** Padrão da API: de hoje a 60 dias. */
  doMembro: (membroId: Id) => ApiClient.get<EscalaDoMembroResponse[]>(`/membros/${membroId}/escalas`),
};
