import ApiClient from './apiClient';
import type { DataIso, Id } from '../../domain/models/common';
import type {
  AulaResponse, AulaResumoResponse, ClasseRequest, ClasseResponse, ClasseResumoResponse, FrequenciaAlunoResponse, LicaoRequest,
  PeriodoRequest, PeriodoResponse, RegistrarAulaRequest, RelatorioDomingoResponse,
} from '../../domain/models/ebd';

export const ebdService = {
  periodos: () => ApiClient.get<PeriodoResponse[]>('/ebd/periodos'),
  criarPeriodo: (dados: PeriodoRequest) => ApiClient.post<PeriodoResponse>('/ebd/periodos', dados),
  atualizarPeriodo: (id: Id, dados: PeriodoRequest) => ApiClient.put<PeriodoResponse>(`/ebd/periodos/${id}`, dados),
  /** Recusado pela API se houver aula ligada a alguma lição. */
  excluirPeriodo: (id: Id) => ApiClient.delete<boolean>(`/ebd/periodos/${id}`),
  excluirLicao: (id: Id, licaoId: Id) => ApiClient.delete<PeriodoResponse>(`/ebd/periodos/${id}/licoes/${licaoId}`),
  adicionarLicao: (id: Id, dados: LicaoRequest) => ApiClient.post<PeriodoResponse>(`/ebd/periodos/${id}/licoes`, dados),
  atualizarLicao: (id: Id, licaoId: Id, dados: LicaoRequest) => ApiClient.put<PeriodoResponse>(`/ebd/periodos/${id}/licoes/${licaoId}`, dados),

  classes: (filtro: { congregacaoId?: Id; incluirInativas?: boolean } = {}) =>
    ApiClient.get<ClasseResumoResponse[]>('/ebd/classes', { query: filtro }),
  classe: (id: Id) => ApiClient.get<ClasseResponse>(`/ebd/classes/${id}`),
  criarClasse: (dados: ClasseRequest) => ApiClient.post<ClasseResponse>('/ebd/classes', dados),
  atualizarClasse: (id: Id, dados: ClasseRequest) => ApiClient.put<ClasseResponse>(`/ebd/classes/${id}`, dados),
  alterarStatusClasse: (id: Id, ativo: boolean) => ApiClient.patch<boolean>(`/ebd/classes/${id}/status`, { ativo }),
  definirProfessores: (id: Id, membroIds: Id[]) => ApiClient.put<ClasseResponse>(`/ebd/classes/${id}/professores`, { membroIds }),
  matricular: (id: Id, membroIds: Id[], data: DataIso) => ApiClient.post<ClasseResponse>(`/ebd/classes/${id}/alunos`, { membroIds, data }),
  desmatricular: (id: Id, membroId: Id) => ApiClient.delete<ClasseResponse>(`/ebd/classes/${id}/alunos/${membroId}`),

  registrarAula: (dados: RegistrarAulaRequest) => ApiClient.post<AulaResponse>('/ebd/aulas', dados),
  aulas: (filtro: { classeId?: Id; congregacaoId?: Id; de?: DataIso; ate?: DataIso }) =>
    ApiClient.get<AulaResumoResponse[]>('/ebd/aulas', { query: filtro }),
  excluirAula: (id: Id) => ApiClient.delete<boolean>(`/ebd/aulas/${id}`),
  aula: (id: Id) => ApiClient.get<AulaResponse>(`/ebd/aulas/${id}`),

  relatorioDomingo: (filtro: { data?: DataIso; congregacaoId?: Id }) =>
    ApiClient.get<RelatorioDomingoResponse>('/ebd/relatorios/domingo', { query: filtro }),
  frequencia: (filtro: { classeId: Id; de?: DataIso; ate?: DataIso }) =>
    ApiClient.get<FrequenciaAlunoResponse[]>('/ebd/relatorios/frequencia', { query: filtro }),
};
