import { AlertTriangle, ArrowDown, ArrowUp, Music, Plus, Search, X } from 'lucide-react';
import { useCallback, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useParams } from 'react-router-dom';
import { useDebounce } from '../../../application/hooks/useDebounce';
import { useFetch } from '../../../application/hooks/useFetch';
import { usePodeLouvor } from '../../../application/hooks/usePodeLouvor';
import { useSaidaProtegida } from '../../../application/hooks/useSaidaProtegida';
import type { Id } from '../../../domain/models/common';
import type { CultoResponse, MusicaDoCultoResponse } from '../../../domain/models/culto';
import type { OrdenacaoMusicas } from '../../../domain/models/enums';
import type { MusicaResumoResponse, RepertorioResponse } from '../../../domain/models/louvor';
import { opcoes, ROTULO_ORDENACAO_MUSICAS } from '../../../domain/models/rotulos';
import { cultoService } from '../../../infrastructure/api/cultoService';
import { musicaService } from '../../../infrastructure/api/musicaService';
import { tratarErro } from '../../../utils/apiErrors';
import { formatarData, formatarDataExtenso, formatarHora } from '../../../utils/formatters';
import { ajudaRepertorio } from '../../ajuda/musicas';
import { Badge } from '../../components/comum/Badge';
import { Botao } from '../../components/comum/Botao';
import { BuscaMembro, type MembroSelecionado } from '../../components/comum/BuscaMembro';
import { Esqueleto } from '../../components/comum/Carregando';
import { EmptyState } from '../../components/comum/EmptyState';
import { ErroCarregamento } from '../../components/comum/ErroCarregamento';
import { PageHeader } from '../../components/comum/PageHeader';
import { SeletorTom } from '../../components/louvor/SeletorTom';
import { SemPermissao } from '../sistema/SemPermissao';
import '../../components/louvor/Louvor.css';

const MAX_MUSICAS = 40;

/** Item em edição. `chave` é local: a mesma música pode aparecer duas vezes. */
interface ItemEdicao { chave: number; musicaId: Id; titulo: string; artista: string | null; tom: string; ministrante: MembroSelecionado | null; observacao: string; ativa: boolean; }

let proximaChave = 1;
const paraEdicao = (lista: MusicaDoCultoResponse[]): ItemEdicao[] => [...lista].sort((a, b) => a.ordem - b.ordem).map(m => ({
  chave: proximaChave++, musicaId: m.musicaId, titulo: m.titulo, artista: m.artista, tom: m.tom ?? '',
  ministrante: m.ministranteId ? { id: m.ministranteId, nome: m.ministrante ?? '' } : null, observacao: m.observacao ?? '', ativa: m.ativa,
}));
const paraEnvio = (itens: ItemEdicao[]) => itens.map(i => ({ musicaId: i.musicaId, tom: i.tom || null, ministranteId: i.ministrante?.id ?? null, observacao: i.observacao.trim() || null }));

export function RepertorioCulto() {
  const { id } = useParams();
  const { podeLouvor, carregando } = usePodeLouvor();
  const carregar = useCallback(async () => {
    const [culto, repertorio] = await Promise.all([cultoService.obter(id!), cultoService.repertorio(id!)]);
    return { culto, repertorio };
  }, [id]);
  const { data, erro, recarregar } = useFetch(carregar);
  if (erro) return <div className="page"><div className="card"><ErroCarregamento erro={erro} onTentar={recarregar} /></div></div>;
  if (!podeLouvor && !carregando) return <SemPermissao />;
  if (!podeLouvor || !data || data.culto.id !== id) return <div className="page"><div className="card"><Esqueleto linhas={8} /></div></div>;
  return <Editor key={data.culto.id} culto={data.culto} repertorio={data.repertorio} />;
}

