import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { jwtDecode } from 'jwt-decode';
import type { LoginResponse, UsuarioLogado } from '../../domain/models/auth';
import type { Id } from '../../domain/models/common';
import type { Perfil } from '../../domain/models/enums';
import ApiClient from '../../infrastructure/api/apiClient';
import { authService } from '../../infrastructure/api/authService';
import { EVENTO_SESSAO_ATUALIZADA, EVENTO_SESSAO_EXPIRADA, sessaoStorage } from '../../infrastructure/api/sessaoStorage';
import { atendePolicy, type Policy } from '../permissoes';

interface AuthContextType {
  usuario: UsuarioLogado | null;
  isAuthenticated: boolean;
  perfis: Perfil[];
  isSuperAdmin: boolean;
  /** Igreja do token (para o SuperAdmin, a igreja em que ele entrou). */
  igrejaId: Id | null;
  /** SuperAdmin navegando dentro de uma igreja. */
  modoIgreja: boolean;
  /** Usuário restrito a uma congregação (os seletores de congregação ficam fixos). */
  congregacaoFixa: { id: Id; nome: string } | null;
  pode: (policy: Policy) => boolean;
  login: (dados: LoginResponse) => void;
  logout: () => Promise<void>;
  /** SuperAdmin: entra numa igreja (ou volta para a área da equipe, com null). */
  selecionarIgreja: (igrejaId: Id | null) => Promise<void>;
  /** Recarrega os dados do usuário (GET /auth/me). */
  recarregarUsuario: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function tokenExpirado(token: string) {
  try {
    const { exp } = jwtDecode<{ exp?: number }>(token);
    return !exp || exp * 1000 < Date.now() + 30_000;
  } catch {
    return true;
  }
}

export function AuthProvider({ children, fallback = null }: { children: ReactNode; fallback?: ReactNode }) {
  const [usuario, setUsuario] = useState<UsuarioLogado | null>(() => (sessaoStorage.token() ? sessaoStorage.usuario() : null));
  const [carregando, setCarregando] = useState(true);

  const limparSessao = useCallback(() => {
    sessaoStorage.limpar();
    setUsuario(null);
  }, []);

  // Inicialização: renova o token vencido antes de liberar as telas.
  useEffect(() => {
    let ativo = true;
    (async () => {
      const token = sessaoStorage.token();
      if (token && tokenExpirado(token)) {
        const novo = await ApiClient.refreshAccessToken();
        if (!novo && ativo) limparSessao();
      }
      if (ativo) setCarregando(false);
    })();
    return () => { ativo = false; };
  }, [limparSessao]);

  useEffect(() => {
    const aoAtualizar = () => setUsuario(sessaoStorage.usuario());
    const aoExpirar = () => limparSessao();
    window.addEventListener(EVENTO_SESSAO_ATUALIZADA, aoAtualizar);
    window.addEventListener(EVENTO_SESSAO_EXPIRADA, aoExpirar);
    return () => {
      window.removeEventListener(EVENTO_SESSAO_ATUALIZADA, aoAtualizar);
      window.removeEventListener(EVENTO_SESSAO_EXPIRADA, aoExpirar);
    };
  }, [limparSessao]);

  const login = useCallback((dados: LoginResponse) => {
    sessaoStorage.salvar(dados);
    setUsuario(dados.usuario);
  }, []);

  const logout = useCallback(async () => {
    const refreshToken = sessaoStorage.refreshToken();
    limparSessao();
    // Revoga o refresh token no servidor; se falhar, a sessão local já foi encerrada.
    if (refreshToken) {
      try { await authService.logout(refreshToken); } catch { /* sem efeito para o usuário */ }
    }
  }, [limparSessao]);

  const selecionarIgreja = useCallback(async (igrejaId: Id | null) => {
    const dados = await authService.selecionarIgreja(igrejaId);
    login(dados);
  }, [login]);

  const recarregarUsuario = useCallback(async () => {
    const atual = await authService.me();
    sessaoStorage.salvarUsuario(atual);
    setUsuario(atual);
  }, []);

  const valor = useMemo<AuthContextType>(() => {
    const perfis = usuario?.perfis ?? [];
    const isSuperAdmin = perfis.includes('SuperAdmin');
    const igrejaId = usuario?.igrejaId ?? null;
    return {
      usuario,
      isAuthenticated: !!usuario,
      perfis,
      isSuperAdmin,
      igrejaId,
      modoIgreja: isSuperAdmin && !!igrejaId,
      congregacaoFixa: usuario?.congregacaoId ? { id: usuario.congregacaoId, nome: usuario.congregacaoNome ?? 'Congregação' } : null,
      pode: (policy: Policy) => atendePolicy(perfis, policy),
      login,
      logout,
      selecionarIgreja,
      recarregarUsuario,
    };
  }, [usuario, login, logout, selecionarIgreja, recarregarUsuario]);

  return <AuthContext.Provider value={valor}>{carregando ? fallback : children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider');
  return ctx;
}
