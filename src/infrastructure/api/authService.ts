import ApiClient from './apiClient';
import type { AlterarSenhaRequest, DefinirSenhaRequest, LoginRequest, LoginResponse, UsuarioLogado } from '../../domain/models/auth';
import type { Id } from '../../domain/models/common';

export const authService = {
  login: (dados: LoginRequest) => ApiClient.post<LoginResponse>('/auth/login', dados, { anonima: true }),
  logout: (refreshToken: string) => ApiClient.post<boolean>('/auth/logout', { refreshToken }),
  me: () => ApiClient.get<UsuarioLogado>('/auth/me'),
  /** Encerra todas as sessões e devolve os tokens da nova (na mesma igreja, para o SuperAdmin). */
  alterarSenha: (dados: AlterarSenhaRequest) => ApiClient.put<LoginResponse>('/auth/me/senha', dados),
  esqueciSenha: (email: string) => ApiClient.post<boolean>('/auth/esqueci-senha', { email }, { anonima: true }),
  redefinirSenha: (dados: DefinirSenhaRequest) => ApiClient.post<boolean>('/auth/redefinir-senha', dados, { anonima: true }),
  definirSenha: (dados: DefinirSenhaRequest) => ApiClient.post<boolean>('/auth/definir-senha', dados, { anonima: true }),
  /** SuperAdmin: entra numa igreja (ou sai, com null). Devolve novos tokens. */
  selecionarIgreja: (igrejaId: Id | null) => ApiClient.post<LoginResponse>('/auth/selecionar-igreja', { igrejaId }),
};
