import type { LoginResponse, UsuarioLogado } from '../../domain/models/auth';

/** Chaves do localStorage (todas com o prefixo do app). */
const CHAVES = {
  token: '@Aliance:token',
  refreshToken: '@Aliance:refreshToken',
  expiraEm: '@Aliance:expiraEm',
  usuario: '@Aliance:usuario',
} as const;

/** Evento disparado quando os tokens mudam (login, refresh, troca de igreja). */
export const EVENTO_SESSAO_ATUALIZADA = 'aliance:sessao-atualizada';
/** Evento disparado quando a sessão não pode mais ser renovada. */
export const EVENTO_SESSAO_EXPIRADA = 'aliance:sessao-expirada';

export const sessaoStorage = {
  token: () => localStorage.getItem(CHAVES.token),
  refreshToken: () => localStorage.getItem(CHAVES.refreshToken),

  usuario(): UsuarioLogado | null {
    const bruto = localStorage.getItem(CHAVES.usuario);
    if (!bruto) return null;
    try {
      return JSON.parse(bruto) as UsuarioLogado;
    } catch {
      return null;
    }
  },

  salvar(dados: LoginResponse) {
    localStorage.setItem(CHAVES.token, dados.accessToken);
    localStorage.setItem(CHAVES.refreshToken, dados.refreshToken);
    localStorage.setItem(CHAVES.expiraEm, dados.expiraEm);
    localStorage.setItem(CHAVES.usuario, JSON.stringify(dados.usuario));
    window.dispatchEvent(new CustomEvent(EVENTO_SESSAO_ATUALIZADA));
  },

  salvarUsuario(usuario: UsuarioLogado) {
    localStorage.setItem(CHAVES.usuario, JSON.stringify(usuario));
  },

  limpar() {
    Object.values(CHAVES).forEach(chave => localStorage.removeItem(chave));
  },
};
