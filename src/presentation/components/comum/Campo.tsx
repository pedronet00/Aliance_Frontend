import { useId, type ReactNode } from 'react';

export interface PropsControle {
  id: string;
  'aria-invalid'?: boolean;
  'aria-describedby'?: string;
  'aria-required'?: boolean;
}

interface Props {
  rotulo: ReactNode;
  erro?: string;
  dica?: ReactNode;
  obrigatorio?: boolean;
  opcional?: boolean;
  className?: string;
  /** Recebe id e atributos de acessibilidade para ligar o controle ao rótulo, à dica e ao erro. */
  children: (props: PropsControle) => ReactNode;
}

/** Rótulo + controle + dica + erro, ligados por id (acessível). */
export function Campo({ rotulo, erro, dica, obrigatorio, opcional, className = '', children }: Props) {
  const id = useId();
  const idDica = dica ? `${id}-dica` : undefined;
  const idErro = erro ? `${id}-erro` : undefined;
  const describedBy = [idErro, idDica].filter(Boolean).join(' ') || undefined;
  return (
    <div className={`field ${className}`}>
      <label className="field-label" htmlFor={id}>
        {rotulo}
        {obrigatorio && <span className="obrigatorio" aria-hidden="true">*</span>}
        {opcional && <span className="opcional"> (opcional)</span>}
      </label>
      {children({ id, 'aria-invalid': erro ? true : undefined, 'aria-describedby': describedBy, 'aria-required': obrigatorio || undefined })}
      {erro && <span id={idErro} className="field-error" role="alert">{erro}</span>}
      {dica && !erro && <span id={idDica} className="field-hint">{dica}</span>}
    </div>
  );
}
