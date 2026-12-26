import { Ban, BookOpen, CalendarClock, CheckCircle2, ChevronLeft, HandCoins, MailWarning, MapPin, Mic, Music, Pencil, Plus, RotateCcw, Trash2, UserPlus, Users, X } from 'lucide-react';
import { useCallback, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../../application/contexts/AuthContext';
import { useFetch } from '../../../application/hooks/useFetch';
import { useGestaoMinisterios } from '../../../application/hooks/useGestaoMinisterios';
import { usePodeLouvor } from '../../../application/hooks/usePodeLouvor';
import type { CultoResponse, CultoVisitanteResponse } from '../../../domain/models/culto';
import { ROTULO_TIPO_CONTRIBUICAO } from '../../../domain/models/rotulos';
import { cultoService } from '../../../infrastructure/api/cultoService';
import { confirmAction, promptText } from '../../../utils/alerts';
import { tratarErro } from '../../../utils/apiErrors';
import { formatarDataExtenso, formatarHora, formatarMoeda, formatarTelefone, lerDataLocal } from '../../../utils/formatters';
import { ajudaCulto } from '../../ajuda/cultos';
import { BotaoAjuda } from '../../components/comum/BotaoAjuda';
import { Badge } from '../../components/comum/Badge';
import { Botao } from '../../components/comum/Botao';
import { Esqueleto } from '../../components/comum/Carregando';
import { EmptyState } from '../../components/comum/EmptyState';
import { ErroCarregamento } from '../../components/comum/ErroCarregamento';
import { IconeWhatsApp } from '../../components/comum/IconeWhatsApp';
import { MenuAcoes } from '../../components/comum/MenuAcoes';
import { AvisoEscala } from '../../components/escalas/AvisoEscala';
import { BadgeStatusEscala } from '../../components/escalas/BadgesEscala';
import { EscalaFormModal } from '../../components/escalas/EscalaFormModal';
import { MensagemCultoModal } from '../../components/escalas/MensagemEscalaModal';
import { BadgeStatusCulto } from '../../components/cultos/BadgeStatusCulto';
import { CultoFormModal } from '../../components/cultos/CultoFormModal';
import { CadastrarVisitanteModal, RealizacaoModal, ResponsaveisModal, VisitanteModal } from '../../components/cultos/ModaisCulto';
import './Cultos.css';

const maiuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

type ModalCulto = { tipo: 'editar' } | { tipo: 'responsaveis' } | { tipo: 'realizacao' } | { tipo: 'visitante' } | { tipo: 'escala' } | { tipo: 'mensagem' } | { tipo: 'cadastrar'; visitante: CultoVisitanteResponse };

export function CultoDetalhe() {
  const { id } = useParams();
  const carregar = useCallback(() => cultoService.obter(id!), [id]);
  const { data, erro, recarregar, definirData } = useFetch(carregar);
  if (erro) return <div className="page"><div className="card"><ErroCarregamento erro={erro} onTentar={recarregar} /></div></div>;
  if (!data || data.id !== id) return <div className="page"><div className="card"><Esqueleto linhas={8} /></div></div>;
  return <Detalhe culto={data} onAtualizado={definirData} />;
}

function Detalhe({ culto: c, onAtualizado }: { culto: CultoResponse; onAtualizado: (c: CultoResponse) => void }) {
  const { pode, congregacaoFixa } = useAuth();
  const { podeLouvor } = usePodeLouvor();
  const { gerenciaAlgum } = useGestaoMinisterios();
  const navigate = useNavigate();
  const [modal, setModal] = useState<ModalCulto | null>(null);
  const gestao = pode('Gestao');
  const financeiro = pode('Financeiro');
  const inicio = lerDataLocal(c.inicio)!;
  const [agora] = useState(() => Date.now());
  const comecou = inicio.getTime() <= agora;
  const cancelado = c.status === 'Cancelado';
  const titulo = c.titulo || c.tipoCulto;
  const publicadas = c.escalas.filter(e => e.status === 'Publicada');
  // Reabrir não convoca ninguém: lembra de reenviar, até a pessoa fechar.
  const [lembrarEquipe, setLembrarEquipe] = useState(false);

  const salvo = (novo: CultoResponse) => { onAtualizado(novo); setModal(null); };

  const cancelar = async () => {
    const motivo = await promptText({
      title: 'Cancelar este culto?', text: `${publicadas.length && !comecou ? 'A equipe das escalas publicadas recebe um e-mail dizendo que não precisa comparecer (sem o motivo).' : 'As escalas continuam registradas.'} O culto sai da agenda ativa e dá para reabrir depois.`,
      label: 'Motivo do cancelamento', placeholder: 'Ex.: feriado, manutenção do templo', confirmText: 'Cancelar culto', cancelText: 'Voltar', danger: true,
    });
    if (!motivo) return;
    try { onAtualizado(await cultoService.cancelar(c.id, motivo)); setLembrarEquipe(false); toast.success('Culto cancelado.'); } catch (err) { tratarErro(err, 'Não foi possível cancelar.'); }
  };
  const reabrir = async () => {
    const convocarDeNovo = cancelado && !comecou && publicadas.length > 0;
    if (!await confirmAction({ title: 'Reabrir o culto?', text: c.status === 'Realizado' ? 'Ele volta para "Agendado". Os números registrados são mantidos.' : `Ele volta para a agenda como "Agendado".${convocarDeNovo ? ' A equipe não é avisada sozinha: depois, convoque de novo pela escala.' : ''}`, confirmText: 'Reabrir' })) return;
    try { onAtualizado(await cultoService.reabrir(c.id)); setLembrarEquipe(convocarDeNovo); toast.success('Culto reaberto.'); } catch (err) { tratarErro(err, 'Não foi possível reabrir.'); }
  };
  const excluir = async () => {
    if (!await confirmAction({ title: 'Excluir este culto?', text: 'Só cultos agendados sem escalas, repertório, visitantes ou contribuições podem ser excluídos. Nos demais casos, cancele.', confirmText: 'Excluir', danger: true })) return;
    try { await cultoService.excluir(c.id); toast.success('Culto excluído.'); navigate('/cultos', { replace: true }); } catch (err) { tratarErro(err, 'Não foi possível excluir.'); }
  };

  return (
    <div className="page culto-detalhe">
      <Link to={`/cultos?mes=${c.inicio.slice(0, 7)}`} className="voltar"><ChevronLeft size={16} /> Agenda</Link>
      <header className="card culto-cabecalho" style={{ borderTopColor: c.cor ?? 'var(--chart-neutro)' }}>
        <div className="culto-cabecalho-info">
          <div className="row" style={{ gap: 8 }}>
            {c.titulo && <span className="muted small">{c.tipoCulto}</span>}
            <BadgeStatusCulto status={c.status} />
          </div>
          <div className="titulo-com-ajuda"><h1 className={cancelado ? 'riscado' : ''}>{titulo}</h1><BotaoAjuda ajuda={ajudaCulto({ gestao, financeiro, escalas: gerenciaAlgum, louvor: podeLouvor })} /></div>
          <div className="culto-meta">
            <span><CalendarClock size={15} aria-hidden="true" /> <span>{maiuscula(formatarDataExtenso(c.inicio))}, {formatarHora(c.inicio)}–{formatarHora(c.fim)}</span></span>
            <span><MapPin size={15} aria-hidden="true" /> {c.local}{congregacaoFixa ? '' : ` · ${c.congregacao}`}</span>
          </div>
          {(c.tema || c.textoBase) && (
            <p className="culto-tema"><BookOpen size={15} aria-hidden="true" /> <span>{c.tema}{c.tema && c.textoBase ? ' · ' : ''}{c.textoBase && <em>{c.textoBase}</em>}</span></p>
          )}
        </div>
        {gestao && (
          <div className="culto-acoes">
            {!cancelado && <Botao variante="secondary" icone={<Pencil size={16} />} onClick={() => setModal({ tipo: 'editar' })}>Editar</Botao>}
            {!cancelado && comecou && <Botao variante={c.status === 'Realizado' ? 'secondary' : 'primary'} icone={<CheckCircle2 size={16} />} onClick={() => setModal({ tipo: 'realizacao' })}>{c.status === 'Realizado' ? 'Editar registro' : 'Registrar realização'}</Botao>}
            <MenuAcoes itens={[
              { rotulo: 'Pregador e dirigente', icone: <Mic size={16} />, onClick: () => setModal({ tipo: 'responsaveis' }), oculto: cancelado },
              { rotulo: 'Cancelar culto', icone: <Ban size={16} />, onClick: cancelar, oculto: c.status !== 'Agendado', perigo: true },
              { rotulo: 'Reabrir culto', icone: <RotateCcw size={16} />, onClick: reabrir, oculto: c.status === 'Agendado' },
              { rotulo: 'Excluir culto', icone: <Trash2 size={16} />, onClick: excluir, oculto: c.status !== 'Agendado', perigo: true },
            ]} />
          </div>
        )}
      </header>

      {cancelado && <div className="alert alert-danger" role="status"><Ban size={18} aria-hidden="true" /><div><strong>Culto cancelado.</strong> {c.motivoCancelamento}</div></div>}
      {c.avisoEscalas && <AvisoEscala titulo="Aviso à equipe das escalas." aviso={c.avisoEscalas} onFechar={() => onAtualizado({ ...c, avisoEscalas: null })} />}
      {lembrarEquipe && !cancelado && (
        <div className="alert alert-gold" role="status"><MailWarning size={18} aria-hidden="true" />
          <div style={{ flex: 1 }}><strong>Convoque a equipe de novo.</strong> Reabrir não envia e-mail, e as respostas voltaram para pendente. Abra a escala e use “Reenviar”: {publicadas.map((e, i) => <span key={e.id}>{i > 0 && ', '}<Link to={`/escalas/${e.id}`}>{e.ministerio}</Link></span>)}.</div>
          <button type="button" className="btn btn-ghost btn-icon btn-sm" onClick={() => setLembrarEquipe(false)} aria-label="Fechar lembrete"><X size={16} /></button>
        </div>
      )}

      <div className="culto-grade">
        <div className="stack">
          <section className="card">
            <div className="card-header">
              <h3>Responsáveis</h3>
              {gestao && !cancelado && <Botao variante="ghost" tamanho="sm" icone={<Pencil size={14} />} onClick={() => setModal({ tipo: 'responsaveis' })}>Definir</Botao>}
            </div>
            <div className="card-body">
              <dl className="lista-dados">
                <div><dt>Pregador</dt><dd>{c.pregadorId ? <Link to={`/membros/${c.pregadorId}`}>{c.pregadorNome}</Link> : c.pregadorConvidado ? <>{c.pregadorConvidado} <span className="cell-sub">(convidado)</span></> : <span className="muted">A definir</span>}</dd></div>
                <div><dt>Dirigente</dt><dd>{c.dirigenteId ? <Link to={`/membros/${c.dirigenteId}`}>{c.dirigenteNome}</Link> : <span className="muted">A definir</span>}</dd></div>
              </dl>
            </div>
          </section>

          <section className="card">
            <div className="card-header"><h3>Público e decisões</h3></div>
            {c.status === 'Realizado' ? (
              <div className="card-body stack">
                <div className="culto-numeros">
                  <div><span className="culto-numero">{c.publicoTotal ?? '—'}</span><span className="cell-sub">público total</span></div>
                  <div><span className="culto-numero">{c.publicoAdultos ?? '—'}</span><span className="cell-sub">adultos</span></div>
                  <div><span className="culto-numero">{c.publicoCriancas ?? '—'}</span><span className="cell-sub">crianças</span></div>
                  <div><span className="culto-numero">{c.decisoes ?? '—'}</span><span className="cell-sub">decisões</span></div>
                </div>
                {c.observacoes && <p className="texto-livre small">{c.observacoes}</p>}
              </div>
            ) : (
              <EmptyState compacto icone={Users} titulo={cancelado ? 'Culto cancelado' : comecou ? 'Ainda não registrado' : 'O culto ainda não aconteceu'}
                descricao={!cancelado && comecou && gestao ? 'Registre o público e as decisões para os relatórios.' : undefined}
                acao={!cancelado && comecou && gestao ? <Botao variante="soft" tamanho="sm" onClick={() => setModal({ tipo: 'realizacao' })}>Registrar realização</Botao> : undefined} />
            )}
          </section>

          {gestao && (
            <section className="card">
              <div className="card-header">
                <h3>Visitantes{c.visitantes.length ? ` (${c.visitantes.length})` : ''}</h3>
                {!cancelado && <Botao variante="soft" tamanho="sm" icone={<UserPlus size={15} />} onClick={() => setModal({ tipo: 'visitante' })}>Registrar</Botao>}
              </div>
              {c.visitantes.length === 0 ? (
                <EmptyState compacto icone={UserPlus} titulo="Nenhum visitante registrado" />
              ) : (
                <ul className="lista-simples">
                  {c.visitantes.map(v => (
                    <li key={v.id}>
                      <div className="lista-simples-principal">
                        <span className="cell-main">{v.membroId ? <Link to={`/membros/${v.membroId}`}>{v.nome}</Link> : v.nome}</span>
                        <span className="cell-sub">{[v.telefone && formatarTelefone(v.telefone), v.email, v.comoConheceu].filter(Boolean).join(' · ') || 'Sem contato'}</span>
                        {v.observacao && <span className="cell-sub">{v.observacao}</span>}
                      </div>
                      {v.membroId ? <Badge tom="success">Cadastrado</Badge>
                        : <Botao variante="ghost" tamanho="sm" onClick={() => setModal({ tipo: 'cadastrar', visitante: v })}>Cadastrar</Botao>}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
        </div>

        <div className="stack">
          {financeiro && (
            <section className="card">
              <div className="card-header">
                <h3>Arrecadação</h3>
                {!cancelado && <Link to={`/financeiro/lancar?cultoId=${c.id}&data=${c.inicio.slice(0, 10)}`} className="btn btn-soft btn-sm"><HandCoins size={15} /> Lançar</Link>}
              </div>
              <div className="card-body stack" style={{ gap: 10 }}>
                <div><span className="culto-numero">{formatarMoeda(c.totalArrecadado)}</span></div>
                {c.arrecadacaoPorTipo.length > 0 ? (
                  <ul className="lista-valores">
                    {c.arrecadacaoPorTipo.map(t => <li key={t.chave}><span>{ROTULO_TIPO_CONTRIBUICAO[t.chave]} <span className="cell-sub">· {t.quantidade}×</span></span><span className="num">{formatarMoeda(t.total)}</span></li>)}
                  </ul>
                ) : <p className="muted small">Nenhuma contribuição ligada a este culto.</p>}
                {c.totalArrecadado > 0 && <Link to={`/financeiro/contribuicoes?cultoId=${c.id}&de=${c.inicio.slice(0, 10)}&ate=${c.inicio.slice(0, 10)}`} className="small">Ver lançamentos</Link>}
              </div>
            </section>
          )}

          <section className="card">
            <div className="card-header">
              <h3>Escalas</h3>
              {gerenciaAlgum && c.status === 'Agendado' && !comecou && (
                <div className="row" style={{ gap: 8 }}>
                  {c.escalas.some(e => e.pessoas > 0) && <Botao variante="ghost" tamanho="sm" icone={<IconeWhatsApp size={15} />} onClick={() => setModal({ tipo: 'mensagem' })}>Gerar mensagem</Botao>}
                  <Botao variante="soft" tamanho="sm" icone={<Plus size={15} />} onClick={() => setModal({ tipo: 'escala' })}>Montar</Botao>
                </div>
              )}
            </div>
            {c.escalas.length === 0 ? <EmptyState compacto icone={Users} titulo="Nenhuma escala para este culto" descricao="As escalas são montadas pelos ministérios." />
              : (
                <ul className="lista-simples">
                  {c.escalas.map(e => (
                    <li key={e.id}>
                      <div className="lista-simples-principal">
                        <Link to={`/escalas/${e.id}`} className="cell-main">{e.ministerio}</Link>
                        <span className="cell-sub">{e.pessoas} {e.pessoas === 1 ? 'pessoa' : 'pessoas'} · {e.confirmados} confirmaram{e.recusados ? ` · ${e.recusados} recusaram` : ''}</span>
                      </div>
                      <BadgeStatusEscala status={e.status} />
                    </li>
                  ))}
                </ul>
              )}
          </section>

          <section className="card">
            <div className="card-header">
              <h3>Repertório</h3>
              {podeLouvor && !cancelado && <Link to={`/cultos/${c.id}/repertorio`} className="btn btn-soft btn-sm">{c.repertorio.length ? <Pencil size={14} /> : <Plus size={15} />} {c.repertorio.length ? 'Editar' : 'Montar'}</Link>}
            </div>
            {c.repertorio.length === 0 ? <EmptyState compacto icone={Music} titulo="Repertório ainda não definido" />
              : (
                <ol className="lista-simples repertorio-lista">
                  {[...c.repertorio].sort((a, b) => a.ordem - b.ordem).map(m => (
                    <li key={m.id}>
                      <span className="repertorio-ordem num">{m.ordem}</span>
                      <div className="lista-simples-principal">
                        <Link to={`/louvor/musicas/${m.musicaId}`} className="cell-main">{m.titulo}</Link>
                        <span className="cell-sub">{[m.artista, m.ministrante && `com ${m.ministrante}`, m.observacao].filter(Boolean).join(' · ')}</span>
                      </div>
                      {m.tom && <Badge>Tom {m.tom}</Badge>}
                    </li>
                  ))}
                </ol>
              )}
          </section>
        </div>
      </div>

      {modal?.tipo === 'editar' && <CultoFormModal culto={c} onFechar={() => setModal(null)} onSalvo={salvo} />}
      {modal?.tipo === 'responsaveis' && <ResponsaveisModal culto={c} onFechar={() => setModal(null)} onSalvo={salvo} />}
      {modal?.tipo === 'realizacao' && <RealizacaoModal culto={c} onFechar={() => setModal(null)} onSalvo={salvo} />}
      {modal?.tipo === 'visitante' && <VisitanteModal culto={c} onFechar={() => setModal(null)} onSalvo={v => { onAtualizado({ ...c, visitantes: [...c.visitantes, v] }); setModal(null); }} />}
      {modal?.tipo === 'escala' && <EscalaFormModal cultoId={c.id} onFechar={() => setModal(null)} onSalvo={e => navigate(`/escalas/${e.id}`)} />}
      {modal?.tipo === 'mensagem' && <MensagemCultoModal escalas={c.escalas} onFechar={() => setModal(null)} />}
      {modal?.tipo === 'cadastrar' && <CadastrarVisitanteModal culto={c} visitante={modal.visitante} onFechar={() => setModal(null)}
        onSalvo={v => { onAtualizado({ ...c, visitantes: c.visitantes.map(x => (x.id === v.id ? v : x)) }); setModal(null); }} />}
    </div>
  );
}
