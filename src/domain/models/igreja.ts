import type { DataHoraIso, DataIso, EnderecoDto, Id } from './common';

export interface IgrejaResponse {
  id: Id;
  nome: string;
  nomeCurto: string | null;
  cnpj: string | null;
  email: string | null;
  telefone: string | null;
  endereco: EnderecoDto | null;
  logoUrl: string | null;
  ativa: boolean;
  /** UTC. */
  dataCriacao: DataHoraIso;
  congregacoes: number;
  /** Falso: cadastro em que ninguém da igreja criou a senha ainda. */
  acessoAtivado: boolean;
}

/** Cadastro público, feito pela própria igreja. */
export interface CadastroIgrejaRequest { nomeIgreja: string; telefone: string | null; nomeResponsavel: string; email: string; }

export interface AdministradorInicialRequest { nome: string; email: string; senha: string | null; }

export interface AtualizarIgrejaRequest {
  nome: string;
  nomeCurto: string | null;
  cnpj: string | null;
  email: string | null;
  telefone: string | null;
  endereco: EnderecoDto | null;
  logoUrl: string | null;
}

export interface CriarIgrejaRequest extends AtualizarIgrejaRequest {
  nomeSede: string | null;
  administrador: AdministradorInicialRequest;
}

export interface CriarIgrejaResponse {
  igreja: IgrejaResponse;
  sedeId: Id;
  administradorId: Id;
  conviteEnviado: boolean;
}

export interface CongregacaoRequest {
  nome: string;
  endereco: EnderecoDto | null;
  telefone: string | null;
  email: string | null;
  dataFundacao: DataIso | null;
}

export interface CongregacaoResponse {
  id: Id;
  nome: string;
  ehSede: boolean;
  endereco: EnderecoDto | null;
  telefone: string | null;
  email: string | null;
  dataFundacao: DataIso | null;
  dirigenteId: Id | null;
  dirigenteNome: string | null;
  ativa: boolean;
  membrosAtivos: number;
}
