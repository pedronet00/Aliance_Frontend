import type { DataHoraIso, Id } from './common';
import type { Perfil } from './enums';

export interface UsuarioLogado {
  id: Id;
  nome: string;
  email: string;
  perfis: Perfil[];
  igrejaId: Id | null;
  igrejaNome: string | null;
  congregacaoId: Id | null;
  congregacaoNome: string | null;
  membroId: Id | null;
}

export interface LoginResponse {
  accessToken: string;
  /** UTC. */
  expiraEm: DataHoraIso;
  refreshToken: string;
  usuario: UsuarioLogado;
}

export interface LoginRequest { email: string; senha: string; }
export interface DefinirSenhaRequest { email: string; token: string; novaSenha: string; }
export interface AlterarSenhaRequest { senhaAtual: string; novaSenha: string; }
