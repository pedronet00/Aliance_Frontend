import { useId } from 'react';
import { hojeIso } from '../../../utils/formatters';
import { atalhoDoPeriodo, periodoDoAtalho, ROTULO_ATALHO, type AtalhoPeriodo, type Periodo } from './periodos';
import './Financeiro.css';

/** Atalhos de período + datas livres. */
export function SeletorPeriodo({ valor, onChange }: { valor: Periodo; onChange: (p: Periodo) => void }) {
  const id = useId();
  const atalho = atalhoDoPeriodo(valor);
  return (
    <div className="seletor-periodo">
      <div className="segmentado" role="group" aria-label="Período">
        {(Object.keys(ROTULO_ATALHO) as AtalhoPeriodo[]).map(a => (
          <button key={a} type="button" className={atalho === a ? 'ativo' : ''} aria-pressed={atalho === a} onClick={() => onChange(periodoDoAtalho(a))}>
            {ROTULO_ATALHO[a]}
          </button>
        ))}
      </div>
      <div className="periodo-datas">
        <label htmlFor={`${id}-de`} className="sr-only">De</label>
        <input id={`${id}-de`} type="date" className="input" value={valor.de} max={valor.ate || hojeIso()}
          onChange={e => e.target.value && onChange({ ...valor, de: e.target.value })} />
        <span aria-hidden="true">a</span>
        <label htmlFor={`${id}-ate`} className="sr-only">Até</label>
        <input id={`${id}-ate`} type="date" className="input" value={valor.ate} min={valor.de}
          onChange={e => e.target.value && onChange({ ...valor, ate: e.target.value })} />
      </div>
    </div>
  );
}
