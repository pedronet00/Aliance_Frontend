import { AlertTriangle, Ban, CalendarClock, ChevronLeft, MailWarning, MapPin, Pencil, Send, Trash2, UserPlus, Users, X } from 'lucide-react';
import { useCallback, useId, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useFetch } from '../../../application/hooks/useFetch';
import { useGestaoMinisterios } from '../../../application/hooks/useGestaoMinisterios';
import { usePodeLouvor } from '../../../application/hooks/usePodeLouvor';
import type { Id, ItemDto } from '../../../domain/models/common';
import type { StatusConfirmacao } from '../../../domain/models/enums';
import type { AvisoEscala as Aviso, EscalaItemResponse, EscalaResponse, MinisterioResponse } from '../../../domain/models/ministerio';
import { escalaService, ministerioService } from '../../../infrastructure/api/ministerioService';
import { confirmAction } from '../../../utils/alerts';
import { errorMessage, tratarErro } from '../../../utils/apiErrors';
import { formatarDataExtenso, formatarDataHoraUtc, formatarHora, lerDataLocal } from '../../../utils/formatters';
import { ajudaEscala } from '../../ajuda/escalas';
import { BotaoAjuda } from '../../components/comum/BotaoAjuda';
import { Badge } from '../../components/comum/Badge';
import { Botao } from '../../components/comum/Botao';
import { Esqueleto } from '../../components/comum/Carregando';
import { EmptyState } from '../../components/comum/EmptyState';
import { ErroCarregamento } from '../../components/comum/ErroCarregamento';
import { IconeWhatsApp } from '../../components/comum/IconeWhatsApp';
import { AvisoEscala } from '../../components/escalas/AvisoEscala';
import { BadgeConfirmacao, BadgeStatusEscala } from '../../components/escalas/BadgesEscala';
import { EscalaFormModal } from '../../components/escalas/EscalaFormModal';
import { MensagemEscalaModal } from '../../components/escalas/MensagemEscalaModal';
import '../../components/escalas/Escalas.css';

const maiuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const pessoas = (n: number) => `${n} ${n === 1 ? 'pessoa' : 'pessoas'}`;

export function EscalaDetalhe() {
  const { id } = useParams();
  const carregar = useCallback(() => escalaService.obter(id!), [id]);
  const { data, erro, recarregar, definirData } = useFetch(carregar);
  if (erro) return <div className="page"><div className="card"><ErroCarregamento erro={erro} onTentar={recarregar} /></div></div>;
  if (!data || data.id !== id) return <div className="page"><div className="card"><Esqueleto linhas={8} /></div></div>;
  return <Detalhe key={data.id} escala={data} onAtualizado={definirData} onRecarregar={recarregar} />;
}

