import { HandCoins, List, Plus, Users } from 'lucide-react';
import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../application/contexts/AuthContext';
import { useFetch } from '../../../application/hooks/useFetch';
import { useFiltrosUrl } from '../../../application/hooks/useFiltrosUrl';
import { ROTULO_FORMA_PAGAMENTO, ROTULO_TIPO_CONTRIBUICAO } from '../../../domain/models/rotulos';
import { contribuicaoService } from '../../../infrastructure/api/contribuicaoService';
import { formatarMoeda, formatarNumero } from '../../../utils/formatters';
import { ajudaResumoFinanceiro } from '../../ajuda/financeiro';
import { Esqueleto } from '../../components/comum/Carregando';
import { EmptyState } from '../../components/comum/EmptyState';
import { ErroCarregamento } from '../../components/comum/ErroCarregamento';
import { PageHeader } from '../../components/comum/PageHeader';
import { SeletorCongregacao } from '../../components/comum/SeletorCongregacao';
import { descreverPeriodo, periodoDoAtalho } from '../../components/financeiro/periodos';
import { SeletorPeriodo } from '../../components/financeiro/SeletorPeriodo';
import { BarrasHorizontais } from '../../components/graficos/BarrasHorizontais';
import './Financeiro.css';

export function ResumoFinanceiro() {
  const { congregacaoFixa } = useAuth();
  const { params, definir } = useFiltrosUrl();
  const padrao = periodoDoAtalho('mes');
  const de = params.get('de') ?? padrao.de;
  const ate = params.get('ate') ?? padrao.ate;
  const congregacaoId = params.get('congregacaoId') ?? '';

  const carregar = useCallback(() => contribuicaoService.resumo({ de, ate, congregacaoId: congregacaoId || undefined }), [de, ate, congregacaoId]);
  const { data: r, erro, recarregar, carregando } = useFetch(carregar);

  const linkLista = (extra: Record<string, string> = {}) => {
    const q = new URLSearchParams({ de, ate, ...(congregacaoId ? { congregacaoId } : {}), ...extra });
    return `/financeiro/contribuicoes?${q}`;
  };

  return (
    <div className="page">
      <PageHeader
        ajuda={ajudaResumoFinanceiro()}
        titulo="Resumo financeiro"
        descricao="Entradas confirmadas no período. Estornos aparecem à parte."
        acoes={<>
          <Link to="/financeiro/dizimistas" className="btn btn-secondary"><Users size={16} /> Dizimistas</Link>
          <Link to="/financeiro/lancar" className="btn btn-primary"><Plus size={17} /> Lançar contribuição</Link>
        </>}
      />

      <div className="card card-body row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <SeletorPeriodo valor={{ de, ate }} onChange={p => definir({ de: p.de, ate: p.ate })} />
        {!congregacaoFixa && (
          <div style={{ minWidth: 220 }}>
            <label className="sr-only" htmlFor="resumo-cong">Congregação</label>
            <SeletorCongregacao id="resumo-cong" valor={congregacaoId} onChange={v => definir({ congregacaoId: v })} />
          </div>
        )}
      </div>

      {erro ? <div className="card"><ErroCarregamento erro={erro} onTentar={recarregar} /></div>
        : !r ? <div className="card"><Esqueleto linhas={6} /></div>
        : (
          <div className={`stack ${carregando ? 'atualizando' : ''}`}>
            <div className="tiles-resumo">
              <div className="card tile-resumo tile-resumo-destaque">
                <span className="tile-resumo-rotulo">Total confirmado · {descreverPeriodo({ de, ate }).toLowerCase()}</span>
                <span className="tile-resumo-valor">{formatarMoeda(r.totalConfirmado)}</span>
                <span className="cell-sub">{formatarNumero(r.quantidade)} {r.quantidade === 1 ? 'lançamento' : 'lançamentos'}</span>
              </div>
              <div className="card tile-resumo">
                <span className="tile-resumo-rotulo">Dizimistas que contribuíram</span>
                <span className="tile-resumo-valor">{formatarNumero(r.dizimistasQueContribuiram)}</span>
                <Link to="/financeiro/dizimistas" className="small">Ver regularidade</Link>
              </div>
              <div className="card tile-resumo">
                <span className="tile-resumo-rotulo">Dízimo médio por dizimista</span>
                <span className="tile-resumo-valor">{formatarMoeda(r.ticketMedioDizimo)}</span>
                <span className="cell-sub">total de dízimos ÷ dizimistas</span>
              </div>
              <div className="card tile-resumo">
                <span className="tile-resumo-rotulo">Estornado</span>
                <span className="tile-resumo-valor">{formatarMoeda(r.totalEstornado)}</span>
                {r.totalEstornado > 0 ? <Link to={linkLista({ status: 'Estornada' })} className="small">Ver estornos</Link> : <span className="cell-sub">nenhum estorno</span>}
              </div>
            </div>

            {r.quantidade === 0 ? (
              <div className="card">
                <EmptyState icone={HandCoins} titulo="Nenhuma entrada no período" descricao="Escolha outro período ou lance as contribuições."
                  acao={<Link to="/financeiro/lancar" className="btn btn-primary"><Plus size={17} /> Lançar contribuição</Link>} />
              </div>
            ) : (
              <div className="grid-2">
                <section className="card">
                  <div className="card-header"><h3>Por tipo</h3><Link to={linkLista()} className="small"><List size={14} aria-hidden="true" /> Lançamentos</Link></div>
                  <div className="card-body">
                    <BarrasHorizontais rotulo="Total por tipo de contribuição" formatar={formatarMoeda}
                      itens={r.porTipo.map(t => ({ chave: t.chave, rotulo: ROTULO_TIPO_CONTRIBUICAO[t.chave], valor: t.total, detalhe: `${t.quantidade}×` }))} />
                  </div>
                </section>
                <section className="card">
                  <div className="card-header"><h3>Por forma de pagamento</h3></div>
                  <div className="card-body">
                    <BarrasHorizontais rotulo="Total por forma de pagamento" formatar={formatarMoeda}
                      itens={r.porFormaPagamento.map(t => ({ chave: t.chave, rotulo: ROTULO_FORMA_PAGAMENTO[t.chave], valor: t.total, detalhe: `${t.quantidade}×` }))} />
                  </div>
                </section>
                {!congregacaoFixa && !congregacaoId && r.porCongregacao.length > 1 && (
                  <section className="card">
                    <div className="card-header"><h3>Por congregação</h3></div>
                    <div className="card-body">
                      <BarrasHorizontais rotulo="Total por congregação" formatar={formatarMoeda}
                        itens={r.porCongregacao.map(t => ({ chave: t.chave, rotulo: t.chave, valor: t.total, detalhe: `${t.quantidade}×` }))} />
                    </div>
                  </section>
                )}
              </div>
            )}
          </div>
        )}
    </div>
  );
}
