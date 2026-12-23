import { Download, FileText, HandCoins, Receipt } from 'lucide-react';
import { useCallback, useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { useFetch } from '../../../application/hooks/useFetch';
import type { Id } from '../../../domain/models/common';
import { ROTULO_FORMA_PAGAMENTO, ROTULO_TIPO_CONTRIBUICAO } from '../../../domain/models/rotulos';
import { membroService } from '../../../infrastructure/api/membroService';
import { errorMessage } from '../../../utils/apiErrors';
import { abrirArquivo, baixarArquivo } from '../../../utils/arquivos';
import { formatarCompetencia, formatarData, formatarMoeda, nomeDoMes, nomeDoMesCurto } from '../../../utils/formatters';
import { Badge } from '../comum/Badge';
import { Botao } from '../comum/Botao';
import { Esqueleto } from '../comum/Carregando';
import { EmptyState } from '../comum/EmptyState';
import { ErroCarregamento } from '../comum/ErroCarregamento';
import { Paginacao } from '../comum/Paginacao';
import { GraficoBarrasEmpilhadas } from '../graficos/GraficoBarrasEmpilhadas';

const moedaCurta = (v: number) => (v >= 1000 ? `R$ ${(v / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mil` : `R$ ${v.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}`);

export function AbaFinanceiro({ membroId }: { membroId: Id }) {
  const anoAtual = new Date().getFullYear();
  const [ano, setAno] = useState(anoAtual);
  const [pagina, setPagina] = useState(1);
  const [baixando, setBaixando] = useState<'abrir' | 'baixar' | null>(null);

  const carregarResumo = useCallback(() => membroService.financeiro(membroId, ano), [membroId, ano]);
  const { data: fin, erro, recarregar } = useFetch(carregarResumo);
  const carregarLista = useCallback(
    () => membroService.contribuicoes(membroId, { de: `${ano}-01-01`, ate: `${ano}-12-31`, pagina, tamanhoPagina: 15 }),
    [membroId, ano, pagina],
  );
  const { data: lista, erro: erroLista } = useFetch(carregarLista);

  const informe = async (modo: 'abrir' | 'baixar') => {
    setBaixando(modo);
    try {
      const arquivo = await membroService.informeAnual(membroId, ano);
      if (modo === 'abrir') abrirArquivo(arquivo); else baixarArquivo(arquivo);
    } catch (err) {
      toast.error(errorMessage(err, 'Não foi possível gerar o informe.'));
    } finally {
      setBaixando(null);
    }
  };

  if (erro) return <div className="card"><ErroCarregamento erro={erro} onTentar={recarregar} /></div>;
  if (!fin) return <div className="card"><Esqueleto linhas={6} /></div>;

  const anos = Array.from(new Set([anoAtual, ...fin.anosComContribuicao, ano])).sort((a, b) => b - a);
  const mesesAteAgora = ano === anoAtual ? new Date().getMonth() + 1 : 12;

  return (
    <div className="stack">
      <div className="card card-body row" style={{ justifyContent: 'space-between' }}>
        <div className="row">
          <label htmlFor="fin-ano" className="field-label">Ano</label>
          <select id="fin-ano" className="select" style={{ width: 'auto' }} value={ano} onChange={e => { setAno(Number(e.target.value)); setPagina(1); }}>
            {anos.map(a => <option key={a} value={a}>{a}</option>)}
          </select>
        </div>
        <div className="row">
          <span className="muted small">Informe de contribuições {ano} (PDF)</span>
          <Botao variante="secondary" tamanho="sm" icone={<FileText size={15} />} carregando={baixando === 'abrir'} disabled={!!baixando} onClick={() => informe('abrir')}>Abrir</Botao>
          <Botao variante="secondary" tamanho="sm" icone={<Download size={15} />} carregando={baixando === 'baixar'} disabled={!!baixando} onClick={() => informe('baixar')}>Baixar</Botao>
        </div>
      </div>

      <div className="tiles-fin">
        <div className="card tile-fin"><span className="tile-fin-rotulo">Total em {ano}</span><span className="tile-fin-valor num">{formatarMoeda(fin.totalAno)}</span></div>
        <div className="card tile-fin">
          <span className="tile-fin-rotulo">Meses com dízimo</span>
          <span className="tile-fin-valor num">{fin.mesesComDizimo} <span className="muted small">de {mesesAteAgora}</span></span>
        </div>
        <div className="card tile-fin">
          <span className="tile-fin-rotulo">Última contribuição</span>
          <span className="tile-fin-valor">{fin.ultimaContribuicao ? formatarMoeda(fin.ultimaContribuicao.valor) : '—'}</span>
          {fin.ultimaContribuicao && <span className="cell-sub">{ROTULO_TIPO_CONTRIBUICAO[fin.ultimaContribuicao.tipo]} · {formatarData(fin.ultimaContribuicao.data)}</span>}
        </div>
        <div className="card tile-fin">
          <span className="tile-fin-rotulo">Total desde o início</span>
          <span className="tile-fin-valor num">{formatarMoeda(fin.totalHistorico)}</span>
          {fin.primeiraContribuicao && <span className="cell-sub">desde {formatarData(fin.primeiraContribuicao)}</span>}
        </div>
      </div>

      <section className="card card-body">
        <GraficoBarrasEmpilhadas
          titulo={`Contribuições mês a mês em ${ano}`}
          series={[{ chave: 'dizimo', rotulo: 'Dízimo', cor: 'var(--chart-1)' }, { chave: 'ofertas', rotulo: 'Ofertas e outras', cor: 'var(--chart-2)' }]}
          pontos={fin.meses.map(m => ({ rotulo: nomeDoMesCurto(m.mes), rotuloCompleto: `${nomeDoMes(m.mes)}/${ano}`, valores: { dizimo: m.dizimo, ofertas: m.ofertas } }))}
          formatar={formatarMoeda}
          formatarEixo={moedaCurta}
        />
      </section>

      <section className="card card-body">
        <h3 className="titulo-bloco">Regularidade do dízimo em {ano}</h3>
        <p className="muted small" style={{ marginBottom: 12 }}>
          Conta pela competência (o mês a que o dízimo se refere).{fin.dizimista ? '' : ' Esta pessoa não está marcada como dizimista.'}
          {fin.valorReferenciaDizimo ? ` Referência: ${formatarMoeda(fin.valorReferenciaDizimo)}.` : ''}
        </p>
        <ol className="regularidade">
          {fin.meses.map(m => {
            const futuro = ano === anoAtual && m.mes > mesesAteAgora;
            const estado = m.dizimoEntregue ? 'entregue' : futuro ? 'futuro' : 'pendente';
            return (
              <li key={m.mes} className={`regularidade-mes ${estado}`} title={`${nomeDoMes(m.mes)}: ${m.dizimoEntregue ? `dízimo entregue (${formatarMoeda(m.dizimo)})` : futuro ? 'mês ainda não chegou' : 'sem dízimo'}`}>
                <span className="regularidade-rotulo">{nomeDoMesCurto(m.mes)}</span>
                <span className="regularidade-icone" aria-hidden="true">{m.dizimoEntregue ? '✓' : futuro ? '·' : '—'}</span>
                <span className="sr-only">{m.dizimoEntregue ? 'entregue' : futuro ? 'futuro' : 'sem dízimo'}</span>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="card">
        <div className="card-header">
          <h3>Contribuições em {ano}</h3>
          <div className="row" style={{ gap: 12 }}>
            <Link to={`/financeiro/contribuicoes?membroId=${membroId}&de=${ano}-01-01&ate=${ano}-12-31`} className="small">Abrir no financeiro</Link>
            <Link to={`/financeiro/lancar?membroId=${membroId}`} className="btn btn-soft btn-sm">Lançar</Link>
          </div>
        </div>
        {erroLista ? <ErroCarregamento erro={erroLista} compacto />
          : !lista ? <Esqueleto linhas={4} />
          : lista.pagina.itens.length === 0 ? <EmptyState compacto icone={HandCoins} titulo={`Nenhuma contribuição em ${ano}`} />
          : (
            <>
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th>Data</th><th>Recibo</th><th>Tipo</th><th>Forma</th><th className="text-right">Valor</th></tr></thead>
                  <tbody>
                    {lista.pagina.itens.map(c => (
                      <tr key={c.id} className={c.status === 'Estornada' ? 'estornada' : ''}>
                        <td className="nowrap">{formatarData(c.data)}</td>
                        <td><Link to={`/financeiro/contribuicoes/${c.id}`} className="num"><Receipt size={13} aria-hidden="true" /> nº {c.numero}</Link></td>
                        <td>
                          {ROTULO_TIPO_CONTRIBUICAO[c.tipo]}
                          {c.tipo === 'Dizimo' && c.competencia && <div className="cell-sub">ref. {formatarCompetencia(c.competencia)}</div>}
                        </td>
                        <td>{ROTULO_FORMA_PAGAMENTO[c.formaPagamento]}</td>
                        <td className="text-right num nowrap">
                          {c.status === 'Estornada' ? <><s>{formatarMoeda(c.valor)}</s> <Badge tom="danger">Estornada</Badge></> : formatarMoeda(c.valor)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot><tr><td colSpan={4}>Total confirmado no ano</td><td className="text-right num">{formatarMoeda(lista.totalConfirmadoNoFiltro)}</td></tr></tfoot>
                </table>
              </div>
              <Paginacao pagina={lista.pagina.pagina} totalPaginas={lista.pagina.totalPaginas} total={lista.pagina.total} tamanhoPagina={lista.pagina.tamanhoPagina}
                onPagina={setPagina} rotuloItens={['contribuição', 'contribuições']} />
            </>
          )}
      </section>
    </div>
  );
}