function Editor({ culto: c, repertorio }: { culto: CultoResponse; repertorio: RepertorioResponse }) {
  const [itens, setItens] = useState(() => paraEdicao(repertorio.musicas));
  const [salvo, setSalvo] = useState(() => JSON.stringify(paraEnvio(itens)));
  const [alertas, setAlertas] = useState(repertorio.alertas);
  const [salvando, setSalvando] = useState(false);
  const [arrastando, setArrastando] = useState<number | null>(null);
  const alterado = JSON.stringify(paraEnvio(itens)) !== salvo;
  const cancelado = c.status === 'Cancelado';

  useSaidaProtegida(alterado, 'As mudanças no repertório serão perdidas.');

  const mudar = (chave: number, dados: Partial<ItemEdicao>) => setItens(l => l.map(i => (i.chave === chave ? { ...i, ...dados } : i)));
  const mover = (chave: number, destino: number) => setItens(l => {
    const de = l.findIndex(i => i.chave === chave);
    if (de < 0 || destino < 0 || destino >= l.length || de === destino) return l;
    const nova = [...l];
    nova.splice(destino, 0, ...nova.splice(de, 1));
    return nova;
  });
  const adicionar = (m: MusicaResumoResponse) => {
    if (itens.length >= MAX_MUSICAS) { toast.error(`O repertório pode ter no máximo ${MAX_MUSICAS} músicas.`); return; }
    setItens(l => [...l, { chave: proximaChave++, musicaId: m.id, titulo: m.titulo, artista: m.artista, tom: m.tomOriginal ?? '', ministrante: null, observacao: '', ativa: true }]);
  };

  const salvar = async () => {
    setSalvando(true);
    try {
      const r = await cultoService.definirRepertorio(c.id, paraEnvio(itens));
      const novos = paraEdicao(r.musicas);
      setItens(novos);
      setSalvo(JSON.stringify(paraEnvio(novos)));
      setAlertas(r.alertas);
      toast.success(r.alertas.length ? 'Repertório salvo, com avisos.' : 'Repertório salvo.');
    } catch (err) { tratarErro(err, 'Não foi possível salvar o repertório.'); } finally { setSalvando(false); }
  };

  return (
    <div className="page">
      <PageHeader ajuda={ajudaRepertorio()} voltar={{ para: `/cultos/${c.id}`, rotulo: 'Voltar para o culto' }} titulo="Repertório"
          descricao={<>{c.titulo || c.tipoCulto} · {formatarDataExtenso(c.inicio)}, {formatarHora(c.inicio)}</>} />
      {cancelado ? <div className="card"><EmptyState icone={Music} titulo="Culto cancelado" descricao="Reabra o culto para montar o repertório." /></div> : (
        <>
          {alertas.length > 0 && (
            <div className="alert alert-gold" role="status"><AlertTriangle size={18} aria-hidden="true" />
              <div><strong>Vale conferir no repertório salvo:</strong><ul>{alertas.map(a => <li key={a}>{a}</li>)}</ul></div>
            </div>
          )}
          <div className="repertorio-grade">
            <section className="card">
              <div className="card-header"><h2>Ordem do culto</h2><span className="cell-sub">{itens.length} {itens.length === 1 ? 'música' : 'músicas'}</span></div>
              {itens.length === 0 ? <EmptyState icone={Music} titulo="Nenhuma música ainda" descricao="Escolha as músicas na lista de músicas da igreja." /> : (
                <ol className="repertorio-itens">
                  {itens.map((m, i) => (
                    <li key={m.chave} className={`repertorio-item ${arrastando === m.chave ? 'arrastando' : ''}`}
                      onDragOver={e => { if (arrastando === null) return; e.preventDefault(); if (arrastando !== m.chave) mover(arrastando, i); }}>
                      <div className="repertorio-mover">
                        <button type="button" className="btn btn-ghost btn-icon btn-sm" disabled={i === 0} onClick={() => mover(m.chave, i - 1)} aria-label={`Subir ${m.titulo}`}><ArrowUp size={16} /></button>
                        <span className="repertorio-pega" draggable title="Arraste para mudar a ordem" onDragStart={e => { e.dataTransfer.effectAllowed = 'move'; setArrastando(m.chave); }} onDragEnd={() => setArrastando(null)}>{i + 1}</span>
                        <button type="button" className="btn btn-ghost btn-icon btn-sm" disabled={i === itens.length - 1} onClick={() => mover(m.chave, i + 1)} aria-label={`Descer ${m.titulo}`}><ArrowDown size={16} /></button>
                      </div>
                      <div className="repertorio-corpo">
                        <div className="repertorio-topo">
                          <div><span className="cell-main">{m.titulo}</span> {!m.ativa && <Badge>Desativada</Badge>}{m.artista && <div className="cell-sub">{m.artista}</div>}</div>
                          <button type="button" className="btn btn-danger-ghost btn-icon btn-sm" onClick={() => setItens(l => l.filter(x => x.chave !== m.chave))} aria-label={`Tirar ${m.titulo}`}><X size={16} /></button>
                        </div>
                        <div className="repertorio-campos">
                          <SeletorTom aria-label={`Tom de ${m.titulo}`} rotuloVazio="Tom original" valor={m.tom} onChange={tom => mudar(m.chave, { tom })} />
                          <BuscaMembro aria-label={`Ministrante de ${m.titulo}`} valor={m.ministrante} onChange={ministrante => mudar(m.chave, { ministrante })} placeholder="Quem ministra…" />
                          <input className="input repertorio-obs" aria-label={`Observação de ${m.titulo}`} maxLength={300} placeholder="Observação (ex.: só o refrão, 2x)" value={m.observacao} onChange={e => mudar(m.chave, { observacao: e.target.value })} />
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
              <div className="repertorio-salvar">
                <span className="small muted" aria-live="polite">{alterado ? 'Há mudanças não salvas.' : 'Tudo salvo.'}</span>
                <Botao onClick={salvar} carregando={salvando} disabled={!alterado}>Salvar repertório</Botao>
              </div>
            </section>
            <Acervo noRepertorio={new Set(itens.map(i => i.musicaId))} onAdicionar={adicionar} />
          </div>
        </>
      )}
    </div>
  );
}

function Acervo({ noRepertorio, onAdicionar }: { noRepertorio: Set<Id>; onAdicionar: (m: MusicaResumoResponse) => void }) {
  const [texto, setTexto] = useState('');
  const [ordenacao, setOrdenacao] = useState<OrdenacaoMusicas>('Titulo');
  const busca = useDebounce(texto.trim(), 250);
  const carregar = useCallback(() => musicaService.listar({ busca: busca || undefined, ordenacao, tamanhoPagina: 30 }), [busca, ordenacao]);
  const { data, erro, recarregar, carregando } = useFetch(carregar);
  return (
    <section className="card">
      <div className="card-header"><h2>Músicas da igreja</h2><Link to="/louvor/musicas/nova" target="_blank" className="small">Cadastrar nova</Link></div>
      <div className="card-body stack" style={{ gap: 10, padding: 16 }}>
        <div className="input-group"><Search size={16} aria-hidden="true" /><input type="search" className="input" aria-label="Buscar música" placeholder="Título ou artista" value={texto} onChange={e => setTexto(e.target.value)} /></div>
        <select className="select" aria-label="Ordenar músicas" value={ordenacao} onChange={e => setOrdenacao(e.target.value as OrdenacaoMusicas)}>
          {opcoes(ROTULO_ORDENACAO_MUSICAS).map(([v, r]) => <option key={v} value={v}>{r}</option>)}
        </select>
      </div>
      {erro ? <ErroCarregamento erro={erro} onTentar={recarregar} compacto />
        : !data ? <Esqueleto linhas={5} />
        : data.itens.length === 0 ? <EmptyState compacto icone={Music} titulo="Nenhuma música encontrada" />
        : (
          <ul className={`lista-simples repertorio-acervo ${carregando ? 'atualizando' : ''}`}>
            {data.itens.map(m => (
              <li key={m.id}>
                <div className="lista-simples-principal">
                  <span className="cell-main">{m.titulo}</span>
                  <span className="cell-sub">{[m.artista, m.tomOriginal && `Tom ${m.tomOriginal}`, m.ultimaVez ? `última vez ${formatarData(m.ultimaVez)}` : 'nunca tocada'].filter(Boolean).join(' · ')}</span>
                </div>
                {noRepertorio.has(m.id) && <Badge tom="brand">Na lista</Badge>}
                <button type="button" className="btn btn-soft btn-icon btn-sm" onClick={() => onAdicionar(m)} aria-label={`Adicionar ${m.titulo}`}><Plus size={16} /></button>
              </li>
            ))}
            {data.total > data.itens.length && <li className="cell-sub">Mostrando {data.itens.length} de {data.total}. Use a busca para achar as outras.</li>}
          </ul>
        )}
    </section>
  );
}
