import ApiClient, { type Query } from './apiClient';
import type { Id, PagedResult } from '../../domain/models/common';
import type { SituacaoMembro } from '../../domain/models/enums';
import type { FiltroContribuicoes, FinanceiroMembroResponse, ListaContribuicoesResponse } from '../../domain/models/financeiro';
import type {
  AlterarStatusMembroRequest, AniversarianteResponse, CargoRequest, CargoResponse, CriarMembroRequest, DadosEclesiasticosRequest,
  DadosPessoaisRequest, DefinirDizimistaRequest, FamiliarResponse, FiltroMembros, IndisponibilidadeRequest, IndisponibilidadeResponse,
  MembroHistoricoResponse, MembroResponse, MembroResumoResponse, RegistrarObservacaoRequest, VinculoFamiliarRequest,
} from '../../domain/models/membro';

export const membroService = {
  listar: (filtro: FiltroMembros) => ApiClient.get<PagedResult<MembroResumoResponse>>('/membros', { query: filtro as Query }),
  aniversariantes: (filtro: { mes?: number; dia?: number; congregacaoId?: Id }) =>
    ApiClient.get<AniversarianteResponse[]>('/membros/aniversariantes', { query: filtro }),
  obter: (id: Id) => ApiClient.get<MembroResponse>(`/membros/${id}`),
  criar: (dados: CriarMembroRequest) => ApiClient.post<MembroResponse>('/membros', dados),
  atualizarDadosPessoais: (id: Id, dados: DadosPessoaisRequest) => ApiClient.put<MembroResponse>(`/membros/${id}`, dados),
  atualizarDadosEclesiasticos: (id: Id, dados: DadosEclesiasticosRequest) => ApiClient.put<MembroResponse>(`/membros/${id}/eclesiastico`, dados),
  alterarSituacao: (id: Id, situacao: SituacaoMembro) => ApiClient.patch<MembroResponse>(`/membros/${id}/situacao`, { situacao }),
  alterarStatus: (id: Id, dados: AlterarStatusMembroRequest) => ApiClient.patch<MembroResponse>(`/membros/${id}/status`, dados),
  transferirCongregacao: (id: Id, congregacaoId: Id) => ApiClient.patch<MembroResponse>(`/membros/${id}/congregacao`, { congregacaoId }),
  definirCargo: (id: Id, cargoEclesiasticoId: Id | null) => ApiClient.patch<MembroResponse>(`/membros/${id}/cargo`, { cargoEclesiasticoId }),
  definirDizimista: (id: Id, dados: DefinirDizimistaRequest) => ApiClient.patch<MembroResponse>(`/membros/${id}/dizimista`, dados),
  excluir: (id: Id) => ApiClient.delete<boolean>(`/membros/${id}`),

  historico: (id: Id) => ApiClient.get<MembroHistoricoResponse[]>(`/membros/${id}/historico`),
  registrarObservacao: (id: Id, dados: RegistrarObservacaoRequest) => ApiClient.post<MembroHistoricoResponse>(`/membros/${id}/historico`, dados),

  familia: (id: Id) => ApiClient.get<FamiliarResponse[]>(`/membros/${id}/familia`),
  adicionarFamiliar: (id: Id, dados: VinculoFamiliarRequest) => ApiClient.post<FamiliarResponse[]>(`/membros/${id}/familia`, dados),
  removerFamiliar: (id: Id, parenteId: Id) => ApiClient.delete<FamiliarResponse[]>(`/membros/${id}/familia/${parenteId}`),

  financeiro: (id: Id, ano?: number) => ApiClient.get<FinanceiroMembroResponse>(`/membros/${id}/financeiro`, { query: { ano } }),
  contribuicoes: (id: Id, filtro: FiltroContribuicoes) =>
    ApiClient.get<ListaContribuicoesResponse>(`/membros/${id}/contribuicoes`, { query: filtro as Query }),
  informeAnual: (id: Id, ano: number) => ApiClient.download(`/membros/${id}/informe-anual/${ano}`, `informe-${ano}.pdf`),

  indisponibilidades: (id: Id) => ApiClient.get<IndisponibilidadeResponse[]>(`/membros/${id}/indisponibilidades`),
  registrarIndisponibilidade: (id: Id, dados: IndisponibilidadeRequest) =>
    ApiClient.post<IndisponibilidadeResponse>(`/membros/${id}/indisponibilidades`, dados),
  removerIndisponibilidade: (id: Id, indisponibilidadeId: Id) =>
    ApiClient.delete<boolean>(`/membros/${id}/indisponibilidades/${indisponibilidadeId}`),
};

export const cargoService = {
  listar: (incluirInativos = false) => ApiClient.get<CargoResponse[]>('/cargos', { query: { incluirInativos } }),
  criar: (dados: CargoRequest) => ApiClient.post<CargoResponse>('/cargos', dados),
  atualizar: (id: Id, dados: CargoRequest) => ApiClient.put<CargoResponse>(`/cargos/${id}`, dados),
  alterarStatus: (id: Id, ativo: boolean) => ApiClient.patch<boolean>(`/cargos/${id}/status`, { ativo }),
};

