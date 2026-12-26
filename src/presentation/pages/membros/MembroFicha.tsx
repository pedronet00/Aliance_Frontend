import {
  ArrowRightLeft, Award, CalendarOff, ChevronLeft, HandCoins, HandHeart, History, Mail, Pencil, Phone, Trash2, UserRound, Users, UsersRound,
} from 'lucide-react';
import { useCallback, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../../application/contexts/AuthContext';
import { useFetch } from '../../../application/hooks/useFetch';
import type { MembroResponse } from '../../../domain/models/membro';
import { membroService } from '../../../infrastructure/api/membroService';
import { confirmAction } from '../../../utils/alerts';
import { tratarErro } from '../../../utils/apiErrors';
import { formatarTelefone } from '../../../utils/formatters';
import { ajudaMembroFicha } from '../../ajuda/membros';
import { BotaoAjuda } from '../../components/comum/BotaoAjuda';
import { Avatar } from '../../components/comum/Avatar';
import { Badge } from '../../components/comum/Badge';
import { Esqueleto } from '../../components/comum/Carregando';
import { ErroCarregamento } from '../../components/comum/ErroCarregamento';
import { MenuAcoes } from '../../components/comum/MenuAcoes';
import { Tabs, type Aba } from '../../components/comum/Tabs';
import { AbaFamilia } from '../../components/membros/AbaFamilia';
import { AbaFinanceiro } from '../../components/membros/AbaFinanceiro';
import { AbaHistorico } from '../../components/membros/AbaHistorico';
import { AbaIndisponibilidades } from '../../components/membros/AbaIndisponibilidades';
import { AbaMinisterios } from '../../components/membros/AbaMinisterios';
import { AbaResumo } from '../../components/membros/AbaResumo';
import { BadgeSituacao, BadgeStatusMembro } from '../../components/membros/BadgesMembro';
import { ModaisMembro, type AcaoMembro } from '../../components/membros/ModaisMembro';
import './MembroFicha.css';

type IdAba = 'resumo' | 'familia' | 'historico' | 'financeiro' | 'ministerios' | 'indisponibilidades';

export function MembroFicha() {
  const { id } = useParams();
  const carregar = useCallback(() => membroService.obter(id!), [id]);
  const { data: membro, erro, recarregar, definirData } = useFetch(carregar);

  if (erro) return <div className="page"><div className="card"><ErroCarregamento erro={erro} onTentar={recarregar} /></div></div>;
  if (!membro || membro.id !== id) return <div className="page"><div className="card"><Esqueleto linhas={8} /></div></div>;
  return <Ficha membro={membro} onAtualizado={definirData} />;
}

function Ficha({ membro, onAtualizado }: { membro: MembroResponse; onAtualizado: (m: MembroResponse) => void }) {
  const { pode, usuario } = useAuth();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [acao, setAcao] = useState<AcaoMembro | null>(null);
  const [versaoHistorico, setVersaoHistorico] = useState(0);

  const gestao = pode('Gestao');
  const financeiro = pode('Financeiro');
  const proprio = usuario?.membroId === membro.id;
  const podeIndisponibilidade = gestao || pode('Ministerios') || proprio;

  const abas: Aba<IdAba>[] = [
    { id: 'resumo', rotulo: 'Resumo', icone: <UserRound size={16} /> },
    { id: 'familia', rotulo: `Família${membro.familia.length ? ` (${membro.familia.length})` : ''}`, icone: <UsersRound size={16} /> },
    ...(gestao ? [{ id: 'historico' as const, rotulo: 'Histórico', icone: <History size={16} /> }] : []),
    ...(financeiro ? [{ id: 'financeiro' as const, rotulo: 'Financeiro', icone: <HandCoins size={16} /> }] : []),
    { id: 'ministerios', rotulo: 'Ministérios e EBD', icone: <Users size={16} /> },
    ...(podeIndisponibilidade ? [{ id: 'indisponibilidades' as const, rotulo: 'Indisponibilidades', icone: <CalendarOff size={16} /> }] : []),
  ];
  const pedida = params.get('aba') as IdAba | null;
  const ativa: IdAba = abas.some(a => a.id === pedida) ? pedida! : 'resumo';
  const mudarAba = (aba: IdAba) => setParams(p => { const n = new URLSearchParams(p); if (aba === 'resumo') n.delete('aba'); else n.set('aba', aba); return n; }, { replace: true });

  const salvo = (m: MembroResponse) => {
    onAtualizado(m);
    setAcao(null);
    setVersaoHistorico(v => v + 1);
  };

  const excluir = async () => {
    const ok = await confirmAction({
      title: `Excluir o cadastro de ${membro.nome}?`,
      text: 'Só é possível excluir cadastros sem histórico (contribuições, escalas, família...). Para quem já tem histórico, altere o status.',
      confirmText: 'Excluir cadastro',
      danger: true,
    });
    if (!ok) return;
    try {
      await membroService.excluir(membro.id);
      toast.success('Cadastro excluído.');
      navigate('/membros', { replace: true });
    } catch (err) {
      tratarErro(err, 'Não foi possível excluir.');
    }
  };

  return (
    <div className="page ficha-membro">
      <Link to="/membros" className="voltar"><ChevronLeft size={16} /> Membros</Link>
      <header className="card ficha-cabecalho">
        <Avatar nome={membro.nome} tamanho={64} />
        <div className="ficha-identidade">
          <div className="titulo-com-ajuda"><h1>{membro.nome}</h1><BotaoAjuda ajuda={ajudaMembroFicha({ gestao, financeiro, indisponibilidade: podeIndisponibilidade })} /></div>
          <div className="ficha-badges">
            <BadgeSituacao situacao={membro.situacao} />
            <BadgeStatusMembro status={membro.status} />
            {membro.cargoNome && <Badge tom="brand"><Award size={12} aria-hidden="true" /> {membro.cargoNome}</Badge>}
            {membro.dizimista && <Badge tom="gold"><HandHeart size={12} aria-hidden="true" /> Dizimista</Badge>}
          </div>
          <div className="ficha-meta">
            <span>{membro.congregacaoNome}</span>
            {membro.idade != null && <span>{membro.idade} anos</span>}
            {membro.telefone && <a href={`tel:${membro.telefone.replace(/\D/g, '')}`}><Phone size={14} aria-hidden="true" /> {formatarTelefone(membro.telefone)}</a>}
            {membro.email && <a href={`mailto:${membro.email}`}><Mail size={14} aria-hidden="true" /> {membro.email}</a>}
          </div>
        </div>
        <div className="ficha-acoes">
          {gestao && <Link to={`/membros/${membro.id}/editar`} className="btn btn-secondary"><Pencil size={16} /> Editar</Link>}
          <MenuAcoes
            itens={[
              { rotulo: 'Alterar situação', icone: <Users size={16} />, onClick: () => setAcao('situacao'), oculto: !gestao },
              { rotulo: 'Alterar status', icone: <History size={16} />, onClick: () => setAcao('status'), oculto: !gestao },
              { rotulo: 'Transferir de congregação', icone: <ArrowRightLeft size={16} />, onClick: () => setAcao('congregacao'), oculto: !gestao },
              { rotulo: 'Definir cargo', icone: <Award size={16} />, onClick: () => setAcao('cargo'), oculto: !gestao },
              { rotulo: 'Dizimista', icone: <HandHeart size={16} />, onClick: () => setAcao('dizimista'), oculto: !gestao && !financeiro },
              { rotulo: 'Excluir cadastro', icone: <Trash2 size={16} />, onClick: excluir, perigo: true, oculto: !gestao },
            ]}
          />
        </div>
      </header>

      <Tabs abas={abas} ativa={ativa} onMudar={mudarAba} rotulo="Seções da ficha" idBase="ficha" />
      <div role="tabpanel" id={`ficha-painel-${ativa}`} aria-labelledby={`ficha-aba-${ativa}`} className="animate-in" key={ativa}>
        {ativa === 'resumo' && <AbaResumo membro={membro} verDizimo={financeiro} />}
        {ativa === 'familia' && <AbaFamilia membro={membro} podeEditar={gestao} onAlterada={familia => onAtualizado({ ...membro, familia })} />}
        {ativa === 'historico' && <AbaHistorico membroId={membro.id} versao={versaoHistorico} />}
        {ativa === 'financeiro' && <AbaFinanceiro membroId={membro.id} />}
        {ativa === 'ministerios' && <AbaMinisterios membro={membro} />}
        {ativa === 'indisponibilidades' && <AbaIndisponibilidades membroId={membro.id} podeEditar={podeIndisponibilidade} proprio={proprio} />}
      </div>

      <ModaisMembro acao={acao} membro={membro} onFechar={() => setAcao(null)} onSalvo={salvo} />
    </div>
  );
}
