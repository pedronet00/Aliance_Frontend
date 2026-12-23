import ApiClient from './apiClient';
import type { Id } from '../../domain/models/common';
import type { AtualizarUsuarioRequest, ConvidarUsuarioRequest, UsuarioResponse } from '../../domain/models/usuario';

export const usuarioService = {
  listar: (busca?: string) => ApiClient.get<UsuarioResponse[]>('/usuarios', { query: { busca } }),
  obter: (id: Id) => ApiClient.get<UsuarioResponse>(`/usuarios/${id}`),
  convidar: (dados: ConvidarUsuarioRequest) => ApiClient.post<UsuarioResponse>('/usuarios', dados),
  atualizar: (id: Id, dados: AtualizarUsuarioRequest) => ApiClient.put<UsuarioResponse>(`/usuarios/${id}`, dados),
  alterarStatus: (id: Id, ativo: boolean) => ApiClient.patch<boolean>(`/usuarios/${id}/status`, { ativo }),
  reenviarConvite: (id: Id) => ApiClient.post<boolean>(`/usuarios/${id}/reenviar-convite`),
};