function Detalhe({ escala: e, onAtualizado, onRecarregar }: { escala: EscalaResponse; onAtualizado: (e: EscalaResponse) => void; onRecarregar: () => void }) {
  const navigate = useNavigate();
  const { podeLouvor } = usePodeLouvor();
  const { podeGerenciar } = useGestaoMinisterios();
  const [editando, setEditando] = useState(false);
  const [mensagem, setMensagem] = useState(false);
  const [publicando, setPublicando] = useState(false);
  const [reenviando, setReenviando] = useState<Id | 'todos' | null>(null);
  const [aviso, setAviso] = useState<{ titulo: string; dados: Aviso; podeReenviar?: boolean } | null>(null);
  const [agora] = useState(() => Date.now());

  const carregarMinisterio = useCallback(() => ministerioService.obter(e.ministerioId), [e.ministerioId]);
  const { data: ministerio, erro: erroMinisterio, recarregar: recarregarMinisterio } = useFetch(carregarMinisterio);
  const cancelado = e.cultoStatus === 'Cancelado';

  const publicada = e.status === 'Publicada';
  const passou = lerDataLocal(e.inicio)!.getTime() < agora;
  const gerencia = podeGerenciar(e.ministerioId);
  // Publicada e já realizada fica no histórico (incluir alguém dispararia um e-mail de algo que já passou).
  const editavel = gerencia && !cancelado && !(publicada && passou);

  const membrosCom = (c: StatusConfirmacao) => new Set(e.itens.filter(i => i.confirmacao === c).map(i => i.membroId)).size;
  const equipe = [...new Map(e.itens.map(i => [i.membroId, i])).values()];
  const naoAvisados = equipe.filter(i => i.temEmail && !i.notificadoEm);
  const recusas = membrosCom('Recusado');
  const recusados = e.itens.filter(i => i.confirmacao === 'Recusado').length;

  // Funções atuais do ministério + as removidas que ainda têm gente nesta escala.
  const atuais = ministerio?.funcoes ?? [];
  const antigas = [...new Map(e.itens.filter(i => !atuais.some(f => f.id === i.funcaoId)).map(i => [i.funcaoId, { id: i.funcaoId, nome: i.funcao }])).values()];
  const funcoes = [...atuais, ...antigas].filter(f => editavel || e.itens.some(i => i.funcaoId === f.id));

  /** Além de trocar os dados, mostra quem recebeu o e-mail que a mudança disparou. */
  const atualizar = (nova: EscalaResponse, titulo: string, podeReenviar = false) => {
    onAtualizado(nova);
    setAviso(nova.aviso && { titulo, dados: nova.aviso, podeReenviar });
  };

  const publicar = async () => {
    const semAviso = equipe.filter(i => !i.temEmail).map(i => i.nome);
    const comEmail = equipe.length - semAviso.length;
    if (!await confirmAction({
      title: 'Publicar e avisar a equipe?',
      text: `${comEmail === 0 ? 'Ninguém da equipe tem e-mail cadastrado.' : `${pessoas(comEmail)} ${comEmail === 1 ? 'vai receber' : 'vão receber'} um e-mail com o link para confirmar ou recusar.`}${semAviso.length ? ` Sem e-mail (avise pessoalmente): ${semAviso.join(', ')}.` : ''}`,
      confirmText: 'Publicar e avisar',
    })) return;
    setPublicando(true);
    try {
      setAviso({ titulo: 'Escala publicada.', dados: await escalaService.publicar(e.id), podeReenviar: true });
      toast.success('Escala publicada.');
      onRecarregar();
    } catch (err) {
      tratarErro(err, 'Não foi possível publicar.');
    } finally {
      setPublicando(false);
    }
  };

  const reenviar = async (membroId?: Id) => {
    setReenviando(membroId ?? 'todos');
    try {
      setAviso({ titulo: 'Aviso reenviado.', dados: await escalaService.reenviar(e.id, membroId), podeReenviar: true });
      onRecarregar();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) { tratarErro(err, 'Não foi possível reenviar.'); } finally { setReenviando(null); }
  };

  const excluir = async () => {
    if (!await confirmAction({
      title: 'Excluir esta escala?',
      text: publicada ? 'A equipe recebe um e-mail avisando que a escala foi cancelada, menos quem já tinha recusado. Não dá para desfazer.' : 'Ninguém foi avisado ainda. Não dá para desfazer.',
      confirmText: 'Excluir', danger: true,
    })) return;
    try {
      const dados = await escalaService.excluir(e.id);
      toast.success('Escala excluída.');
      navigate('/escalas', { replace: true, state: { avisoExclusao: dados } });
    } catch (err) { tratarErro(err, 'Não foi possível excluir.'); }
  };

  const removerItem = async (item: EscalaItemResponse) => {
    if (publicada && !await confirmAction({
      title: `Tirar ${item.nome} da escala?`,
      text: item.confirmacao === 'Recusado' ? `Abre a vaga de ${item.funcao} para outra pessoa.` : item.temEmail ? 'A pessoa recebe um e-mail avisando da saída.' : 'A pessoa não tem e-mail cadastrado: avise pessoalmente.',
      confirmText: 'Tirar', danger: true,
    })) return;
    try { atualizar(await escalaService.removerItem(e.id, item.id), `${item.nome} saiu da escala.`); } catch (err) { tratarErro(err, 'Não foi possível tirar a pessoa.'); }
  };

  return (
    <div className="page">
      <Link to="/escalas" className="voltar"><ChevronLeft size={16} /> Escalas</Link>
      <header className="card escala-cabecalho">
        <div className="escala-cabecalho-info">
          <div className="row" style={{ gap: 8 }}><Link to={`/ministerios/${e.ministerioId}`} className="small">{e.ministerio}</Link><BadgeStatusEscala status={e.status} /></div>
          <div className="titulo-com-ajuda"><h1>{e.evento}</h1><BotaoAjuda ajuda={ajudaEscala(gerencia)} /></div>
          <div className="escala-meta">
            <span><CalendarClock size={15} aria-hidden="true" /> {maiuscula(formatarDataExtenso(e.inicio))}, {formatarHora(e.inicio)}</span>
            {e.local && <span><MapPin size={15} aria-hidden="true" /> {e.local}</span>}
            {e.cultoId && <Link to={`/cultos/${e.cultoId}`}>Ver culto</Link>}
            {e.cultoId && e.ehLouvor && podeLouvor && !cancelado && <Link to={`/cultos/${e.cultoId}/repertorio`}>Repertório</Link>}
          </div>
          {e.observacoes && <p className="texto-livre small">{e.observacoes}</p>}
          {e.publicadaEm && <p className="cell-sub">Publicada em {formatarDataHoraUtc(e.publicadaEm)}</p>}
        </div>
        {gerencia && !(publicada && passou) && (
          <div className="escala-acoes">
            <Botao variante="danger-ghost" icone={<Trash2 size={16} />} onClick={excluir}>Excluir</Botao>
            {editavel && !passou && <Botao variante="secondary" icone={<IconeWhatsApp size={16} />} disabled={e.itens.length === recusados} title={e.itens.length === recusados ? 'Escale ao menos uma pessoa' : undefined} onClick={() => setMensagem(true)}>Gerar mensagem</Botao>}
            {editavel && <Botao variante="secondary" icone={<Pencil size={16} />} onClick={() => setEditando(true)}>Editar</Botao>}
            {editavel && !publicada && !passou && <Botao icone={<Send size={16} />} carregando={publicando} disabled={e.itens.length === 0} title={e.itens.length === 0 ? 'Escale ao menos uma pessoa' : undefined} onClick={publicar}>Publicar</Botao>}
          </div>
        )}
      </header>

      {cancelado && <div className="alert alert-danger" role="status"><Ban size={18} aria-hidden="true" /><div><strong>O culto desta escala foi cancelado.</strong> {publicada ? 'Ao cancelar, o sistema avisa a equipe por e-mail, menos quem já tinha recusado ou não tem e-mail. Se o culto for reaberto, convoque de novo por aqui.' : 'Não dá para publicar.'}</div></div>}
      {aviso && <AvisoEscala titulo={aviso.titulo} aviso={aviso.dados} podeReenviar={aviso.podeReenviar} onFechar={() => setAviso(null)} />}
      {editavel && publicada && naoAvisados.length > 0 && (
        <div className="alert alert-gold"><MailWarning size={18} aria-hidden="true" />
          <div style={{ flex: 1 }}><strong>{pessoas(naoAvisados.length)} ainda não {naoAvisados.length === 1 ? 'recebeu' : 'receberam'} o e-mail:</strong> {naoAvisados.map(i => i.nome).join(', ')}.</div>
          <Botao variante="secondary" tamanho="sm" icone={<Send size={14} />} carregando={reenviando === 'todos'} disabled={!!reenviando} onClick={() => reenviar()}>Reenviar</Botao>
        </div>
      )}
      {publicada && !passou && recusas > 0 && editavel && (
        <div className="alert alert-gold"><AlertTriangle size={18} aria-hidden="true" /><div><strong>{pessoas(recusas)} {recusas === 1 ? 'recusou' : 'recusaram'}.</strong> Tire da escala e coloque outra pessoa na função.</div></div>
      )}
      {editavel && publicada && <p className="muted small">Quem você incluir agora recebe o e-mail na hora.</p>}

      {publicada && (
        <section className="card escala-numeros" aria-label="Confirmações">
          <div><span className="escala-numero text-success">{membrosCom('Confirmado')}</span><span className="cell-sub">confirmaram</span></div>
          <div><span className="escala-numero text-gold">{membrosCom('Pendente')}</span><span className="cell-sub">sem resposta</span></div>
          <div><span className="escala-numero text-danger">{recusas}</span><span className="cell-sub">recusaram</span></div>
        </section>
      )}

      {erroMinisterio && gerencia ? <div className="card"><ErroCarregamento erro={erroMinisterio} onTentar={recarregarMinisterio} compacto /></div>
        : !ministerio && !erroMinisterio ? <div className="card"><Esqueleto linhas={4} /></div>
        : funcoes.length === 0 ? (
          <div className="card">
            <EmptyState icone={Users} titulo={editavel ? 'O ministério ainda não tem funções' : 'Ninguém escalado'}
              descricao={editavel ? 'Cadastre as funções (ex.: Vocal, Recepção) e os integrantes para montar a escala.' : undefined}
              acao={editavel ? <Link to={`/ministerios/${e.ministerioId}`} className="btn btn-primary">Abrir ministério</Link> : undefined} />
          </div>
        ) : (
          <div className="escala-funcoes">
            {funcoes.map(f => (
              <CartaoFuncao key={f.id} escala={e} funcao={f} ministerio={ministerio} reenviando={reenviando} onReenviar={editavel && publicada ? reenviar : undefined}
                editavel={editavel} aceitaPessoas={editavel && atuais.some(a => a.id === f.id)} onRemover={removerItem} onEscalado={nova => atualizar(nova, 'Pessoa incluída.', true)} />
            ))}
          </div>
        )}

      {mensagem && <MensagemEscalaModal escalas={[e]} onFechar={() => setMensagem(false)} />}
      {editando && <EscalaFormModal escala={e} onFechar={() => setEditando(false)} onSalvo={nova => { atualizar(nova, 'Mudança salva.', true); setEditando(false); }} />}
    </div>
  );
}

