import { BookOpen, ChevronRight, Pencil, Plus, Trash2 } from 'lucide-react';
import { useCallback, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../../../application/contexts/AuthContext';
import { useFetch } from '../../../application/hooks/useFetch';
import type { LicaoResponse, PeriodoResponse } from '../../../domain/models/ebd';
import { ebdService } from '../../../infrastructure/api/ebdService';
import { confirmAction } from '../../../utils/alerts';
import { tratarErro } from '../../../utils/apiErrors';
import { formatarData, formatarDiaCurto } from '../../../utils/formatters';
import { ajudaPeriodos } from '../../ajuda/ebd';
import { Badge } from '../../components/comum/Badge';
import { Botao } from '../../components/comum/Botao';
import { Esqueleto } from '../../components/comum/Carregando';
import { EmptyState } from '../../components/comum/EmptyState';
import { ErroCarregamento } from '../../components/comum/ErroCarregamento';
import { PageHeader } from '../../components/comum/PageHeader';
import { LicaoFormModal, PeriodoFormModal } from '../../components/ebd/PeriodoModais';
import '../../components/ebd/Ebd.css';

type ModalPeriodo = { tipo: 'periodo'; periodo?: PeriodoResponse } | { tipo: 'licao'; periodo: PeriodoResponse; licao?: LicaoResponse };

export function Periodos() {
  const { pode } = useAuth();
  const gestao = pode('Gestao');
  const [modal, setModal] = useState<ModalPeriodo | null>(null);
  const carregar = useCallback(() => ebdService.periodos(), []);
  const { data, erro, recarregar } = useFetch(carregar);
  const novo = gestao && data && <Botao icone={<Plus size={17} />} onClick={() => setModal({ tipo: 'periodo' })}>Novo período</Botao>;
  const excluir = async (p: PeriodoResponse, l?: LicaoResponse) => {
    if (!await confirmAction({
      title: l ? `Excluir a lição ${l.numero}?` : `Excluir ${p.titulo}?`,
      text: `${l ? l.titulo : p.licoes.length ? `As ${p.licoes.length} lições dele também são excluídas` : 'O período não tem lições'}. Se já houver chamada com ${l ? 'esta lição' : 'alguma lição dele'}, o sistema não deixa excluir.`,
      confirmText: 'Excluir', danger: true,
    })) return;
    try {
      if (l) await ebdService.excluirLicao(p.id, l.id); else await ebdService.excluirPeriodo(p.id);
      toast.success(l ? 'Lição excluída.' : 'Período excluído.');
      recarregar();
    } catch (err) { tratarErro(err, 'Não foi possível excluir.'); }
  };
  const aberto = data?.find(p => p.atual) ?? data?.[0];

  return (
    <div className="page page-narrow">
      <PageHeader ajuda={ajudaPeriodos(gestao)} titulo="Lições da EBD" descricao="Trimestres da Escola Bíblica, com o tema, a revista e as lições." acoes={novo} />
      {erro ? <div className="card"><ErroCarregamento erro={erro} onTentar={recarregar} /></div>
        : !data ? <div className="card"><Esqueleto linhas={5} /></div>
        : data.length === 0 ? <div className="card"><EmptyState icone={BookOpen} titulo="Nenhum período cadastrado" descricao={gestao ? 'Cadastre o trimestre e as lições. A chamada do dia já sugere a lição.' : 'A secretaria cadastra os trimestres e as lições.'} acao={novo} /></div>
        : data.map(p => (
          <details key={p.id} className="card periodo" open={p.id === aberto?.id}>
            <summary>
              <ChevronRight size={18} aria-hidden="true" />
              <span className="lista-simples-principal">
                <span className="periodo-titulo">{p.titulo}{p.atual && <Badge tom="success" ponto>Atual</Badge>}</span>
                <span className="cell-sub">{[`${formatarData(p.inicio)} a ${formatarData(p.fim)}`, p.tema, p.revista].filter(Boolean).join(' · ')}</span>
              </span>
              <span className="cell-sub nowrap">{p.licoes.length} {p.licoes.length === 1 ? 'lição' : 'lições'}</span>
            </summary>
            {gestao && (
              <div className="periodo-acoes">
                <Botao variante="soft" tamanho="sm" icone={<Plus size={15} />} onClick={() => setModal({ tipo: 'licao', periodo: p })}>Incluir lição</Botao>
                <Botao variante="ghost" tamanho="sm" icone={<Pencil size={14} />} onClick={() => setModal({ tipo: 'periodo', periodo: p })}>Editar período</Botao>
                <Botao variante="danger-ghost" tamanho="sm" icone={<Trash2 size={14} />} onClick={() => excluir(p)}>Excluir período</Botao>
              </div>
            )}
            {p.licoes.length === 0 ? <EmptyState compacto icone={BookOpen} titulo="Nenhuma lição ainda" /> : (
              <ul className="lista-simples" style={{ borderTop: '1px solid var(--line)' }}>
                {p.licoes.map(l => (
                  <li key={l.id}>
                    <span className="licao-numero" aria-label={`Lição ${l.numero}`}>{l.numero}</span>
                    <div className="lista-simples-principal"><span className="cell-main">{l.titulo}</span><span className="cell-sub">{[l.data ? formatarDiaCurto(l.data) : 'Sem data', l.textoAureo].filter(Boolean).join(' · ')}</span></div>
                    {gestao && <Botao variante="ghost" tamanho="sm" className="btn-icon" icone={<Pencil size={15} />} aria-label={`Editar lição ${l.numero}`} onClick={() => setModal({ tipo: 'licao', periodo: p, licao: l })} />}
                    {gestao && <Botao variante="danger-ghost" tamanho="sm" className="btn-icon" icone={<Trash2 size={15} />} aria-label={`Excluir lição ${l.numero}`} onClick={() => excluir(p, l)} />}
                  </li>
                ))}
              </ul>
            )}
          </details>
        ))}
      {modal?.tipo === 'periodo' && <PeriodoFormModal periodo={modal.periodo} periodos={data ?? []} onFechar={() => setModal(null)} onSalvo={() => { setModal(null); recarregar(); }} />}
      {modal?.tipo === 'licao' && <LicaoFormModal periodo={modal.periodo} licao={modal.licao} onFechar={() => setModal(null)} onSalvo={recarregar} />}
    </div>
  );
}
