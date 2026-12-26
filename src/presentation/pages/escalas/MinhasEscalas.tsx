import { CalendarCheck, Check, UserX, X } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../../../application/contexts/AuthContext';
import { useFetch } from '../../../application/hooks/useFetch';
import type { Id } from '../../../domain/models/common';
import type { MinhaEscalaResponse } from '../../../domain/models/ministerio';
import { escalaService } from '../../../infrastructure/api/ministerioService';
import { promptText } from '../../../utils/alerts';
import { tratarErro } from '../../../utils/apiErrors';
import { formatarHora, lerDataLocal, nomeDoMesCurto } from '../../../utils/formatters';
import { ajudaMinhasEscalas } from '../../ajuda/escalas';
import { Botao } from '../../components/comum/Botao';
import { Esqueleto } from '../../components/comum/Carregando';
import { EmptyState } from '../../components/comum/EmptyState';
import { ErroCarregamento } from '../../components/comum/ErroCarregamento';
import { PageHeader } from '../../components/comum/PageHeader';
import { Badge } from '../../components/comum/Badge';
import { BadgeConfirmacao } from '../../components/escalas/BadgesEscala';
import { AbaIndisponibilidades } from '../../components/membros/AbaIndisponibilidades';
import '../../components/escalas/Escalas.css';

const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

export function MinhasEscalas() {
  const { usuario } = useAuth();
  const membroId = usuario?.membroId;
  return (
    <div className="page page-narrow">
      <PageHeader ajuda={ajudaMinhasEscalas()} titulo="Minhas escalas" descricao="Confirme se você vai servir ou avise que não pode." />
      {membroId ? <><Lista /><AbaIndisponibilidades membroId={membroId} podeEditar proprio /></> : (
        <div className="card"><EmptyState icone={UserX} titulo="Seu usuário não está ligado a um cadastro de membro" descricao="Peça ao administrador da igreja para vincular seu usuário ao seu cadastro. Depois disso, suas escalas aparecem aqui." /></div>
      )}
    </div>
  );
}

function Lista() {
  const { data, erro, recarregar, definirData } = useFetch(escalaService.minhas);

  // Quem está em mais de uma função na mesma escala responde uma vez só, por todas.
  const grupos = new Map<Id, MinhaEscalaResponse[]>();
  for (const i of data ?? []) grupos.set(i.escalaId, [...(grupos.get(i.escalaId) ?? []), i]);

  const respondida = (escalaId: Id, confirmar: boolean) =>
    definirData(lista => (lista ?? []).map(i => (i.escalaId === escalaId ? { ...i, confirmacao: confirmar ? 'Confirmado' : 'Recusado' } : i)));

  return (
    <section className="card" aria-label="Próximas escalas">
      <div className="card-header"><h2>Próximas</h2></div>
      {erro ? <ErroCarregamento erro={erro} onTentar={recarregar} />
        : !data ? <Esqueleto linhas={3} altura={72} />
        : grupos.size === 0 ? <EmptyState icone={CalendarCheck} titulo="Você não está em nenhuma escala" descricao="Quando um ministério publicar uma escala com você, ela aparece aqui e chega por e-mail." />
        : [...grupos.values()].map(itens => <MinhaEscala key={itens[0].escalaId} itens={itens} onRespondida={respondida} />)}
    </section>
  );
}

function MinhaEscala({ itens, onRespondida }: { itens: MinhaEscalaResponse[]; onRespondida: (escalaId: Id, confirmar: boolean) => void }) {
  const [enviando, setEnviando] = useState<'sim' | 'nao' | null>(null);
  const [agora] = useState(() => Date.now());
  const e = itens[0];
  const inicio = lerDataLocal(e.inicio)!;
  const comecou = inicio.getTime() < agora;
  const cancelado = e.cultoStatus === 'Cancelado';

  const responder = async (confirmar: boolean) => {
    let motivo: string | null = null;
    if (!confirmar) {
      const texto = await promptText({
        title: 'Avisar que não pode servir?', text: 'O líder do ministério vê sua resposta e chama outra pessoa.', label: 'Motivo (opcional)',
        placeholder: 'Ex.: viagem', required: false, maxLength: 300, confirmText: 'Não posso servir',
      });
      if (texto === null) return;
      motivo = texto || null;
    }
    setEnviando(confirmar ? 'sim' : 'nao');
    try {
      await escalaService.responderMinha(e.itemId, { confirmar, motivo });
      onRespondida(e.escalaId, confirmar);
      toast.success(confirmar ? 'Presença confirmada. Obrigado por servir!' : 'Resposta enviada ao ministério.');
    } catch (err) {
      tratarErro(err, 'Não foi possível responder.');
    } finally {
      setEnviando(null);
    }
  };

  return (
    <article className="minha-escala">
      <div className="minha-escala-data">
        <span className="cell-sub">{DIAS[inicio.getDay()]}</span>
        <span className="minha-escala-dia">{inicio.getDate()}</span>
        <span className="cell-sub">{nomeDoMesCurto(inicio.getMonth() + 1).toLowerCase()}</span>
      </div>
      <div className="minha-escala-info">
        <h3>{e.evento}</h3>
        <span className="small">{e.ministerio}: {itens.map(i => i.funcao).join(', ')}</span>
        <span className="cell-sub">{formatarHora(e.inicio)}{e.local ? ` · ${e.local}` : ''}</span>
        <div>{cancelado ? <Badge tom="danger">Culto cancelado</Badge> : <BadgeConfirmacao confirmacao={e.confirmacao} />}</div>
      </div>
      {!comecou && !cancelado && (
        <div className="minha-escala-acoes">
          {e.confirmacao !== 'Recusado' && <Botao variante="secondary" icone={<X size={16} />} carregando={enviando === 'nao'} disabled={!!enviando} onClick={() => responder(false)}>Não posso</Botao>}
          {e.confirmacao !== 'Confirmado' && <Botao icone={<Check size={16} />} carregando={enviando === 'sim'} disabled={!!enviando} onClick={() => responder(true)}>{e.confirmacao === 'Recusado' ? 'Agora posso' : 'Confirmar'}</Botao>}
        </div>
      )}
    </article>
  );
}
