import { HandHeart, Search } from 'lucide-react';
import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../application/contexts/AuthContext';
import { useFetch } from '../../../application/hooks/useFetch';
import { useFiltrosUrl } from '../../../application/hooks/useFiltrosUrl';
import type { RegularidadeDizimistaResponse } from '../../../domain/models/financeiro';
import { contribuicaoService } from '../../../infrastructure/api/contribuicaoService';
import { formatarCompetencia, formatarMoeda, nomeDoMes, nomeDoMesCurto } from '../../../utils/formatters';
import { ajudaDizimistas } from '../../ajuda/financeiro';
import { Badge } from '../../components/comum/Badge';
import { Esqueleto } from '../../components/comum/Carregando';
import { EmptyState } from '../../components/comum/EmptyState';
import { ErroCarregamento } from '../../components/comum/ErroCarregamento';
import { PageHeader } from '../../components/comum/PageHeader';
import { SeletorCongregacao } from '../../components/comum/SeletorCongregacao';
import './Financeiro.css';

type Situacao = 'todos' | 'emDia' | 'atencao';

const MESES = Array.from({ length: 12 }, (_, i) => i + 1);

/** Regularidade do dízimo por pessoa no ano (pela competência). */
export function Dizimistas() {
  const { congregacaoFixa } = useAuth();
  const { params, definir } = useFiltrosUrl();
  const anoAtual = new Date().getFullYear();
  const ano = Number(params.get('ano') ?? anoAtual) || anoAtual;
  const congregacaoId = params.get('congregacaoId') ?? '';
  const situacao = (params.get('situacao') as Situacao) || 'todos';
  const [texto, setTexto] = useState('');

  const carregar = useCallback(() => contribuicaoService.dizimistas({ ano, congregacaoId: congregacaoId || undefined }), [ano, congregacaoId]);
  const { data, erro, recarregar, carregando } = useFetch(carregar);

  const mesAtual = new Date().getMonth() + 1;
  // Até que mês o ano "já aconteceu".
  const mesLimite = ano < anoAtual ? 12 : ano === anoAtual ? mesAtual : 0;
  // "Em dia": entregou o mês atual ou o anterior (o dízimo do mês costuma vir no começo do seguinte).
  const emDia = (d: RegularidadeDizimistaResponse) =>
    mesLimite === 0 || d.mesesEntregues.includes(mesLimite) || (mesLimite > 1 && d.mesesEntregues.includes(mesLimite - 1));

  const todos = data ?? [];
  const qtdEmDia = todos.filter(emDia).length;
  const termo = texto.trim().toLocaleLowerCase('pt-BR');
  const lista = todos
    .filter(d => !termo || d.nome.toLocaleLowerCase('pt-BR').includes(termo))
    .filter(d => situacao === 'todos' || (situacao === 'emDia' ? emDia(d) : !emDia(d)))
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  const totalAno = todos.reduce((s, d) => s + d.totalAno, 0);

  return (
    <div className="page">
      <PageHeader
        ajuda={ajudaDizimistas()}
        titulo="Dizimistas"
        descricao="Quem está marcado como dizimista e em quais meses entregou o dízimo (pelo mês de referência)."
        voltar={{ para: '/financeiro/resumo', rotulo: 'Resumo financeiro' }}
      />

      <div className="card">
        <div className="card-body row" style={{ flexWrap: 'wrap', gap: 12 }}>
          <div className="field" style={{ width: 110 }}>
            <label className="field-label" htmlFor="diz-ano">Ano</label>
            <select id="diz-ano" className="select" value={ano} onChange={e => definir({ ano: e.target.value === String(anoAtual) ? null : e.target.value })}>
              {Array.from({ length: 6 }, (_, i) => anoAtual - i).map(a => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>
          {!congregacaoFixa && (
            <div className="field" style={{ minWidth: 200 }}>
              <label className="field-label" htmlFor="diz-cong">Congregação</label>
              <SeletorCongregacao id="diz-cong" valor={congregacaoId} onChange={v => definir({ congregacaoId: v })} />
            </div>
          )}
          <div className="field" style={{ flex: 1, minWidth: 200 }}>
            <label className="field-label" htmlFor="diz-busca">Buscar</label>
            <div className="input-group">
              <span className="input-prefix"><Search size={16} aria-hidden="true" /></span>
              <input id="diz-busca" className="input com-prefixo" placeholder="Nome" value={texto} onChange={e => setTexto(e.target.value)} />
            </div>
          </div>
          <div className="field">
            <span className="field-label" id="diz-sit">Mostrar</span>
            <div className="segmentado" role="group" aria-labelledby="diz-sit">
              {([['todos', `Todos (${todos.length})`], ['emDia', `Em dia (${qtdEmDia})`], ['atencao', `Sem entrega recente (${todos.length - qtdEmDia})`]] as const).map(([v, r]) => (
                <button key={v} type="button" className={situacao === v ? 'ativo' : ''} aria-pressed={situacao === v} onClick={() => definir({ situacao: v === 'todos' ? null : v })}>{r}</button>
              ))}
            </div>
          </div>
        </div>

        <div className="card-header" style={{ borderTop: '1px solid var(--line)' }}>
          <div className="legenda-dizimo" aria-hidden="true">
            <span><span className="marca-mes entregue">✓</span> Entregue</span>
            <span><span className="marca-mes pendente">–</span> Sem dízimo</span>
          </div>
          <span className="small muted">Total de dízimos em {ano}: <strong className="num" style={{ color: 'var(--ink)' }}>{formatarMoeda(totalAno)}</strong></span>
        </div>

        {erro ? <ErroCarregamento erro={erro} onTentar={recarregar} />
          : !data ? <Esqueleto linhas={6} />
          : lista.length === 0 ? (
            <EmptyState icone={HandHeart} titulo={todos.length === 0 ? 'Nenhum dizimista marcado' : 'Ninguém neste filtro'}
              descricao={todos.length === 0 ? 'Marque quem é dizimista na ficha do membro (Ações → Dizimista).' : undefined} />
          ) : (
            <div className={`table-wrap ${carregando ? 'atualizando' : ''}`}>
              <table className="table tabela-dizimistas">
                <caption className="sr-only">Meses com dízimo entregue em {ano}, por dizimista</caption>
                <thead>
                  <tr>
                    <th className="col-nome">Nome</th>
                    {MESES.map(m => <th key={m} className="mes" scope="col"><abbr title={nomeDoMes(m)}>{nomeDoMesCurto(m)}</abbr></th>)}
                    <th className="text-right">Meses</th>
                    <th className="text-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {lista.map(d => {
                    const entregues = new Set(d.mesesEntregues);
                    return (
                      <tr key={d.membroId}>
                        <th scope="row" className="col-nome" style={{ fontWeight: 'normal' }}>
                          <Link to={`/membros/${d.membroId}?aba=financeiro`} className="cell-main">{d.nome}</Link>
                          <div className="cell-sub">
                            {!congregacaoFixa && `${d.congregacaoNome} · `}
                            {d.ultimaCompetencia ? `último: ${formatarCompetencia(d.ultimaCompetencia)}` : 'nenhum dízimo ainda'}
                            {!emDia(d) && <> <Badge tom="gold">sem entrega recente</Badge></>}
                          </div>
                        </th>
                        {MESES.map(m => {
                          const ok = entregues.has(m);
                          const estado = ok ? 'entregue' : m > mesLimite ? 'futuro' : 'pendente';
                          return (
                            <td key={m} className="mes">
                              <span className={`marca-mes ${estado}`} title={`${nomeDoMes(m)}: ${ok ? 'entregue' : estado === 'futuro' ? 'ainda não chegou' : 'sem dízimo'}`}>
                                {ok ? '✓' : estado === 'futuro' ? '·' : '–'}
                              </span>
                              <span className="sr-only">{ok ? 'entregue' : 'não'}</span>
                            </td>
                          );
                        })}
                        <td className="text-right num">{d.mesesEntregues.length}</td>
                        <td className="text-right num nowrap">
                          {formatarMoeda(d.totalAno)}
                          {d.valorReferencia ? <div className="cell-sub">ref. {formatarMoeda(d.valorReferencia)}</div> : null}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
      </div>
    </div>
  );
}