interface CartaoProps {
  escala: EscalaResponse;
  funcao: ItemDto;
  ministerio: MinisterioResponse | undefined;
  reenviando: Id | 'todos' | null;
  /** Só em escala publicada e ainda por vir. */
  onReenviar?: (membroId: Id) => void;
  editavel: boolean;
  aceitaPessoas: boolean;
  onRemover: (item: EscalaItemResponse) => void;
  onEscalado: (e: EscalaResponse) => void;
}

/** Uma função da escala: quem está nela e o campo para escalar mais alguém. */
function CartaoFuncao({ escala, funcao, ministerio, reenviando, onReenviar, editavel, aceitaPessoas, onRemover, onEscalado }: CartaoProps) {
  const idCampo = useId();
  const [membroId, setMembroId] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');
  const publicada = escala.status === 'Publicada';
  const itens = escala.itens.filter(i => i.funcaoId === funcao.id);
  const habilitados = (ministerio?.integrantes ?? []).filter(i => i.funcoes.some(f => f.id === funcao.id));
  const disponiveis = habilitados.filter(i => !itens.some(x => x.membroId === i.membroId));
  const outrasFuncoes = (id: Id) => escala.itens.filter(i => i.membroId === id && i.funcaoId !== funcao.id).map(i => i.funcao);

  const escalar = async () => {
    if (!membroId) { setErro('Escolha uma pessoa.'); return; }
    setSalvando(true);
    setErro('');
    try {
      onEscalado(await escalaService.adicionarItem(escala.id, { membroId, funcaoId: funcao.id }));
      setMembroId('');
    } catch (err) {
      // Indisponibilidade, outro ministério no mesmo culto etc.: fica junto da função, não some como um toast.
      setErro(errorMessage(err, 'Não foi possível escalar.'));
    } finally {
      setSalvando(false);
    }
  };

  return (
    <section className="card" aria-label={funcao.nome}>
      <div className="card-header"><h2>{funcao.nome}</h2><span className="cell-sub">{itens.length === 0 ? 'Vaga aberta' : pessoas(itens.length)}</span></div>
      {itens.length > 0 && (
        <ul className="lista-simples">
          {itens.map(i => (
            <li key={i.id}>
              <div className="lista-simples-principal">
                <Link to={`/membros/${i.membroId}`} className="cell-main">{i.nome}</Link>
                {!i.temEmail ? <span className="cell-sub text-gold">Sem e-mail: avise pessoalmente</span>
                  : publicada && !i.notificadoEm && <span className="cell-sub text-gold">Ainda não recebeu o e-mail</span>}
                {i.motivoRecusa && <span className="cell-sub">“{i.motivoRecusa}”</span>}
                {i.respondidoEm && <span className="cell-sub">Respondeu em {formatarDataHoraUtc(i.respondidoEm)}</span>}
              </div>
              {publicada ? <BadgeConfirmacao confirmacao={i.confirmacao} /> : <Badge>Não avisado</Badge>}
              {onReenviar && i.temEmail && i.confirmacao === 'Pendente' && <Botao variante="ghost" tamanho="sm" className="btn-icon" icone={<Send size={15} />} carregando={reenviando === i.membroId} disabled={!!reenviando} title="Reenviar e-mail" aria-label={`Reenviar e-mail para ${i.nome}`} onClick={() => onReenviar(i.membroId)} />}
              {editavel && <button type="button" className="btn btn-danger-ghost btn-icon btn-sm" onClick={() => onRemover(i)} aria-label={`Tirar ${i.nome} de ${funcao.nome}`}><X size={16} /></button>}
            </li>
          ))}
        </ul>
      )}
      {aceitaPessoas && (
        <div className="escala-vaga">
          {habilitados.length === 0 ? <p className="muted small">Ninguém exerce esta função. <Link to={`/ministerios/${escala.ministerioId}`}>Definir no ministério</Link></p>
            : disponiveis.length === 0 ? <p className="muted small">Todos que exercem esta função já estão escalados.</p>
            : (
              <div className="escala-vaga-linha">
                <label className="sr-only" htmlFor={idCampo}>Escalar em {funcao.nome}</label>
                <select id={idCampo} className="select" value={membroId} aria-invalid={erro ? true : undefined} aria-describedby={erro ? `${idCampo}-erro` : undefined}
                  onChange={ev => { setMembroId(ev.target.value); setErro(''); }}>
                  <option value="">Escolher pessoa…</option>
                  {disponiveis.map(i => {
                    const outras = outrasFuncoes(i.membroId);
                    return <option key={i.id} value={i.membroId}>{i.nome}{outras.length ? ` (já em ${outras.join(', ')})` : ''}</option>;
                  })}
                </select>
                <Botao variante="soft" icone={<UserPlus size={16} />} carregando={salvando} onClick={escalar}>Escalar</Botao>
              </div>
            )}
          {erro && <span id={`${idCampo}-erro`} className="field-error" role="alert">{erro}</span>}
        </div>
      )}
    </section>
  );
}
