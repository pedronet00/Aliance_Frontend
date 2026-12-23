import type { DataHoraIso, DataIso, EnderecoDto, Id, Paginacao } from './common';
import type { EstadoCivil, FormaAdmissao, Parentesco, SituacaoMembro, Sexo, StatusMembro, TipoEventoMembro } from './enums';

export interface DadosPessoaisRequest {
  nome: string;
  sexo: Sexo;
  dataNascimento: DataIso | null;
  estadoCivil: EstadoCivil | null;
  cpf: string | null;
  rg: string | null;
  email: string | null;
  telefone: string | null;
  endereco: EnderecoDto | null;
  profissao: string | null;
  naturalidade: string | null;
  observacoes: string | null;
}

export interface DadosEclesiasticosRequest {
  dataConversao: DataIso | null;
  dataBatismo: DataIso | null;
  dataAdmissao: DataIso | null;
  formaAdmissao: FormaAdmissao | null;
  igrejaOrigem: string | null;
}

export interface CriarMembroRequest extends DadosPessoaisRequest, DadosEclesiasticosRequest {
  congregacaoId: Id | null;
  situacao: SituacaoMembro;
  cargoEclesiasticoId: Id | null;
  dizimista: boolean;
  valorReferenciaDizimo: number | null;
}

export interface AlterarStatusMembroRequest { status: StatusMembro; motivo: string | null; data: DataIso | null; }
export interface DefinirDizimistaRequest { dizimista: boolean; valorReferencia: number | null; }
export interface RegistrarObservacaoRequest { descricao: string; data: DataIso | null; }
export interface VinculoFamiliarRequest { parenteId: Id; parentesco: Parentesco; }

export interface FiltroMembros extends Paginacao {
  busca?: string;
  congregacaoId?: Id;
  situacao?: SituacaoMembro;
  status?: StatusMembro;
  cargoEclesiasticoId?: Id;
  dizimista?: boolean;
  sexo?: Sexo;
}

export interface MembroResumoResponse {
  id: Id;
  nome: string;
  sexo: Sexo;
  dataNascimento: DataIso | null;
  idade: number | null;
  telefone: string | null;
  email: string | null;
  situacao: SituacaoMembro;
  status: StatusMembro;
  congregacaoId: Id;
  congregacaoNome: string;
  cargoNome: string | null;
  dizimista: boolean;
}

export interface MinisterioDoMembroResponse { ministerioId: Id; ministerio: string; ehLider: boolean; funcoes: string[]; dataEntrada: DataIso; }
export interface ClasseDoMembroResponse { classeId: Id; classe: string; professor: boolean; }
export interface FamiliarResponse {
  membroId: Id; nome: string; parentesco: Parentesco; situacao: SituacaoMembro; status: StatusMembro; idade: number | null;
}

export interface MembroResponse extends DadosPessoaisRequest, DadosEclesiasticosRequest {
  id: Id;
  congregacaoId: Id;
  congregacaoNome: string;
  idade: number | null;
  situacao: SituacaoMembro;
  status: StatusMembro;
  cargoEclesiasticoId: Id | null;
  cargoNome: string | null;
  dizimista: boolean;
  valorReferenciaDizimo: number | null;
  /** UTC. */
  dataCriacao: DataHoraIso;
  familia: FamiliarResponse[];
  ministerios: MinisterioDoMembroResponse[];
  classesEbd: ClasseDoMembroResponse[];
}

export interface MembroHistoricoResponse {
  id: Id; tipo: TipoEventoMembro; data: DataIso; descricao: string;
  /** UTC. */
  registradoEm: DataHoraIso;
}

export interface AniversarianteResponse {
  id: Id; nome: string; dataNascimento: DataIso; dia: number; idadeQueCompleta: number;
  telefone: string | null; email: string | null; congregacaoNome: string;
}

export interface CargoRequest { nome: string; ordem: number; }
export interface CargoResponse { id: Id; nome: string; ordem: number; ativo: boolean; membrosAtivos: number; }

export interface IndisponibilidadeRequest { inicio: DataIso; fim: DataIso; motivo: string | null; }
export interface IndisponibilidadeResponse { id: Id; membroId: Id; inicio: DataIso; fim: DataIso; motivo: string | null; }
