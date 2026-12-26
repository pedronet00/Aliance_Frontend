import { CalendarPlus, ClipboardList, Crown, Music, Pencil, Plus, Power, Trash2, UserPlus, Users, X } from 'lucide-react';
import { useCallback, useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../../application/contexts/AuthContext';
import { useErrosCampo } from '../../../application/hooks/useErrosCampo';
import { useFetch } from '../../../application/hooks/useFetch';
import { useGestaoMinisterios } from '../../../application/hooks/useGestaoMinisterios';
import type { ItemDto } from '../../../domain/models/common';
import type { IntegranteResponse, MinisterioResponse } from '../../../domain/models/ministerio';
import { escalaService, ministerioService } from '../../../infrastructure/api/ministerioService';
import { confirmAction } from '../../../utils/alerts';
import { tratarErro } from '../../../utils/apiErrors';
import { formatarData, formatarDiaCurto, formatarHora, formatarTelefone } from '../../../utils/formatters';
import { ajudaMinisterio } from '../../ajuda/ministerios';
import { Badge } from '../../components/comum/Badge';
import { Botao } from '../../components/comum/Botao';
import { Campo } from '../../components/comum/Campo';
import { Esqueleto } from '../../components/comum/Carregando';
import { EmptyState } from '../../components/comum/EmptyState';
import { ErroCarregamento } from '../../components/comum/ErroCarregamento';
import { PageHeader } from '../../components/comum/PageHeader';
import { BadgeStatusEscala, ResumoConfirmacoes } from '../../components/escalas/BadgesEscala';
import { EscalaFormModal } from '../../components/escalas/EscalaFormModal';
import { IntegranteModal } from '../../components/ministerios/IntegranteModal';
import { MinisterioFormModal } from '../../components/ministerios/MinisterioFormModal';
import '../../components/escalas/Escalas.css';
import '../../components/ministerios/Ministerios.css';

type ModalMinisterio = { tipo: 'editar' } | { tipo: 'integrante'; integrante?: IntegranteResponse } | { tipo: 'escala' };

export function MinisterioDetalhe() {
  const { id } = useParams();
  const carregar = useCallback(() => ministerioService.obter(id!), [id]);
  const { data, erro, recarregar, definirData } = useFetch(carregar);
  if (erro) return <div className="page"><div className="card"><ErroCarregamento erro={erro} onTentar={recarregar} /></div></div>;
  if (!data || data.id !== id) return <div className="page"><div className="card"><Esqueleto linhas={8} /></div></div>;
  return <Detalhe key={data.id} ministerio={data} onAtualizado={definirData} />;
}

function Detalhe({ ministerio: m, onAtualizado }: { ministerio: MinisterioResponse; onAtualizado: (m: MinisterioResponse) => void }) {
  const { congregacaoFixa } = useAuth();
  const { gestao, podeGerenciar } = useGestaoMinisterios();
  const navigate = useNavigate();
  const [modal, setModal] = useState<ModalMinisterio | null>(null);
  const gerencia = podeGerenciar(m.id);
  // Quem é restrito a uma congregação não edita o ministério da igreja toda: a API o moveria para a congregação da pessoa.
  const editaDados = gestao && !(congregacaoFixa && !m.congregacaoId);

  const salvo = (novo: MinisterioResponse) => { onAtualizado(novo); setModal(null); };

  const alternarStatus = async () => {
    if (m.ativo && !await confirmAction({
      title: `Desativar o ministério ${m.nome}?`, text: 'Ele sai das listas e não recebe novas escalas. O histórico é mantido e dá para reativar depois.', confirmText: 'Desativar', danger: true,
    })) return;
    try {
      await ministerioService.alterarStatus(m.id, !m.ativo);
      onAtualizado({ ...m, ativo: !m.ativo });
      toast.success(m.ativo ? 'Ministério desativado.' : 'Ministério reativado.');
    } catch (err) { tratarErro(err, 'Não foi possível alterar.'); }
  };

  const removerIntegrante = async (i: IntegranteResponse) => {
    if (!await confirmAction({
      title: `Tirar ${i.nome} do ministério?`, text: 'A saída fica no histórico da pessoa. As escalas em que ela já está não mudam: confira as próximas.', confirmText: 'Tirar', danger: true,
    })) return;
    try {
      onAtualizado(await ministerioService.removerIntegrante(m.id, i.id));
      toast.success(`${i.nome} saiu do ministério.`);
    } catch (err) { tratarErro(err, 'Não foi possível tirar a pessoa.'); }
  };

  const incluir = <Botao variante="soft" tamanho="sm" icone={<UserPlus size={15} />} onClick={() => setModal({ tipo: 'integrante' })}>Incluir</Botao>;

  return (
    <div className="page">
      <PageHeader
        ajuda={ajudaMinisterio(gerencia, gestao)}
        voltar={{ para: '/ministerios', rotulo: 'Ministérios' }}
        titulo={<span className="ministerio-titulo">{m.nome}{m.ehLouvor && <Badge tom="brand"><Music size={12} aria-hidden="true" /> Louvor</Badge>}{!m.ativo && <Badge ponto>Desativado</Badge>}</span>}
        descricao={<>{m.congregacaoNome ?? 'Atende a igreja toda'}{m.descricao && <> · {m.descricao}</>}</>}
        acoes={gerencia && <>
          {gestao && <Botao variante={m.ativo ? 'danger-ghost' : 'secondary'} icone={<Power size={16} />} onClick={alternarStatus}>{m.ativo ? 'Desativar' : 'Reativar'}</Botao>}
          {editaDados && <Botao variante="secondary" icone={<Pencil size={16} />} onClick={() => setModal({ tipo: 'editar' })}>Editar</Botao>}
          {m.ativo && <Botao icone={<CalendarPlus size={17} />} onClick={() => setModal({ tipo: 'escala' })}>Montar escala</Botao>}
        </>}
      />

      <div className="ministerio-grade">
        <section className="card">
          <div className="card-header">
            <h2>Integrantes{m.integrantes.length ? ` (${m.integrantes.length})` : ''}</h2>
            {gerencia && m.funcoes.length > 0 && incluir}
          </div>
          {m.integrantes.length === 0 ? (
            <EmptyState compacto icone={Users} titulo="Nenhum integrante ainda"
              descricao={gerencia ? (m.funcoes.length === 0 ? 'Cadastre primeiro as funções do ministério (ex.: Vocal, Teclado). Depois inclua as pessoas.' : 'Inclua as pessoas e marque o que cada uma faz.') : undefined}
              acao={gerencia && m.funcoes.length > 0 ? incluir : undefined} />
          ) : (
            <ul className="lista-simples">
              {m.integrantes.map(i => (
                <li key={i.id}>
                  <div className="lista-simples-principal">
                    <span className="ministerio-integrante-nome">
                      <Link to={`/membros/${i.membroId}`} className="cell-main">{i.nome}</Link>
                      {i.ehLider && <Badge tom="gold"><Crown size={12} aria-hidden="true" /> Líder</Badge>}
                    </span>
                    <span className={i.funcoes.length ? 'small' : 'small text-gold'}>{i.funcoes.length ? i.funcoes.map(f => f.nome).join(', ') : 'Sem função: não pode ser escalado(a)'}</span>
                    <span className="cell-sub">{i.telefone ? formatarTelefone(i.telefone) : 'Sem telefone'}{i.email ? '' : ' · sem e-mail'} · desde {formatarData(i.dataEntrada)}</span>
                  </div>
                  {gerencia && (
                    <div className="ministerio-integrante-acoes">
                      {m.funcoes.length > 0 && <Botao variante="ghost" tamanho="sm" className="btn-icon" icone={<Pencil size={15} />} aria-label={`Editar ${i.nome}`} onClick={() => setModal({ tipo: 'integrante', integrante: i })} />}
                      {(gestao || !i.ehLider) && <Botao variante="danger-ghost" tamanho="sm" className="btn-icon" icone={<Trash2 size={15} />} aria-label={`Tirar ${i.nome} do ministério`} onClick={() => removerIntegrante(i)} />}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="stack">
          <Funcoes ministerio={m} editavel={gerencia} onAtualizado={onAtualizado} />
          <ProximasEscalas ministerio={m} />
        </div>
      </div>

      {modal?.tipo === 'editar' && <MinisterioFormModal ministerio={m} onFechar={() => setModal(null)} onSalvo={salvo} />}
      {modal?.tipo === 'integrante' && <IntegranteModal ministerio={m} integrante={modal.integrante} podeDefinirLider={gestao} onFechar={() => setModal(null)} onSalvo={salvo} />}
      {modal?.tipo === 'escala' && <EscalaFormModal ministerioId={m.id} onFechar={() => setModal(null)} onSalvo={e => navigate(`/escalas/${e.id}`)} />}
    </div>
  );
}

function Funcoes({ ministerio: m, editavel, onAtualizado }: { ministerio: MinisterioResponse; editavel: boolean; onAtualizado: (m: MinisterioResponse) => void }) {
  const [nome, setNome] = useState('');
  const [salvando, setSalvando] = useState(false);
  const { erros, setErros, limpar, tratar } = useErrosCampo();

  const adicionar = async (e: FormEvent) => {
    e.preventDefault();
    if (!nome.trim()) { setErros({ nome: 'Informe o nome da função.' }); return; }
    setSalvando(true);
    try {
      onAtualizado(await ministerioService.adicionarFuncao(m.id, nome.trim()));
      setNome('');
      limpar();
    } catch (err) {
      tratar(err, 'Não foi possível adicionar a função.');
    } finally {
      setSalvando(false);
    }
  };

  const remover = async (f: ItemDto) => {
    const quem = m.integrantes.filter(i => i.funcoes.some(x => x.id === f.id)).length;
    if (!await confirmAction({
      title: `Remover a função ${f.nome}?`,
      text: quem ? `${quem} ${quem === 1 ? 'pessoa deixa' : 'pessoas deixam'} de exercer esta função. As escalas já montadas são mantidas.` : 'Ninguém exerce esta função hoje.',
      confirmText: 'Remover', danger: true,
    })) return;
    try {
      onAtualizado(await ministerioService.removerFuncao(m.id, f.id));
      toast.success('Função removida.');
    } catch (err) { tratarErro(err, 'Não foi possível remover a função.'); }
  };

  return (
    <section className="card">
      <div className="card-header"><h2>Funções</h2></div>
      <div className="card-body stack">
        {m.funcoes.length === 0 ? <p className="muted small">Nenhuma função cadastrada. São elas que definem as vagas da escala.</p> : (
          <ul className="ministerio-funcoes">
            {m.funcoes.map(f => (
              <li key={f.id} className={editavel ? 'removivel' : ''}>{f.nome}
                {editavel && <button type="button" onClick={() => remover(f)} aria-label={`Remover a função ${f.nome}`}><X size={14} /></button>}
              </li>
            ))}
          </ul>
        )}
        {editavel && (
          <form className="ministerio-nova-funcao" onSubmit={adicionar} noValidate>
            <Campo rotulo="Nova função" erro={erros.nome}>
              {p => <input {...p} className="input" maxLength={80} placeholder="Ex.: Vocal, Projeção" value={nome} onChange={e => { setNome(e.target.value); limpar('nome'); }} />}
            </Campo>
            <Botao type="submit" variante="secondary" icone={<Plus size={16} />} carregando={salvando} style={erros.nome ? { marginBottom: 24 } : undefined}>Adicionar</Botao>
          </form>
        )}
      </div>
    </section>
  );
}

function ProximasEscalas({ ministerio: m }: { ministerio: MinisterioResponse }) {
  const carregar = useCallback(() => escalaService.listar({ ministerioId: m.id }), [m.id]);
  const { data, erro, recarregar } = useFetch(carregar);
  return (
    <section className="card">
      <div className="card-header"><h2>Próximas escalas</h2><Link to={`/escalas?ministerioId=${m.id}`} className="small">Ver todas</Link></div>
      {erro ? <ErroCarregamento erro={erro} onTentar={recarregar} compacto />
        : !data ? <Esqueleto linhas={2} />
        : data.length === 0 ? <EmptyState compacto icone={ClipboardList} titulo="Nenhuma escala nos próximos 60 dias" />
        : (
          <ul className="lista-simples">
            {data.slice(0, 5).map(e => (
              <li key={e.id}>
                <div className="lista-simples-principal">
                  <Link to={`/escalas/${e.id}`} className="cell-main">{e.evento}</Link>
                  <span className="cell-sub">{formatarDiaCurto(e.inicio)}, {formatarHora(e.inicio)}</span>
                  <div className="small"><ResumoConfirmacoes escala={e} /></div>
                </div>
                <BadgeStatusEscala status={e.status} />
              </li>
            ))}
          </ul>
        )}
    </section>
  );
}
