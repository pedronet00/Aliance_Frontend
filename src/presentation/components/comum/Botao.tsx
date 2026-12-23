import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: 'primary' | 'secondary' | 'ghost' | 'soft' | 'danger' | 'danger-ghost';
  tamanho?: 'sm' | 'md' | 'lg';
  carregando?: boolean;
  icone?: ReactNode;
  bloco?: boolean;
}

/** Botão do app, com estado de carregamento (desabilita e mostra o spinner). */
export function Botao({ variante = 'primary', tamanho = 'md', carregando, icone, bloco, className = '', children, disabled, type = 'button', ...resto }: Props) {
  const classes = ['btn', `btn-${variante}`, tamanho !== 'md' ? `btn-${tamanho}` : '', bloco ? 'btn-block' : '', className].filter(Boolean).join(' ');
  return (
    <button type={type} className={classes} disabled={disabled || carregando} aria-busy={carregando || undefined} {...resto}>
      {carregando ? <span className="spinner" aria-hidden="true" /> : icone}
      {children}
    </button>
  );
}
