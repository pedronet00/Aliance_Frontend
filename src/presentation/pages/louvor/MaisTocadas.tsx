import { subMonths } from 'date-fns';
import { ChartNoAxesColumn } from 'lucide-react';
import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { useFetch } from '../../../application/hooks/useFetch';
import { useFiltrosUrl } from '../../../application/hooks/useFiltrosUrl';
import { musicaService } from '../../../infrastructure/api/musicaService';
import { formatarData, hojeIso, paraDataIso } from '../../../utils/formatters';
import { ajudaMaisTocadas } from '../../ajuda/musicas';
import { Esqueleto } from '../../components/comum/Carregando';
import { EmptyState } from '../../components/comum/EmptyState';
import { ErroCarregamento } from '../../components/comum/ErroCarregamento';
import { PageHeader } from '../../components/comum/PageHeader';
import { SeletorPeriodo } from '../../components/financeiro/SeletorPeriodo';
import '../../components/louvor/Louvor.css';

const TOP = 20;

export function MaisTocadas() {
  const { params, definir } = useFiltrosUrl();
  // Mesmo padrão da API: últimos três meses.
  const [padrao] = useState(() => ({ de: paraDataIso(subMonths(new Date(), 3)), ate: hojeIso() }));
  const de = params.get('de') ?? padrao.de;
  const ate = params.get('ate') ?? padrao.ate;
  const carregar = useCallback(() => musicaService.maisTocadas({ de, ate, top: TOP }), [de, ate]);
  const { data, erro, recarregar, carregando } = useFetch(carregar);
  const max = Math.max(...(data ?? []).map(m => m.vezes), 1);

  return (
    <div className="page page-narrow">
      <PageHeader ajuda={ajudaMaisTocadas()} voltar={{ para: '/louvor/musicas', rotulo: 'Músicas' }} titulo="Mais tocadas" descricao={`As ${TOP} músicas mais usadas nos cultos do período.`} />
      <div className="card">
        <div className="card-header"><SeletorPeriodo valor={{ de, ate }} onChange={p => definir({ de: p.de, ate: p.ate })} /></div>
        {erro ? <ErroCarregamento erro={erro} onTentar={recarregar} />
          : !data ? <Esqueleto linhas={6} />
          : data.length === 0 ? <EmptyState icone={ChartNoAxesColumn} titulo="Nenhuma música tocada neste período" descricao="Conta o repertório dos cultos que já aconteceram. Monte o repertório na página de cada culto." />
          : (
            <ol className={`mais-tocadas ${carregando ? 'atualizando' : ''}`}>
              {data.map((m, i) => (
                <li key={m.musicaId}>
                  <span className="mais-tocadas-posicao" aria-hidden="true">{i + 1}</span>
                  <div>
                    <div className="barra-h-topo">
                      <span><Link to={`/louvor/musicas/${m.musicaId}`} className="cell-main">{m.titulo}</Link>{m.artista && <span className="cell-sub"> · {m.artista}</span>}</span>
                      <span className="barra-h-valor nowrap">{m.vezes} {m.vezes === 1 ? 'vez' : 'vezes'}</span>
                    </div>
                    <div className="barra-h-trilho" aria-hidden="true"><div className="barra-h-preenchimento" style={{ width: `${(m.vezes / max) * 100}%` }} /></div>
                    <span className="cell-sub">Última vez em {formatarData(m.ultimaVez)}</span>
                  </div>
                </li>
              ))}
            </ol>
          )}
      </div>
    </div>
  );
}
