import ApiClient from './apiClient';
import type { Id } from '../../domain/models/common';
import type {
  AtualizarIgrejaRequest, CadastroIgrejaRequest, CongregacaoRequest, CongregacaoResponse, CriarIgrejaRequest, CriarIgrejaResponse, IgrejaResponse,
} from '../../domain/models/igreja';

export const igrejaService = {
  /** Público. Repetir com o mesmo e-mail só reenvia o link. */
  cadastrar: (dados: CadastroIgrejaRequest) => ApiClient.post<{ emailEnviado: boolean }>('/cadastro', dados, { anonima: true }),
  // SuperAdmin
  listar: (busca?: string) => ApiClient.get<IgrejaResponse[]>('/igrejas', { query: { busca } }),
  criar: (dados: CriarIgrejaRequest) => ApiClient.post<CriarIgrejaResponse>('/igrejas', dados),
  alterarStatus: (id: Id, ativo: boolean) => ApiClient.patch<boolean>(`/igrejas/${id}/status`, { ativo }),
  // Igreja do token
  atual: () => ApiClient.get<IgrejaResponse>('/igrejas/atual'),
  atualizarAtual: (dados: AtualizarIgrejaRequest) => ApiClient.put<IgrejaResponse>('/igrejas/atual', dados),
};

export const congregacaoService = {
  listar: (incluirInativas = false) => ApiClient.get<CongregacaoResponse[]>('/congregacoes', { query: { incluirInativas } }),
  obter: (id: Id) => ApiClient.get<CongregacaoResponse>(`/congregacoes/${id}`),
  criar: (dados: CongregacaoRequest) => ApiClient.post<CongregacaoResponse>('/congregacoes', dados),
  atualizar: (id: Id, dados: CongregacaoRequest) => ApiClient.put<CongregacaoResponse>(`/congregacoes/${id}`, dados),
  alterarStatus: (id: Id, ativo: boolean) => ApiClient.patch<boolean>(`/congregacoes/${id}/status`, { ativo }),
  definirDirigente: (id: Id, membroId: Id | null) => ApiClient.put<CongregacaoResponse>(`/congregacoes/${id}/dirigente`, { membroId }),
};
