import { X } from 'lucide-react';
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import './Modal.css';

interface Props {
  aberto: boolean;
  titulo: ReactNode;
  descricao?: ReactNode;
  onFechar: () => void;
  children: ReactNode;
  rodape?: ReactNode;
  tamanho?: 'sm' | 'md' | 'lg' | 'xl';
  /** Impede fechar por Esc/clique fora (ex.: enquanto salva). */
  bloqueado?: boolean;
}

const FOCAVEIS = 'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Diálogo acessível: foco preso dentro, Esc fecha, foco volta ao elemento de origem. */
export function Modal({ aberto, titulo, descricao, onFechar, children, rodape, tamanho = 'md', bloqueado }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const idTitulo = useId();
  const idDescricao = useId();
  const fecharRef = useRef(onFechar);
  const bloqueadoRef = useRef(bloqueado);

  useEffect(() => {
    fecharRef.current = onFechar;
    bloqueadoRef.current = bloqueado;
  });

  useEffect(() => {
    if (!aberto) return;
    const anterior = document.activeElement as HTMLElement | null;
    const painel = ref.current;
    // Foca o primeiro campo (ou o próprio diálogo).
    const primeiro = painel?.querySelector<HTMLElement>('[data-autofocus]') ??
      painel?.querySelector<HTMLElement>('.modal-body ' + FOCAVEIS.split(', ').join(', .modal-body '));
    (primeiro ?? painel)?.focus();
    document.body.style.overflow = 'hidden';

    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !bloqueadoRef.current) {
        e.stopPropagation();
        fecharRef.current();
      }
      if (e.key === 'Tab' && painel) {
        const itens = Array.from(painel.querySelectorAll<HTMLElement>(FOCAVEIS)).filter(el => el.offsetParent !== null);
        if (itens.length === 0) return;
        const [inicio, fim] = [itens[0], itens[itens.length - 1]];
        if (e.shiftKey && document.activeElement === inicio) { e.preventDefault(); fim.focus(); }
        else if (!e.shiftKey && document.activeElement === fim) { e.preventDefault(); inicio.focus(); }
      }
    };
    document.addEventListener('keydown', aoTeclar);
    return () => {
      document.removeEventListener('keydown', aoTeclar);
      document.body.style.overflow = '';
      anterior?.focus?.();
    };
  }, [aberto]);

  if (!aberto) return null;

  return createPortal(
    <div className="modal-overlay" onMouseDown={e => { if (e.target === e.currentTarget && !bloqueado) onFechar(); }}>
      <div
        ref={ref}
        className={`modal modal-${tamanho} animate-in`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={idTitulo}
        aria-describedby={descricao ? idDescricao : undefined}
        tabIndex={-1}
      >
        <header className="modal-header">
          <div>
            <h2 id={idTitulo}>{titulo}</h2>
            {descricao && <p id={idDescricao} className="modal-descricao">{descricao}</p>}
          </div>
          <button type="button" className="btn btn-ghost btn-icon btn-sm" onClick={onFechar} disabled={bloqueado} aria-label="Fechar">
            <X size={18} />
          </button>
        </header>
        <div className="modal-body">{children}</div>
        {rodape && <footer className="modal-footer">{rodape}</footer>}
      </div>
    </div>,
    document.body,
  );
}
