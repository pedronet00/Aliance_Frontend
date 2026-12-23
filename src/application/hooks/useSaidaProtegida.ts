import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { confirmAction } from '../../utils/alerts';

/**
 * Enquanto houver mudanças não salvas, pergunta antes de recarregar/fechar a aba ou de seguir um link do app.
 * O "voltar" do navegador não é interceptado (o BrowserRouter não permite).
 */
export function useSaidaProtegida(alterado: boolean, texto: string, aoDescartar?: () => void) {
  const navigate = useNavigate();
  useEffect(() => {
    if (!alterado) return;
    const aoSair = (e: BeforeUnloadEvent) => e.preventDefault();
    const aoClicar = (e: MouseEvent) => {
      const link = (e.target as Element).closest?.('a[href]') as HTMLAnchorElement | null;
      if (!link || link.target === '_blank' || link.origin !== window.location.origin || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      e.stopPropagation();
      void confirmAction({ title: 'Sair sem salvar?', text: texto, confirmText: 'Sair sem salvar', danger: true })
        .then(sim => { if (sim) { aoDescartar?.(); navigate(link.pathname + link.search); } });
    };
    window.addEventListener('beforeunload', aoSair);
    document.addEventListener('click', aoClicar, true);
    return () => { window.removeEventListener('beforeunload', aoSair); document.removeEventListener('click', aoClicar, true); };
  }, [alterado, texto, aoDescartar, navigate]);
}
