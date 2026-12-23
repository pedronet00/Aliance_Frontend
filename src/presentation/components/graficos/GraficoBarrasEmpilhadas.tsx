import { useId, useState } from 'react';
import './Graficos.css';

export interface SerieGrafico {
  chave: string;
  rotulo: string;
  cor: string;
}

export interface PontoGrafico {
  rotulo: string;
  /** Rótulo completo para tooltip e tabela (ex.: "Março"). */
  rotuloCompleto?: string;
  valores: Record<string, number>;
}

interface Props {
  series: SerieGrafico[];
  pontos: PontoGrafico[];
  formatar: (v: number) => string;
  formatarEixo?: (v: number) => string;
  titulo: string;
  altura?: number;
}

function escalaBonita(max: number) {
  if (max <= 0) return { topo: 1, passos: [0, 1] };
  const bruto = max / 4;
  const mag = 10 ** Math.floor(Math.log10(bruto));
  const passo = [1, 2, 2.5, 5, 10].map(m => m * mag).find(p => p >= bruto) ?? bruto;
  const topo = Math.ceil(max / passo) * passo;
  const passos: number[] = [];
  for (let v = 0; v <= topo + passo / 2; v += passo) passos.push(v);
  return { topo, passos };
}

/** Barras empilhadas em SVG próprio, com tooltip por barra, legenda e tabela alternativa. */
export function GraficoBarrasEmpilhadas({ series, pontos, formatar, formatarEixo = formatar, titulo, altura = 220 }: Props) {
  const [ativo, setAtivo] = useState<number | null>(null);
  const [tabela, setTabela] = useState(false);
  const idTitulo = useId();
  const totais = pontos.map(p => series.reduce((s, se) => s + (p.valores[se.chave] ?? 0), 0));
  const { topo, passos } = escalaBonita(Math.max(...totais, 0));

  const larguraTotal = 640;
  const margem = { esq: 56, dir: 8, topo: 12, base: 26 };
  const areaL = larguraTotal - margem.esq - margem.dir;
  const areaA = altura - margem.topo - margem.base;
  const banda = areaL / Math.max(pontos.length, 1);
  const larguraBarra = Math.min(28, banda * 0.6);
  const y = (v: number) => margem.topo + areaA - (v / topo) * areaA;

  return (
    <figure className="grafico" aria-labelledby={idTitulo}>
      <div className="grafico-topo">
        <figcaption id={idTitulo} className="grafico-titulo">{titulo}</figcaption>
        <div className="grafico-controles">
          {series.length > 1 && (
            <ul className="grafico-legenda" aria-label="Legenda">
              {series.map(s => <li key={s.chave}><span className="legenda-cor" style={{ background: s.cor }} aria-hidden="true" />{s.rotulo}</li>)}
            </ul>
          )}
          <button type="button" className="btn-link small" onClick={() => setTabela(t => !t)} aria-pressed={tabela}>
            {tabela ? 'Ver gráfico' : 'Ver tabela'}
          </button>
        </div>
      </div>

      {tabela ? (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Período</th>{series.map(s => <th key={s.chave} className="text-right">{s.rotulo}</th>)}<th className="text-right">Total</th></tr></thead>
            <tbody>
              {pontos.map((p, i) => (
                <tr key={p.rotulo}>
                  <td>{p.rotuloCompleto ?? p.rotulo}</td>
                  {series.map(s => <td key={s.chave} className="text-right num">{formatar(p.valores[s.chave] ?? 0)}</td>)}
                  <td className="text-right num"><strong>{formatar(totais[i])}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grafico-area" onMouseLeave={() => setAtivo(null)}>
          <svg viewBox={`0 0 ${larguraTotal} ${altura}`} role="img" aria-label={`${titulo}. Use "Ver tabela" para os valores.`}>
            {passos.map(v => (
              <g key={v}>
                <line x1={margem.esq} x2={larguraTotal - margem.dir} y1={y(v)} y2={y(v)} className={v === 0 ? 'grafico-base' : 'grafico-grade'} />
                <text x={margem.esq - 8} y={y(v)} className="grafico-eixo" textAnchor="end" dominantBaseline="middle">{formatarEixo(v)}</text>
              </g>
            ))}
            {pontos.map((p, i) => {
              const cx = margem.esq + banda * i + banda / 2;
              let acumulado = 0;
              const segmentos = series.map(s => {
                const v = p.valores[s.chave] ?? 0;
                const y1 = y(acumulado + v);
                const y0 = y(acumulado);
                acumulado += v;
                return { s, v, y: y1, h: Math.max(0, y0 - y1) };
              }).filter(seg => seg.v > 0);
              return (
                <g key={p.rotulo} className={ativo !== null && ativo !== i ? 'apagado' : ''}>
                  {segmentos.map((seg, k) => {
                    const ultimo = k === segmentos.length - 1;
                    // 2px de respiro entre segmentos; ponta arredondada só no topo.
                    const h = Math.max(seg.h - (ultimo ? 0 : 2), 1);
                    return ultimo
                      ? <path key={seg.s.chave} d={barraArredondada(cx - larguraBarra / 2, seg.y, larguraBarra, h, 4)} fill={seg.s.cor} />
                      : <rect key={seg.s.chave} x={cx - larguraBarra / 2} y={seg.y + 2} width={larguraBarra} height={h} fill={seg.s.cor} />;
                  })}
                  <text x={cx} y={altura - 8} className="grafico-eixo" textAnchor="middle">{p.rotulo}</text>
                  <rect
                    x={margem.esq + banda * i} y={margem.topo} width={banda} height={areaA} fill="transparent"
                    onMouseEnter={() => setAtivo(i)} onFocus={() => setAtivo(i)} onBlur={() => setAtivo(null)} tabIndex={0}
                    aria-label={`${p.rotuloCompleto ?? p.rotulo}: ${series.map(s => `${s.rotulo} ${formatar(p.valores[s.chave] ?? 0)}`).join(', ')}`}
                    className="grafico-alvo"
                  />
                </g>
              );
            })}
          </svg>
          {ativo !== null && (
            <div className="grafico-tooltip" role="status" style={{ left: `${((margem.esq + banda * ativo + banda / 2) / larguraTotal) * 100}%` }}>
              <strong>{pontos[ativo].rotuloCompleto ?? pontos[ativo].rotulo}</strong>
              {series.map(s => (
                <span key={s.chave} className="grafico-tooltip-linha">
                  <span className="legenda-cor" style={{ background: s.cor }} aria-hidden="true" />{s.rotulo}
                  <span className="num">{formatar(pontos[ativo].valores[s.chave] ?? 0)}</span>
                </span>
              ))}
              {series.length > 1 && <span className="grafico-tooltip-linha total">Total <span className="num">{formatar(totais[ativo])}</span></span>}
            </div>
          )}
        </div>
      )}
    </figure>
  );
}

function barraArredondada(x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, h, w / 2);
  return `M${x},${y + h} V${y + rr} Q${x},${y} ${x + rr},${y} H${x + w - rr} Q${x + w},${y} ${x + w},${y + rr} V${y + h} Z`;
}
