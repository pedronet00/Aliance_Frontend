import type { DataHoraIso, DataIso, EnderecoDto, HoraIso, Id, TotalPorChave } from './common';
import type { AvisoEscala } from './ministerio';
import type { DiaSemana, Sexo, StatusCulto, StatusEscala, TipoContribuicao, TipoLocal } from './enums';

export interface LocalRequest {
  congregacaoId: Id | null; nome: string; tipo: TipoLocal; capacidade: number | null; endereco: EnderecoDto | null; observacoes: string | null;
}
export interface LocalResponse {
  id: Id; congregacaoId: Id; congregacaoNome: string; nome: string; tipo: TipoLocal; capacidade: number | null;
  endereco: EnderecoDto | null; observacoes: string | null; ativo: boolean;
}

export interface TipoCultoRequest { nome: string; cor: string | null; }
export interface TipoCultoResponse { id: Id; nome: string; cor: string | null; ativo: boolean; }

export interface ProgramacaoRequest {
  congregacaoId: Id | null; tipoCultoId: Id; localId: Id; diaSemana: DiaSemana; horaInicio: HoraIso; duracaoMinutos: number; titulo: string | null;
}
export interface ProgramacaoResponse {
  id: Id; congregacaoId: Id; congregacaoNome: string; tipoCultoId: Id; tipoCulto: string; localId: Id; local: string;
  diaSemana: DiaSemana; horaInicio: HoraIso; duracaoMinutos: number; titulo: string | null; ativa: boolean;
}

export interface GerarCultosRequest { de: DataIso; ate: DataIso; programacaoId: Id | null; }
export interface GerarCultosResponse { gerados: number; jaExistentes: number; conflitos: string[]; }

/** `inicio`/`fim` em horário de Brasília, sem fuso. */
export interface CultoRequest {
  congregacaoId: Id | null; tipoCultoId: Id; localId: Id; inicio: DataHoraIso; fim: DataHoraIso;
  titulo: string | null; tema: string | null; textoBase: string | null;
}
export interface ResponsaveisCultoRequest { pregadorId: Id | null; pregadorConvidado: string | null; dirigenteId: Id | null; }
export interface RealizacaoCultoRequest { publicoAdultos: number | null; publicoCriancas: number | null; decisoes: number | null; observacoes: string | null; }
export interface VisitanteRequest { nome: string; telefone: string | null; email: string | null; comoConheceu: string | null; observacao: string | null; }
export interface CadastrarVisitanteRequest { sexo: Sexo; dataNascimento: DataIso | null; }

export interface FiltroCultos { de?: DataIso; ate?: DataIso; congregacaoId?: Id; tipoCultoId?: Id; status?: StatusCulto; }

export interface CultoResumoResponse {
  id: Id; inicio: DataHoraIso; fim: DataHoraIso; titulo: string | null; tipoCultoId: Id; tipoCulto: string; cor: string | null;
  localId: Id; local: string; congregacaoId: Id; congregacao: string; status: StatusCulto; pregador: string | null;
  publicoTotal: number | null; escalas: number;
}

export interface CultoVisitanteResponse {
  id: Id; nome: string; telefone: string | null; email: string | null; comoConheceu: string | null; observacao: string | null; membroId: Id | null;
}
export interface EscalaDoCultoResponse { id: Id; ministerio: string; status: StatusEscala; pessoas: number; confirmados: number; recusados: number; }
export interface MusicaDoCultoResponse {
  id: Id; ordem: number; musicaId: Id; titulo: string; artista: string | null; tom: string | null;
  ministranteId: Id | null; ministrante: string | null; observacao: string | null; ativa: boolean;
}

export interface CultoResponse {
  id: Id; congregacaoId: Id; congregacao: string; tipoCultoId: Id; tipoCulto: string; cor: string | null;
  localId: Id; local: string; programacaoCultoId: Id | null; titulo: string | null; tema: string | null; textoBase: string | null;
  inicio: DataHoraIso; fim: DataHoraIso;
  pregadorId: Id | null; pregadorNome: string | null; pregadorConvidado: string | null; dirigenteId: Id | null; dirigenteNome: string | null;
  status: StatusCulto; motivoCancelamento: string | null;
  publicoAdultos: number | null; publicoCriancas: number | null; publicoTotal: number | null; decisoes: number | null; observacoes: string | null;
  totalArrecadado: number; arrecadacaoPorTipo: TotalPorChave<TipoContribuicao>[];
  visitantes: CultoVisitanteResponse[]; escalas: EscalaDoCultoResponse[]; repertorio: MusicaDoCultoResponse[];
  /** Só na resposta do cancelamento: e-mails às equipes das escalas publicadas. */ avisoEscalas: AvisoEscala | null;
}
