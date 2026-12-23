import ApiClient, { type Query } from './apiClient';
import type { Id } from '../../domain/models/common';
import type {
  CadastrarVisitanteRequest, CultoRequest, CultoResponse, CultoResumoResponse, CultoVisitanteResponse, FiltroCultos, GerarCultosRequest,
  GerarCultosResponse, LocalRequest, LocalResponse, ProgramacaoRequest, ProgramacaoResponse, RealizacaoCultoRequest,
  ResponsaveisCultoRequest, TipoCultoRequest, TipoCultoResponse, VisitanteRequest,
} from '../../domain/models/culto';
import type { RepertorioItemRequest, RepertorioResponse } from '../../domain/models/louvor';

export const localService = {
  listar: (filtro: { congregacaoId?: Id; incluirInativos?: boolean } = {}) => ApiClient.get<LocalResponse[]>('/locais', { query: filtro }),
  criar: (dados: LocalRequest) => ApiClient.post<LocalResponse>('/locais', dados),
  atualizar: (id: Id, dados: LocalRequest) => ApiClient.put<LocalResponse>(`/locais/${id}`, dados),
  alterarStatus: (id: Id, ativo: boolean) => ApiClient.patch<boolean>(`/locais/${id}/status`, { ativo }),
};

export const tipoCultoService = {
  listar: (incluirInativos = false) => ApiClient.get<TipoCultoResponse[]>('/tipos-culto', { query: { incluirInativos } }),
  criar: (dados: TipoCultoRequest) => ApiClient.post<TipoCultoResponse>('/tipos-culto', dados),
  atualizar: (id: Id, dados: TipoCultoRequest) => ApiClient.put<TipoCultoResponse>(`/tipos-culto/${id}`, dados),
  alterarStatus: (id: Id, ativo: boolean) => ApiClient.patch<boolean>(`/tipos-culto/${id}/status`, { ativo }),
};

export const programacaoService = {
  listar: (filtro: { congregacaoId?: Id; incluirInativas?: boolean } = {}) =>
    ApiClient.get<ProgramacaoResponse[]>('/programacoes-culto', { query: filtro }),
  criar: (dados: ProgramacaoRequest) => ApiClient.post<ProgramacaoResponse>('/programacoes-culto', dados),
  atualizar: (id: Id, dados: ProgramacaoRequest) => ApiClient.put<ProgramacaoResponse>(`/programacoes-culto/${id}`, dados),
  alterarStatus: (id: Id, ativo: boolean) => ApiClient.patch<boolean>(`/programacoes-culto/${id}/status`, { ativo }),
  gerarCultos: (dados: GerarCultosRequest) => ApiClient.post<GerarCultosResponse>('/programacoes-culto/gerar-cultos', dados),
};

export const cultoService = {
  listar: (filtro: FiltroCultos) => ApiClient.get<CultoResumoResponse[]>('/cultos', { query: filtro as Query }),
  obter: (id: Id) => ApiClient.get<CultoResponse>(`/cultos/${id}`),
  criar: (dados: CultoRequest) => ApiClient.post<CultoResponse>('/cultos', dados),
  atualizar: (id: Id, dados: CultoRequest) => ApiClient.put<CultoResponse>(`/cultos/${id}`, dados),
  excluir: (id: Id) => ApiClient.delete<boolean>(`/cultos/${id}`),
  definirResponsaveis: (id: Id, dados: ResponsaveisCultoRequest) => ApiClient.put<CultoResponse>(`/cultos/${id}/responsaveis`, dados),
  registrarRealizacao: (id: Id, dados: RealizacaoCultoRequest) => ApiClient.post<CultoResponse>(`/cultos/${id}/realizacao`, dados),
  cancelar: (id: Id, motivo: string) => ApiClient.post<CultoResponse>(`/cultos/${id}/cancelar`, { motivo }),
  reabrir: (id: Id) => ApiClient.post<CultoResponse>(`/cultos/${id}/reabrir`),
  visitantes: (id: Id) => ApiClient.get<CultoVisitanteResponse[]>(`/cultos/${id}/visitantes`),
  registrarVisitante: (id: Id, dados: VisitanteRequest) => ApiClient.post<CultoVisitanteResponse>(`/cultos/${id}/visitantes`, dados),
  cadastrarVisitante: (id: Id, visitanteId: Id, dados: CadastrarVisitanteRequest) =>
    ApiClient.post<CultoVisitanteResponse>(`/cultos/${id}/visitantes/${visitanteId}/cadastrar`, dados),
  repertorio: (id: Id) => ApiClient.get<RepertorioResponse>(`/cultos/${id}/repertorio`),
  definirRepertorio: (id: Id, musicas: RepertorioItemRequest[]) => ApiClient.put<RepertorioResponse>(`/cultos/${id}/repertorio`, { musicas }),
};
