import type { DataHoraIso, DataIso, Id, ItemDto } from './common';
import type { StatusConfirmacao, StatusCulto, StatusEscala } from './enums';

export interface MinisterioRequest { congregacaoId: Id | null; nome: string; descricao: string | null; ehLouvor: boolean; }
export interface IntegranteRequest { membroId: Id; funcaoIds: Id[]; ehLider: boolean; }
export interface AtualizarIntegranteRequest { funcaoIds: Id[]; ehLider: boolean; }

export interface MinisterioResumoResponse {
  id: Id; nome: string; congregacaoId: Id | null; congregacaoNome: string | null; ehLouvor: boolean; ativo: boolean; integrantes: number; lideres: string[];
}
export interface IntegranteResponse {
  id: Id; membroId: Id; nome: string; telefone: string | null; email: string | null; ehLider: boolean; funcoes: ItemDto[]; dataEntrada: DataIso;
}
export interface MinisterioResponse {
  id: Id; nome: string; descricao: string | null; congregacaoId: Id | null; congregacaoNome: string | null; ehLouvor: boolean; ativo: boolean;
  funcoes: ItemDto[]; integrantes: IntegranteResponse[];
}

export interface EscalaItemRequest { membroId: Id; funcaoId: Id; }
/** Escala de culto (horário vem do culto) ou avulsa (informe inicio e titulo). Horário de Brasília. */
export interface CriarEscalaRequest {
  ministerioId: Id; cultoId: Id | null; inicio: DataHoraIso | null; titulo: string | null; observacoes: string | null; itens: EscalaItemRequest[] | null;
}
export interface AtualizarEscalaRequest { cultoId: Id | null; inicio: DataHoraIso | null; titulo: string | null; observacoes: string | null; }
export interface FiltroEscalas { de?: DataIso; ate?: DataIso; ministerioId?: Id; cultoId?: Id; status?: StatusEscala; }

export interface EscalaResumoResponse {
  id: Id; ministerioId: Id; ministerio: string; cultoId: Id | null; cultoStatus: StatusCulto | null; evento: string; inicio: DataHoraIso; status: StatusEscala;
  pessoas: number; confirmados: number; recusados: number; pendentes: number;
}
export interface EscalaItemResponse {
  id: Id; membroId: Id; nome: string; funcaoId: Id; funcao: string; confirmacao: StatusConfirmacao;
  /** UTC. */ respondidoEm: DataHoraIso | null; motivoRecusa: string | null; /** UTC. Nulo enquanto nenhum e-mail foi aceito para a pessoa. */ notificadoEm: DataHoraIso | null; temEmail: boolean;
}
export interface EscalaResponse {
  id: Id; ministerioId: Id; ministerio: string; ehLouvor: boolean; congregacaoId: Id | null; cultoId: Id | null; cultoStatus: StatusCulto | null; evento: string; local: string | null; inicio: DataHoraIso;
  titulo: string | null; observacoes: string | null; status: StatusEscala; /** UTC. */ publicadaEm: DataHoraIso | null; itens: EscalaItemResponse[];
  /** Resultado dos e-mails que a própria operação disparou (inclusão, saída, mudança de data). */ aviso: AvisoEscala | null;
}
/** `semEmail` e `falhas` trazem nomes. */
export interface AvisoEscala { notificados: number; semEmail: string[]; falhasEnvio: number; falhas: string[]; }
export interface MinhaEscalaResponse {
  escalaId: Id; itemId: Id; ministerio: string; funcao: string; inicio: DataHoraIso; evento: string; local: string | null; confirmacao: StatusConfirmacao;
  cultoStatus: StatusCulto | null;
}
/** Participação de um membro numa escala: uma linha por função. Inclui rascunhos. */
export interface EscalaDoMembroResponse {
  escalaId: Id; itemId: Id; ministerioId: Id; ministerio: string; funcao: string; inicio: DataHoraIso; cultoId: Id | null; cultoStatus: StatusCulto | null;
  evento: string; local: string | null; status: StatusEscala; confirmacao: StatusConfirmacao; /** UTC. */ respondidoEm: DataHoraIso | null; motivoRecusa: string | null;
}
export interface ResponderEscalaRequest { confirmar: boolean; motivo: string | null; }
