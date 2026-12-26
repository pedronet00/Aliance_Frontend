import { ExternalLink, History, Pencil, Power } from 'lucide-react';
import { useCallback, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useParams } from 'react-router-dom';
import { useFetch } from '../../../application/hooks/useFetch';
import { usePodeLouvor } from '../../../application/hooks/usePodeLouvor';
import type { MusicaResponse } from '../../../domain/models/louvor';
import { musicaService } from '../../../infrastructure/api/musicaService';
import { confirmAction } from '../../../utils/alerts';
import { tratarErro } from '../../../utils/apiErrors';
import { formatarData } from '../../../utils/formatters';
import { linkSeguro } from '../../../utils/louvor';
import { ajudaMusicaFicha } from '../../ajuda/musicas';
import { Badge } from '../../components/comum/Badge';
import { Botao } from '../../components/comum/Botao';
import { Esqueleto } from '../../components/comum/Carregando';
import { EmptyState } from '../../components/comum/EmptyState';
import { ErroCarregamento } from '../../components/comum/ErroCarregamento';
import { PageHeader } from '../../components/comum/PageHeader';
import { Tabs } from '../../components/comum/Tabs';
import '../../components/louvor/Louvor.css';

export function MusicaFicha() {
  const { id } = useParams();
  const carregar = useCallback(() => musicaService.obter(id!), [id]);
  const { data, erro, recarregar, definirData } = useFetch(carregar);
  if (erro) return <div className="page"><div className="card"><ErroCarregamento erro={erro} onTentar={recarregar} /></div></div>;
  if (!data || data.id !== id) return <div className="page"><div className="card"><Esqueleto linhas={8} /></div></div>;
  return <Ficha key={data.id} musica={data} onAtualizada={definirData} />;
}

function Ficha({ musica: m, onAtualizada }: { musica: MusicaResponse; onAtualizada: (m: MusicaResponse) => void }) {
  const { podeLouvor } = usePodeLouvor();
  const [aba, setAba] = useState<'letra' | 'cifra'>(m.letra || !m.cifra ? 'letra' : 'cifra');
  const conteudo = aba === 'letra' ? m.letra : m.cifra;
  const links = [
    { rotulo: 'Vídeo', url: linkSeguro(m.linkVideo) }, { rotulo: 'Áudio', url: linkSeguro(m.linkAudio) }, { rotulo: 'Cifra', url: linkSeguro(m.linkCifra) },
  ].filter(l => l.url);

  const alternar = async () => {
    if (m.ativa && !await confirmAction({ title: `Desativar "${m.titulo}"?`, text: 'Ela deixa de aparecer na montagem do repertório. O histórico é mantido.', confirmText: 'Desativar', danger: true })) return;
    try {
      await musicaService.alterarStatus(m.id, !m.ativa);
      onAtualizada({ ...m, ativa: !m.ativa });
      toast.success(m.ativa ? 'Música desativada.' : 'Música reativada.');
    } catch (err) { tratarErro(err, 'Não foi possível alterar.'); }
  };

  return (
    <div className="page">
      <PageHeader ajuda={ajudaMusicaFicha(podeLouvor)} voltar={{ para: '/louvor/musicas', rotulo: 'Músicas' }} titulo={<>{m.titulo} {!m.ativa && <Badge>Desativada</Badge>}</>} descricao={m.artista}
        acoes={podeLouvor && <>
          <Botao variante={m.ativa ? 'danger-ghost' : 'secondary'} icone={<Power size={16} />} onClick={alternar}>{m.ativa ? 'Desativar' : 'Reativar'}</Botao>
          <Link to={`/louvor/musicas/${m.id}/editar`} className="btn btn-secondary"><Pencil size={16} /> Editar</Link>
        </>} />
      <div className="musica-grade">
        <section className="card">
          <Tabs idBase="musica" rotulo="Letra e cifra" ativa={aba} onMudar={setAba} abas={[{ id: 'letra', rotulo: 'Letra' }, { id: 'cifra', rotulo: 'Cifra' }]} />
          <div className="card-body" role="tabpanel" id={`musica-painel-${aba}`} aria-labelledby={`musica-aba-${aba}`} tabIndex={0}>
            {conteudo ? <pre className={`musica-texto ${aba}`}>{conteudo}</pre>
              : <p className="muted">{aba === 'letra' ? 'Letra não cadastrada.' : 'Cifra não cadastrada.'}</p>}
          </div>
        </section>
        <div className="stack">
          <section className="card card-body stack">
            <dl className="lista-dados" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
              <div><dt>Tom original</dt><dd>{m.tomOriginal ?? '—'}</dd></div>
              <div><dt>BPM</dt><dd>{m.bpm ?? '—'}</dd></div>
              <div><dt>Vezes tocada</dt><dd>{m.vezesTocada}</dd></div>
              <div><dt>Última vez</dt><dd>{m.ultimaVez ? formatarData(m.ultimaVez) : 'Nunca'}</dd></div>
            </dl>
            {links.length > 0 && <div className="musica-links">{links.map(l => <a key={l.rotulo} href={l.url!} target="_blank" rel="noopener noreferrer" className="btn btn-soft btn-sm"><ExternalLink size={14} /> {l.rotulo}</a>)}</div>}
            {m.tags.length > 0 && <div className="musica-tags">{m.tags.map(t => <Link key={t} className="musica-tag" to={`/louvor/musicas?tag=${encodeURIComponent(t)}`}>{t}</Link>)}</div>}
          </section>
          <section className="card">
            <div className="card-header"><h2>Últimas execuções</h2></div>
            {m.ultimasExecucoes.length === 0 ? <EmptyState compacto icone={History} titulo="Ainda não foi tocada" descricao="Conta quando o culto com ela no repertório acontece." /> : (
              <ul className="lista-simples">
                {m.ultimasExecucoes.map((x, i) => (
                  <li key={`${x.cultoId}-${i}`}>
                    <div className="lista-simples-principal"><Link to={`/cultos/${x.cultoId}`} className="cell-main">{x.evento}</Link><span className="cell-sub">{formatarData(x.data)}{x.ministrante ? ` · com ${x.ministrante}` : ''}</span></div>
                    {x.tom && <Badge>Tom {x.tom}</Badge>}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
