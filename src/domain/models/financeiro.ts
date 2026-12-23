import type { DataHoraIso, DataIso, Id, PagedResult, Paginacao, TotalPorChave } from './common';
import type { FormaPagamento, StatusContribuicao, TipoContribuicao } from './enums';

export interface RegistrarContribuicaoRequest {
  congregacaoId: Id | null;
  /** Sem membro: informe nomeContribuinte (avulsa) ou deixe ambos vazios (anônima). */
  membroId: Id | null;
  nomeContribuinte: string | null;
  tipo: TipoContribuicao;
  valor: number;
  data: DataIso | null;
  /** Mês de referência do dízimo (qualquer dia do mês). */
  competencia: DataIso | null;
  formaPagamento: FormaPagamento;
  cultoId: Id | null;
  descricao: string | null;
  enviarRecibo: boolean;
}

export interface FiltroContribuicoes extends Paginacao {
  de?: DataIso;
  ate?: DataIso;
  tipo?: TipoContribuicao;
  membroId?: Id;
  congregacaoId?: Id;
  formaPagamento?: FormaPagamento;
  status?: StatusContribuicao;
  cultoId?: Id;
  /** Nome do membro/contribuinte ou número do recibo. */
  busca?: string;
}

export interface ContribuicaoResponse {
  id: Id;
  numero: number;
  congregacaoId: Id;
  congregacaoNome: string;
  membroId: Id | null;
  membroNome: string | null;
  nomeContribuinte: string | null;
  anonima: boolean;
  tipo: TipoContribuicao;
  valor: number;
  data: DataIso;
  competencia: DataIso | null;
  formaPagamento: FormaPagamento;
  cultoId: Id | null;
  cultoDescricao: string | null;
  descricao: string | null;
  status: StatusContribuicao;
  /** UTC. */
  estornadaEm: DataHoraIso | null;
  motivoEstorno: string | null;
  /** UTC. */
  dataCriacao: DataHoraIso;
}

export interface ListaContribuicoesResponse {
  pagina: PagedResult<ContribuicaoResponse>;
  totalConfirmadoNoFiltro: number;
}

export interface ResumoFinanceiroResponse {
  de: DataIso;
  ate: DataIso;
  totalConfirmado: number;
  quantidade: number;
  totalEstornado: number;
  dizimistasQueContribuiram: number;
  ticketMedioDizimo: number;
  porTipo: TotalPorChave<TipoContribuicao>[];
  porFormaPagamento: TotalPorChave<FormaPagamento>[];
  porCongregacao: TotalPorChave<string>[];
}

export interface MesFinanceiroMembro { mes: number; dizimo: number; ofertas: number; total: number; dizimoEntregue: boolean; }
export interface UltimaContribuicaoResponse { data: DataIso; tipo: TipoContribuicao; valor: number; }

export interface FinanceiroMembroResponse {
  membroId: Id;
  nome: string;
  dizimista: boolean;
  valorReferenciaDizimo: number | null;
  ano: number;
  totalAno: number;
  porTipo: TotalPorChave<TipoContribuicao>[];
  meses: MesFinanceiroMembro[];
  mesesComDizimo: number;
  totalHistorico: number;
  primeiraContribuicao: DataIso | null;
  ultimaContribuicao: UltimaContribuicaoResponse | null;
  anosComContribuicao: number[];
}

export interface RegularidadeDizimistaResponse {
  membroId: Id;
  nome: string;
  congregacaoNome: string;
  valorReferencia: number | null;
  mesesEntregues: number[];
  totalAno: number;
  ultimaCompetencia: DataIso | null;
}
