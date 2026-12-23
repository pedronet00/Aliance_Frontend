import { formatarPercentual } from '../../../utils/formatters';
import '../financeiro/Financeiro.css';

export interface ItemBarra { chave: string; rotulo: string; valor: number; detalhe?: string; }

/** Participação por categoria: barra proporcional ao maior valor, com valor e percentual do total escritos. */
export function BarrasHorizontais({ itens, formatar, rotulo }: { itens: ItemBarra[]; formatar: (v: number) => string; rotulo: string }) {
  const total = itens.reduce((s, i) => s + i.valor, 0);
  const max = Math.max(...itens.map(i => i.valor), 0);
  const ordenados = [...itens].sort((a, b) => b.valor - a.valor);
  return (
    <ul className="barras-h" aria-label={rotulo}>
      {ordenados.map(i => (
        <li key={i.chave}>
          <div className="barra-h-topo">
            <span>{i.rotulo}{i.detalhe && <span className="cell-sub"> · {i.detalhe}</span>}</span>
            <span className="barra-h-valor">{formatar(i.valor)}<small>{total ? formatarPercentual((i.valor / total) * 100) : ''}</small></span>
          </div>
          <div className="barra-h-trilho" aria-hidden="true">
            <div className="barra-h-preenchimento" style={{ width: `${max ? (i.valor / max) * 100 : 0}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
