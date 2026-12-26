import { ChartNoAxesColumn, FilterX, Music, Plus, Search } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDebounce } from '../../../application/hooks/useDebounce';
import { useFetch } from '../../../application/hooks/useFetch';
import { useFiltrosUrl } from '../../../application/hooks/useFiltrosUrl';
import { usePodeLouvor } from '../../../application/hooks/usePodeLouvor';
import type { OrdenacaoMusicas } from '../../../domain/models/enums';
import type { FiltroMusicas } from '../../../domain/models/louvor';
import { opcoes, ROTULO_ORDENACAO_MUSICAS } from '../../../domain/models/rotulos';
import { musicaService } from '../../../infrastructure/api/musicaService';
import { formatarData } from '../../../utils/formatters';
import { ajudaMusicas } from '../../ajuda/musicas';
import { Badge } from '../../components/comum/Badge';
import { Botao } from '../../components/comum/Botao';
import { Campo } from '../../components/comum/Campo';
import { Esqueleto } from '../../components/comum/Carregando';
import { EmptyState } from '../../components/comum/EmptyState';
import { ErroCarregamento } from '../../components/comum/ErroCarregamento';
import { PageHeader } from '../../components/comum/PageHeader';
import { Paginacao } from '../../components/comum/Paginacao';
import { SeletorTom } from '../../components/louvor/SeletorTom';
import '../../components/louvor/Louvor.css';

export function Musicas() {
  const { podeLouvor } = usePodeLouvor();
  const { params, definir, limpar } = useFiltrosUrl();
  const [texto, setTexto] = useState(params.get('busca') ?? '');
  const busca = useDebounce(texto.trim());
  useEffect(() => { if ((params.get('busca') ?? '') !== busca) definir({ busca }); }, [busca, params, definir]);

  const tag = params.get('tag') ?? '';
  const incluirInativas = params.get('inativas') === '1';
  const filtro: FiltroMusicas = {
    busca: params.get('busca') || undefined,
    tag: tag || undefined,
    tom: params.get('tom') || undefined,
    ordenacao: (params.get('ordenacao') as OrdenacaoMusicas) || undefined,
    incluirInativas: incluirInativas || undefined,
    pagina: Number(params.get('pagina')) || 1,
    tamanhoPagina: Number(params.get('tamanho')) || 30,
  };
  const chave = JSON.stringify(filtro);
  const carregar = useCallback(() => musicaService.listar(JSON.parse(chave) as FiltroMusicas), [chave]);
  const { data, erro, recarregar, carregando } = useFetch(carregar);

  const carregarTags = useCallback(() => musicaService.tags(incluirInativas), [incluirInativas]);
  const { data: tags } = useFetch(carregarTags);
  // A tag do endereço pode não estar mais em uso: continua visível no seletor.
  const tagForaDaLista = !!tag && !tags?.some(t => t === tag);

  const temFiltro = !!(filtro.busca || filtro.tag || filtro.tom || filtro.incluirInativas);
  const limparFiltros = () => { setTexto(''); limpar(['ordenacao', 'tamanho']); };
  const nova = podeLouvor && <Link to="/louvor/musicas/nova" className="btn btn-primary"><Plus size={17} /> Nova música</Link>;

  return (
    <div className="page">
      <PageHeader titulo="Músicas" descricao="O que a igreja canta, em que tom e quando foi a última vez." ajuda={ajudaMusicas(podeLouvor)}
        acoes={<><Link to="/louvor/mais-tocadas" className="btn btn-secondary"><ChartNoAxesColumn size={16} /> Mais tocadas</Link>{nova}</>} />
      <div className="card">
        <div className="card-body toolbar">
          <Campo rotulo="Buscar" className="busca">
            {p => <div className="input-group"><Search size={16} aria-hidden="true" /><input {...p} type="search" className="input" placeholder="Título ou artista" value={texto} onChange={e => setTexto(e.target.value)} /></div>}
          </Campo>
          <Campo rotulo="Tag">
            {p => (
              <select {...p} className="select" value={tag} onChange={e => definir({ tag: e.target.value })}>
                <option value="">Todas</option>
                {tagForaDaLista && <option value={tag}>{tag}</option>}
                {tags?.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            )}
          </Campo>
          <Campo rotulo="Tom original">{p => <SeletorTom {...p} rotuloVazio="Todos" valor={params.get('tom') ?? ''} onChange={tom => definir({ tom })} />}</Campo>
          <Campo rotulo="Ordenar por">
            {p => (
              <select {...p} className="select" value={filtro.ordenacao ?? 'Titulo'} onChange={e => definir({ ordenacao: e.target.value === 'Titulo' ? null : e.target.value })}>
                {opcoes(ROTULO_ORDENACAO_MUSICAS).map(([v, r]) => <option key={v} value={v}>{r}</option>)}
              </select>
            )}
          </Campo>
          <label className="check small campo-check"><input type="checkbox" checked={!!filtro.incluirInativas} onChange={e => definir({ inativas: e.target.checked ? '1' : null })} /> Mostrar desativadas</label>
          {temFiltro && <Botao variante="ghost" icone={<FilterX size={16} />} onClick={limparFiltros}>Limpar</Botao>}
        </div>
        {erro ? <ErroCarregamento erro={erro} onTentar={recarregar} />
          : !data ? <Esqueleto linhas={7} />
          : data.itens.length === 0 ? (
            temFiltro ? <EmptyState icone={Search} titulo="Nenhuma música com esses filtros" acao={<Botao variante="secondary" onClick={limparFiltros}>Limpar filtros</Botao>} />
              : <EmptyState icone={Music} titulo="Nenhuma música cadastrada" descricao={podeLouvor ? 'Cadastre as músicas da igreja para montar o repertório dos cultos.' : 'A liderança do louvor ainda não cadastrou músicas.'} acao={nova} />
          ) : (
            <div className={`table-wrap ${carregando ? 'atualizando' : ''}`}>
              <table className="table tabela-cartoes">
                <thead><tr><th>Música</th><th>Tom</th><th>BPM</th><th>Tags</th><th className="text-right">Vezes tocada</th><th>Última vez</th></tr></thead>
                <tbody>
                  {data.itens.map(m => (
                    <tr key={m.id}>
                      <td><Link to={`/louvor/musicas/${m.id}`} className="cell-main">{m.titulo}</Link> {!m.ativa && <Badge>Desativada</Badge>}{m.artista && <div className="cell-sub">{m.artista}</div>}</td>
                      <td data-rotulo="Tom">{m.tomOriginal ?? '—'}</td>
                      <td className="num" data-rotulo="BPM">{m.bpm ?? '—'}</td>
                      <td data-rotulo="Tags">{m.tags.length ? <div className="musica-tags">{m.tags.map(t => <button key={t} type="button" className="musica-tag" aria-label={`Filtrar pela tag ${t}`} onClick={() => definir({ tag: t })}>{t}</button>)}</div> : '—'}</td>
                      <td className="text-right num" data-rotulo="Vezes tocada">{m.vezesTocada}</td>
                      <td className="nowrap" data-rotulo="Última vez">{m.ultimaVez ? formatarData(m.ultimaVez) : <span className="muted">Nunca</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        {data && <Paginacao pagina={data.pagina} totalPaginas={data.totalPaginas} total={data.total} tamanhoPagina={data.tamanhoPagina}
          onPagina={p => definir({ pagina: String(p) }, true)} onTamanho={t => definir({ tamanho: String(t) })} rotuloItens={['música', 'músicas']} />}
      </div>
    </div>
  );
}
