import { FilterX, HandCoins, Plus, Search } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../application/contexts/AuthContext';
import { useDebounce } from '../../../application/hooks/useDebounce';
import { useFetch } from '../../../application/hooks/useFetch';
import { useFiltrosUrl } from '../../../application/hooks/useFiltrosUrl';
import type { FormaPagamento, StatusContribuicao, TipoContribuicao } from '../../../domain/models/enums';
import type { FiltroContribuicoes } from '../../../domain/models/financeiro';
import { opcoes, ROTULO_FORMA_PAGAMENTO, ROTULO_STATUS_CONTRIBUICAO, ROTULO_TIPO_CONTRIBUICAO } from '../../../domain/models/rotulos';
import { contribuicaoService } from '../../../infrastructure/api/contribuicaoService';
import { formatarCompetencia, formatarData, formatarMoeda } from '../../../utils/formatters';
import { ajudaContribuicoes } from '../../ajuda/financeiro';
import { Esqueleto } from '../../components/comum/Carregando';
import { EmptyState } from '../../components/comum/EmptyState';
import { ErroCarregamento } from '../../components/comum/ErroCarregamento';
import { PageHeader } from '../../components/comum/PageHeader';
import { Paginacao } from '../../components/comum/Paginacao';
import { SeletorCongregacao } from '../../components/comum/SeletorCongregacao';
import { BadgeStatusContribuicao, Contribuinte } from '../../components/financeiro/Contribuinte';
import { descreverPeriodo, periodoDoAtalho } from '../../components/financeiro/periodos';
import { SeletorPeriodo } from '../../components/financeiro/SeletorPeriodo';
import './Financeiro.css';

const FILTROS = ['tipo', 'formaPagamento', 'status', 'congregacaoId', 'membroId', 'cultoId', 'busca'] as const;

