import type { DataHoraIso, Id } from './common';
import type { Perfil } from './enums';

export interface ConvidarUsuarioRequest {
  nome: string;
  email: string;
  perfis: Perfil[];
  congregacaoId: Id | null;
  membroId: Id | null;
  /** Opcional: define a senha direto, sem convite por e-mail. */
  senha: string | null;
}

export interface AtualizarUsuarioRequest {
  nome: string;
  perfis: Perfil[];
  congregacaoId: Id | null;
  membroId: Id | null;
}

export interface UsuarioResponse {
  id: Id;
  nome: string;
  email: string;
  perfis: Perfil[];
  congregacaoId: Id | null;
  congregacaoNome: string | null;
  membroId: Id | null;
  membroNome: string | null;
  ativo: boolean;
  senhaDefinida: boolean;
  /** UTC. */
  ultimoAcesso: DataHoraIso | null;
  /** UTC. */
  dataCriacao: DataHoraIso;
  /** Só na criação com convite. */
  conviteEnviado: boolean | null;
}
