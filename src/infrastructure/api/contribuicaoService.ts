import ApiClient, { type Query } from './apiClient';
import type { DataIso, Id } from '../../domain/models/common';
import type {
  ContribuicaoResponse, FiltroContribuicoes, ListaContribuicoesResponse, RegistrarContribuicaoRequest, RegularidadeDizimistaResponse,
  ResumoFinanceiroResponse,
} from '../../domain/models/financeiro';

export const contribuicaoService = {
  registrar: (dados: RegistrarContribuicaoRequest) => ApiClient.post<ContribuicaoResponse>('/contribuicoes', dados),
  listar: (filtro: FiltroContribuicoes) => ApiClient.get<ListaContribuicoesResponse>('/contribuicoes', { query: filtro as Query }),
  obter: (id: Id) => ApiClient.get<ContribuicaoResponse>(`/contribuicoes/${id}`),
  estornar: (id: Id, motivo: string) => ApiClient.post<ContribuicaoResponse>(`/contribuicoes/${id}/estornar`, { motivo }),
  recibo: (id: Id, numero?: number) => ApiClient.download(`/contribuicoes/${id}/recibo`, `recibo-${numero ?? id}.pdf`),
  enviarRecibo: (id: Id) => ApiClient.post<boolean>(`/contribuicoes/${id}/recibo/enviar`),
  resumo: (filtro: { de?: DataIso; ate?: DataIso; congregacaoId?: Id }) =>
    ApiClient.get<ResumoFinanceiroResponse>('/contribuicoes/resumo', { query: filtro }),
  dizimistas: (filtro: { ano?: number; congregacaoId?: Id }) =>
    ApiClient.get<RegularidadeDizimistaResponse[]>('/contribuicoes/dizimistas', { query: filtro }),
};