export function Contribuicoes() {
  const { congregacaoFixa } = useAuth();
  const navigate = useNavigate();
  const { params, definir, limpar } = useFiltrosUrl();
  const [texto, setTexto] = useState(params.get('busca') ?? '');
  const busca = useDebounce(texto.trim());
  useEffect(() => {
    if ((params.get('busca') ?? '') !== busca) definir({ busca });
  }, [busca, params, definir]);

  const padrao = periodoDoAtalho('mes');
  const periodo = { de: params.get('de') ?? padrao.de, ate: params.get('ate') ?? padrao.ate };
  const filtro: FiltroContribuicoes = {
    de: periodo.de,
    ate: periodo.ate,
    tipo: (params.get('tipo') as TipoContribuicao) || undefined,
    formaPagamento: (params.get('formaPagamento') as FormaPagamento) || undefined,
    status: (params.get('status') as StatusContribuicao) || undefined,
    congregacaoId: params.get('congregacaoId') || undefined,
    membroId: params.get('membroId') || undefined,
    cultoId: params.get('cultoId') || undefined,
    busca: params.get('busca') || undefined,
    pagina: Number(params.get('pagina') ?? 1) || 1,
    tamanhoPagina: Number(params.get('tamanho') ?? 30) || 30,
  };
  const chave = JSON.stringify(filtro);
  const carregar = useCallback(() => contribuicaoService.listar(JSON.parse(chave) as FiltroContribuicoes), [chave]);
  const { data, erro, recarregar, carregando } = useFetch(carregar);

  const temFiltro = FILTROS.some(f => params.get(f));
  const lista = data?.pagina;

  return (
    <div className="page">
      <PageHeader
        ajuda={ajudaContribuicoes()}
        titulo="Contribuições"
        descricao="Tudo o que entrou, com recibo. Estornos ficam registrados e não somam no total."
        acoes={<Link to="/financeiro/lancar" className="btn btn-primary"><Plus size={17} /> Lançar contribuição</Link>}
      />

      <div className="card">
        <div className="card-body stack">
          <SeletorPeriodo valor={periodo} onChange={p => definir({ de: p.de, ate: p.ate })} />
          <div className="filtros-fin">
            <div className="field" style={{ gridColumn: 'span 2' }}>
              <label className="field-label" htmlFor="f-busca">Buscar</label>
              <div className="input-group">
                <span className="input-prefix"><Search size={16} aria-hidden="true" /></span>
                <input id="f-busca" className="input com-prefixo" placeholder="Nome ou nº do recibo" value={texto} onChange={e => setTexto(e.target.value)} />
              </div>
            </div>
            <FiltroSelect id="f-tipo" rotulo="Tipo" valor={params.get('tipo')} onChange={v => definir({ tipo: v })} opcoes={opcoes(ROTULO_TIPO_CONTRIBUICAO)} />
            <FiltroSelect id="f-forma" rotulo="Forma" valor={params.get('formaPagamento')} onChange={v => definir({ formaPagamento: v })} opcoes={opcoes(ROTULO_FORMA_PAGAMENTO)} />
            <FiltroSelect id="f-status" rotulo="Situação" valor={params.get('status')} onChange={v => definir({ status: v })} opcoes={opcoes(ROTULO_STATUS_CONTRIBUICAO)} />
            {!congregacaoFixa && (
              <div className="field">
                <label className="field-label" htmlFor="f-cong">Congregação</label>
                <SeletorCongregacao id="f-cong" valor={params.get('congregacaoId') ?? ''} onChange={v => definir({ congregacaoId: v })} rotuloTodas="Todas" />
              </div>
            )}
          </div>
          {(params.get('membroId') || params.get('cultoId')) && (
            <p className="small muted">
              Filtrando {params.get('membroId') ? 'por um membro' : 'por um culto'}.{' '}
              <button type="button" className="btn-link" onClick={() => definir({ membroId: null, cultoId: null })}>Remover</button>
            </p>
          )}
        </div>

        <div className="card-header" style={{ borderTop: '1px solid var(--line)' }}>
          <div className="total-filtro" aria-live="polite">
            <span className="muted small">Confirmado · {descreverPeriodo(periodo)}</span>
            <strong>{data ? formatarMoeda(data.totalConfirmadoNoFiltro) : '—'}</strong>
          </div>
          {temFiltro && <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setTexto(''); limpar(['de', 'ate']); }}><FilterX size={15} /> Limpar filtros</button>}
        </div>

        {erro ? <ErroCarregamento erro={erro} onTentar={recarregar} />
          : !lista ? <Esqueleto linhas={8} />
          : lista.itens.length === 0 ? (
            <EmptyState icone={HandCoins} titulo="Nenhuma contribuição encontrada"
              descricao={temFiltro ? 'Ajuste os filtros ou o período.' : `Nada lançado em: ${descreverPeriodo(periodo).toLowerCase()}.`}
              acao={<Link to="/financeiro/lancar" className="btn btn-primary"><Plus size={17} /> Lançar contribuição</Link>} />
          ) : (
            <>
              <div className={`table-wrap ${carregando ? 'atualizando' : ''}`}>
                <table className="table tabela-cartoes">
                  <thead>
                    <tr><th>Recibo</th><th>Data</th><th>Contribuinte</th><th>Tipo</th><th>Forma</th>{!congregacaoFixa && <th>Congregação</th>}<th className="text-right">Valor</th></tr>
                  </thead>
                  <tbody>
                    {lista.itens.map(c => (
                      <tr key={c.id} className={`clicavel ${c.status === 'Estornada' ? 'estornada' : ''}`} tabIndex={0}
                        onClick={() => navigate(`/financeiro/contribuicoes/${c.id}`)}
                        onKeyDown={e => { if (e.key === 'Enter') navigate(`/financeiro/contribuicoes/${c.id}`); }}>
                        <td className="num" data-rotulo="Recibo">nº {c.numero}</td>
                        <td className="nowrap" data-rotulo="Data">{formatarData(c.data)}</td>
                        <td data-rotulo="Contribuinte"><div><span className="cell-main"><Contribuinte c={c} /></span>{c.cultoDescricao && <div className="cell-sub">{c.cultoDescricao}</div>}</div></td>
                        <td data-rotulo="Tipo"><div>{ROTULO_TIPO_CONTRIBUICAO[c.tipo]}{c.competencia && c.tipo === 'Dizimo' && <div className="cell-sub">ref. {formatarCompetencia(c.competencia)}</div>}</div></td>
                        <td data-rotulo="Forma">{ROTULO_FORMA_PAGAMENTO[c.formaPagamento]}</td>
                        {!congregacaoFixa && <td data-rotulo="Congregação">{c.congregacaoNome}</td>}
                        <td className="text-right num nowrap" data-rotulo="Valor">
                          <div>{c.status === 'Estornada' ? <><s>{formatarMoeda(c.valor)}</s><div><BadgeStatusContribuicao status={c.status} /></div></> : <strong>{formatarMoeda(c.valor)}</strong>}</div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Paginacao pagina={lista.pagina} totalPaginas={lista.totalPaginas} total={lista.total} tamanhoPagina={lista.tamanhoPagina}
                onPagina={p => definir({ pagina: String(p) }, true)} onTamanho={t => definir({ tamanho: String(t) })} rotuloItens={['contribuição', 'contribuições']} />
            </>
          )}
      </div>
    </div>
  );
}

function FiltroSelect<T extends string>({ id, rotulo, valor, onChange, opcoes: ops }: { id: string; rotulo: string; valor: string | null; onChange: (v: string | null) => void; opcoes: [T, string][] }) {
  return (
    <div className="field">
      <label className="field-label" htmlFor={id}>{rotulo}</label>
      <select id={id} className="select" value={valor ?? ''} onChange={e => onChange(e.target.value || null)}>
        <option value="">Todos</option>
        {ops.map(([v, r]) => <option key={v} value={v}>{r}</option>)}
      </select>
    </div>
  );
}
