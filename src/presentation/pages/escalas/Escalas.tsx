import { addDays } from 'date-fns';
import { CalendarPlus, ClipboardList, FilterX } from 'lucide-react';
import { useCallback, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useFetch } from '../../../application/hooks/useFetch';
import { useFiltrosUrl } from '../../../application/hooks/useFiltrosUrl';
import { useGestaoMinisterios } from '../../../application/hooks/useGestaoMinisterios';
import type { StatusEscala } from '../../../domain/models/enums';
import type { AvisoEscala as Aviso } from '../../../domain/models/ministerio';
import { opcoes, ROTULO_STATUS_ESCALA } from '../../../domain/models/rotulos';
import { escalaService, ministerioService } from '../../../infrastructure/api/ministerioService';
import { formatarDiaCurto, formatarHora, hojeIso, lerDataLocal, paraDataIso } from '../../../utils/formatters';
import { ajudaEscalas } from '../../ajuda/escalas';
import { Botao } from '../../components/comum/Botao';
import { Campo } from '../../components/comum/Campo';
import { Esqueleto } from '../../components/comum/Carregando';
import { EmptyState } from '../../components/comum/EmptyState';
import { ErroCarregamento } from '../../components/comum/ErroCarregamento';
import { PageHeader } from '../../components/comum/PageHeader';
import { AvisoEscala } from '../../components/escalas/AvisoEscala';
import { BadgeStatusEscala, ResumoConfirmacoes } from '../../components/escalas/BadgesEscala';
import { EscalaFormModal } from '../../components/escalas/EscalaFormModal';
import '../../components/escalas/Escalas.css';

/** Mesmo período padrão da API. */
const DIAS_PADRAO = 60;
const MAX_DIAS = 366;

export function Escalas() {
  const navigate = useNavigate();
  const { gerenciaAlgum } = useGestaoMinisterios();
  const { params, definir, limpar } = useFiltrosUrl();
  const [criando, setCriando] = useState(false);
  // Quem recebeu (ou não) o aviso da escala que acabou de ser excluída.
  const avisoExclusao = (useLocation().state as { avisoExclusao?: Aviso } | null)?.avisoExclusao;

  const de = params.get('de') || hojeIso();
  const ate = params.get('ate') || paraDataIso(addDays(lerDataLocal(de) ?? new Date(), DIAS_PADRAO));
  const ministerioId = params.get('ministerioId') ?? '';
  const status = (params.get('status') as StatusEscala) || '';
  const erroPeriodo = ate < de ? 'O fim deve ser depois do início.'
    : paraDataIso(addDays(lerDataLocal(de) ?? new Date(), MAX_DIAS)) < ate ? 'Use um período de até um ano.' : undefined;

  const carregar = useCallback(
    () => escalaService.listar({ de, ate, ministerioId: ministerioId || undefined, status: status || undefined }),
    [de, ate, ministerioId, status],
  );
  const { data, erro, recarregar, carregando } = useFetch(erroPeriodo ? null : carregar);
  const carregarMinisterios = useCallback(() => ministerioService.listar({ incluirInativos: true }), []);
  const { data: ministerios } = useFetch(carregarMinisterios);

  const temFiltro = ['de', 'ate', 'ministerioId', 'status'].some(f => params.get(f));
  const nova = gerenciaAlgum && <Botao icone={<CalendarPlus size={17} />} onClick={() => setCriando(true)}>Nova escala</Botao>;

  return (
    <div className="page">
      <PageHeader ajuda={ajudaEscalas(gerenciaAlgum)} titulo="Escalas" descricao="Quem serve em cada culto e quem já confirmou presença." acoes={nova} />
      {avisoExclusao && <AvisoEscala titulo="Escala excluída." aviso={avisoExclusao} onFechar={() => navigate('.', { replace: true, state: null })} />}
      <div className="card">
        <div className="card-body toolbar">
          <Campo rotulo="De">{p => <input {...p} type="date" className="input" value={de} onChange={e => definir({ de: e.target.value })} />}</Campo>
          <Campo rotulo="Até" erro={erroPeriodo}>{p => <input {...p} type="date" className="input" value={ate} min={de} onChange={e => definir({ ate: e.target.value })} />}</Campo>
          <Campo rotulo="Ministério">
            {p => (
              <select {...p} className="select" value={ministerioId} onChange={e => definir({ ministerioId: e.target.value })}>
                <option value="">Todos</option>
                {(ministerios ?? []).map(m => <option key={m.id} value={m.id}>{m.nome}{m.ativo ? '' : ' (desativado)'}</option>)}
              </select>
            )}
          </Campo>
          <Campo rotulo="Situação">
            {p => (
              <select {...p} className="select" value={status} onChange={e => definir({ status: e.target.value })}>
                <option value="">Todas</option>
                {opcoes(ROTULO_STATUS_ESCALA).map(([v, r]) => <option key={v} value={v}>{r}</option>)}
              </select>
            )}
          </Campo>
          {temFiltro && <Botao variante="ghost" icone={<FilterX size={16} />} onClick={() => limpar()}>Limpar</Botao>}
        </div>
        {erroPeriodo ? <EmptyState icone={ClipboardList} titulo="Revise o período" descricao={erroPeriodo} />
          : erro ? <ErroCarregamento erro={erro} onTentar={recarregar} />
          : !data ? <Esqueleto linhas={6} />
          : data.length === 0 ? (
            <EmptyState icone={ClipboardList} titulo="Nenhuma escala neste período"
              descricao={temFiltro ? 'Ajuste os filtros ou o período.' : gerenciaAlgum ? 'Crie uma escala para um culto da agenda e escale as pessoas de cada função.' : 'As escalas são montadas pelos líderes e pela secretaria.'}
              acao={nova} />
          ) : (
            <div className={`table-wrap ${carregando ? 'atualizando' : ''}`}>
              <table className="table tabela-cartoes">
                <thead><tr><th>Data</th><th>Culto ou evento</th><th>Ministério</th><th>Equipe</th><th>Situação</th></tr></thead>
                <tbody>
                  {data.map(e => (
                    <tr key={e.id}>
                      <td className="nowrap num" data-rotulo="Data">{formatarDiaCurto(e.inicio)}, {formatarHora(e.inicio)}</td>
                      <td data-rotulo="Evento"><Link to={`/escalas/${e.id}`} className="cell-main">{e.evento}</Link></td>
                      <td data-rotulo="Ministério">{e.ministerio}</td>
                      <td data-rotulo="Equipe"><ResumoConfirmacoes escala={e} /></td>
                      <td data-rotulo="Situação"><BadgeStatusEscala status={e.status} cultoStatus={e.cultoStatus} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
      </div>
      {criando && <EscalaFormModal ministerioId={ministerioId || undefined} onFechar={() => setCriando(false)} onSalvo={e => navigate(`/escalas/${e.id}`)} />}
    </div>
  );
}
