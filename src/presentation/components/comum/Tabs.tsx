import { useRef, type ReactNode } from 'react';

export interface Aba<T extends string> {
  id: T;
  rotulo: ReactNode;
  icone?: ReactNode;
}

interface Props<T extends string> {
  abas: Aba<T>[];
  ativa: T;
  onMudar: (id: T) => void;
  rotulo: string;
  idBase: string;
}

/** Lista de abas com navegação por setas (padrão WAI-ARIA). O painel usa id `${idBase}-painel-${id}`. */
export function Tabs<T extends string>({ abas, ativa, onMudar, rotulo, idBase }: Props<T>) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const aoTeclar = (e: React.KeyboardEvent, indice: number) => {
    let proximo = -1;
    if (e.key === 'ArrowRight') proximo = (indice + 1) % abas.length;
    if (e.key === 'ArrowLeft') proximo = (indice - 1 + abas.length) % abas.length;
    if (e.key === 'Home') proximo = 0;
    if (e.key === 'End') proximo = abas.length - 1;
    if (proximo >= 0) {
      e.preventDefault();
      onMudar(abas[proximo].id);
      refs.current[proximo]?.focus();
    }
  };
  return (
    <div className="tabs" role="tablist" aria-label={rotulo}>
      {abas.map((aba, i) => (
        <button
          key={aba.id}
          ref={el => { refs.current[i] = el; }}
          type="button"
          role="tab"
          id={`${idBase}-aba-${aba.id}`}
          aria-selected={aba.id === ativa}
          aria-controls={`${idBase}-painel-${aba.id}`}
          tabIndex={aba.id === ativa ? 0 : -1}
          className="tab"
          onClick={() => onMudar(aba.id)}
          onKeyDown={e => aoTeclar(e, i)}
        >
          {aba.icone}{aba.rotulo}
        </button>
      ))}
    </div>
  );
}
