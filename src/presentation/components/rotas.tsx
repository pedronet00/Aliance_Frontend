import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../application/contexts/AuthContext';
import type { Policy } from '../../application/permissoes';

/** Exige login; guarda a rota para voltar depois de entrar. */
export function RotaPrivada({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  const local = useLocation();
  if (!isAuthenticated) {
    const voltar = local.pathname + local.search;
    return <Navigate to={voltar && voltar !== '/' ? `/entrar?voltar=${encodeURIComponent(voltar)}` : '/entrar'} replace />;
  }
  return children;
}

/** Telas públicas de acesso: quem já está logado vai para o início. */
export function RotaPublica({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Navigate to="/" replace /> : children;
}

/** Telas da igreja: o SuperAdmin precisa ter entrado numa igreja antes. */
export function RotaIgreja({ children }: { children: ReactNode }) {
  const { igrejaId, isSuperAdmin } = useAuth();
  if (!igrejaId) return <Navigate to={isSuperAdmin ? '/admin/igrejas' : '/sem-permissao'} replace />;
  return children;
}

/** Esconde a tela de quem não tem o perfil (espelho das policies da API). */
export function RotaPolicy({ policy, children }: { policy: Policy; children: ReactNode }) {
  const { pode } = useAuth();
  return pode(policy) ? children : <Navigate to="/sem-permissao" replace />;
}

/** Rota inicial: painel da igreja ou, para o SuperAdmin sem igreja, a lista de igrejas. */
export function RedirecionarInicio() {
  const { igrejaId, isSuperAdmin } = useAuth();
  return <Navigate to={!igrejaId && isSuperAdmin ? '/admin/igrejas' : '/dashboard'} replace />;
}
