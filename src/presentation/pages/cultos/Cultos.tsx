import {
  addDays, addMonths, endOfMonth, endOfWeek, format, isSameDay, isSameMonth, startOfMonth, startOfWeek, subMonths,
} from 'date-fns';
import { CalendarDays, CalendarPlus, ChevronLeft, ChevronRight, List, Settings, Sparkles, Users } from 'lucide-react';
import { useCallback, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../application/contexts/AuthContext';
import { useFetch } from '../../../application/hooks/useFetch';
import { useFiltrosUrl } from '../../../application/hooks/useFiltrosUrl';
import type { CultoResumoResponse } from '../../../domain/models/culto';
import type { StatusCulto } from '../../../domain/models/enums';
import { opcoes, ROTULO_STATUS_CULTO } from '../../../domain/models/rotulos';
import { cultoService, tipoCultoService } from '../../../infrastructure/api/cultoService';
import { formatarHora, lerDataLocal, nomeDoMes, paraDataIso } from '../../../utils/formatters';
import { ajudaCultos } from '../../ajuda/cultos';
import { Esqueleto } from '../../components/comum/Carregando';
import { EmptyState } from '../../components/comum/EmptyState';
import { ErroCarregamento } from '../../components/comum/ErroCarregamento';
import { PageHeader } from '../../components/comum/PageHeader';
import { SeletorCongregacao } from '../../components/comum/SeletorCongregacao';
import { BadgeStatusCulto, CorTipo } from '../../components/cultos/BadgeStatusCulto';
import { CultoFormModal } from '../../components/cultos/CultoFormModal';
import { GerarCultosModal } from '../../components/cultos/GerarCultosModal';
import './Cultos.css';

type Visao = 'calendario' | 'lista';
const CHAVE_VISAO = '@Aliance:visaoCultos';
const DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const DIAS_LONGOS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];

export function Cultos() {
  const { pode, congregacaoFixa } = useAuth();
  const navigate = useNavigate();
  const gestao = pode('Gestao');
  const { params, definir } = useFiltrosUrl();
  const [visao, setVisao] = useState<Visao>(() => (localStorage.getItem(CHAVE_VISAO) as Visao) || 'calendario');
  const [modal, setModal] = useState<{ tipo: 'novo'; data?: string } | { tipo: 'gerar' } | null>(null);

  const hoje = new Date();
  const mesParam = params.get('mes'); // yyyy-MM
  const mes = mesParam && /^\d{4}-\d{2}$/.test(mesParam) ? new Date(`${mesParam}-01T00:00:00`) : startOfMonth(hoje);
  const inicioGrade = startOfWeek(startOfMonth(mes));
  const fimGrade = endOfWeek(endOfMonth(mes));
  const congregacaoId = params.get('congregacaoId') ?? '';
  const tipoCultoId = params.get('tipoCultoId') ?? '';
  const status = (params.get('status') as StatusCulto) || '';

  const de = paraDataIso(visao === 'calendario' ? inicioGrade : startOfMonth(mes));
  const ate = paraDataIso(visao === 'calendario' ? fimGrade : endOfMonth(mes));
  const carregar = useCallback(
    () => cultoService.listar({ de, ate, congregacaoId: congregacaoId || undefined, tipoCultoId: tipoCultoId || undefined, status: status || undefined }),
    [de, ate, congregacaoId, tipoCultoId, status],
  );
  const { data, erro, recarregar, carregando } = useFetch(carregar);
  const carregarTipos = useCallback(() => tipoCultoService.listar(true), []);
  const { data: tipos } = useFetch(carregarTipos);

  const mudarMes = (d: Date) => definir({ mes: isSameMonth(d, hoje) ? null : format(d, 'yyyy-MM') });
  const mudarVisao = (v: Visao) => { setVisao(v); localStorage.setItem(CHAVE_VISAO, v); };

  const cultos = [...(data ?? [])].sort((a, b) => a.inicio.localeCompare(b.inicio));
  const porDia = new Map<string, CultoResumoResponse[]>();
  for (const c of cultos) { const k = c.inicio.slice(0, 10); porDia.set(k, [...(porDia.get(k) ?? []), c]); }

  return (
    <div className="page">
      <PageHeader
        ajuda={ajudaCultos(gestao)}
        titulo="Cultos"
        descricao="Agenda de cultos, quem prega, público e visitantes."
        acoes={gestao && <>
          <Link to="/cultos/configuracoes" className="btn btn-secondary"><Settings size={16} /> Configurações</Link>
          <button type="button" className="btn btn-secondary" onClick={() => setModal({ tipo: 'gerar' })}><Sparkles size={16} /> Gerar agenda</button>
          <button type="button" className="btn btn-primary" onClick={() => setModal({ tipo: 'novo' })}><CalendarPlus size={17} /> Agendar culto</button>
        </>}
      />

      <div className="card">
        <div className="card-body agenda-barra">
          <div className="agenda-mes">
            <button type="button" className="btn btn-secondary btn-icon btn-sm" onClick={() => mudarMes(subMonths(mes, 1))} aria-label="Mês anterior"><ChevronLeft size={16} /></button>
            <h2 aria-live="polite">{nomeDoMes(mes.getMonth() + 1)} <span className="muted">{mes.getFullYear()}</span></h2>
            <button type="button" className="btn btn-secondary btn-icon btn-sm" onClick={() => mudarMes(addMonths(mes, 1))} aria-label="Próximo mês"><ChevronRight size={16} /></button>
            {!isSameMonth(mes, hoje) && <button type="button" className="btn btn-ghost btn-sm" onClick={() => mudarMes(hoje)}>Hoje</button>}
          </div>
          <div className="agenda-filtros">
            {!congregacaoFixa && (
              <><label className="sr-only" htmlFor="ag-cong">Congregação</label>
              <SeletorCongregacao id="ag-cong" valor={congregacaoId} onChange={v => definir({ congregacaoId: v })} /></>
            )}
            <label className="sr-only" htmlFor="ag-tipo">Tipo de culto</label>
            <select id="ag-tipo" className="select" value={tipoCultoId} onChange={e => definir({ tipoCultoId: e.target.value })}>
              <option value="">Todos os tipos</option>
              {(tipos ?? []).map(t => <option key={t.id} value={t.id}>{t.nome}</option>)}
            </select>
            <label className="sr-only" htmlFor="ag-status">Situação</label>
            <select id="ag-status" className="select" value={status} onChange={e => definir({ status: e.target.value })}>
              <option value="">Todas as situações</option>
              {opcoes(ROTULO_STATUS_CULTO).map(([v, r]) => <option key={v} value={v}>{r}</option>)}
            </select>
            <div className="segmentado agenda-visao" role="group" aria-label="Visualização">
              <button type="button" className={visao === 'calendario' ? 'ativo' : ''} aria-pressed={visao === 'calendario'} onClick={() => mudarVisao('calendario')}><CalendarDays size={15} aria-hidden="true" /> Calendário</button>
              <button type="button" className={visao === 'lista' ? 'ativo' : ''} aria-pressed={visao === 'lista'} onClick={() => mudarVisao('lista')}><List size={15} aria-hidden="true" /> Lista</button>
            </div>
          </div>
        </div>

        {erro ? <ErroCarregamento erro={erro} onTentar={recarregar} />
          : !data ? <Esqueleto linhas={8} />
          : (
            <div className={carregando ? 'atualizando' : ''}>
              {/* No celular, a lista é sempre usada (o calendário fica escondido por CSS). */}
              {visao === 'calendario' && (
                <Calendario inicio={inicioGrade} fim={fimGrade} mes={mes} porDia={porDia}
                  onNovo={gestao ? d => setModal({ tipo: 'novo', data: d }) : undefined} />
              )}
              <div className={visao === 'calendario' ? 'so-celular' : ''}>
                <ListaAgenda cultos={cultos.filter(c => isSameMonth(lerDataLocal(c.inicio)!, mes))} mostrarCongregacao={!congregacaoFixa}
                  vazio={<EmptyState icone={CalendarDays} titulo={`Nenhum culto em ${nomeDoMes(mes.getMonth() + 1).toLowerCase()}`}
                    descricao={gestao ? 'Agende um culto ou gere a agenda a partir das programações semanais.' : undefined} />} />
              </div>
            </div>
          )}
      </div>

      {modal?.tipo === 'novo' && <CultoFormModal dataInicial={modal.data} onFechar={() => setModal(null)} onSalvo={c => { setModal(null); navigate(`/cultos/${c.id}`); }} />}
      {modal?.tipo === 'gerar' && <GerarCultosModal onFechar={() => setModal(null)} onGerado={recarregar} />}
    </div>
  );
}

function Calendario({ inicio, fim, mes, porDia, onNovo }: {
  inicio: Date; fim: Date; mes: Date; porDia: Map<string, CultoResumoResponse[]>; onNovo?: (data: string) => void;
}) {
  const dias: Date[] = [];
  for (let d = inicio; d <= fim; d = addDays(d, 1)) dias.push(d);
  const hoje = new Date();
  return (
    <div className="calendario so-desktop">
      <div className="calendario-cabecalho" aria-hidden="true">
        {DIAS.map(d => <div key={d}>{d}</div>)}
      </div>
      <div className="calendario-dias">
        {dias.map(d => {
          const chave = paraDataIso(d);
          const lista = porDia.get(chave) ?? [];
          const fora = !isSameMonth(d, mes);
          return (
            <div key={chave} className={`calendario-dia ${fora ? 'fora' : ''} ${isSameDay(d, hoje) ? 'hoje' : ''}`}>
              <div className="calendario-dia-topo">
                <span className="calendario-numero" aria-hidden="true">{d.getDate()}</span>
                <span className="sr-only">{DIAS_LONGOS[d.getDay()]}, {d.getDate()} de {nomeDoMes(d.getMonth() + 1)}{lista.length === 0 ? ': sem cultos' : ''}</span>
                {onNovo && !fora && <button type="button" className="calendario-novo" onClick={() => onNovo(chave)} aria-label={`Agendar culto em ${d.getDate()}/${d.getMonth() + 1}`}>+</button>}
              </div>
              {lista.map(c => (
                <Link key={c.id} to={`/cultos/${c.id}`} className={`evento-cal status-${c.status}`} style={{ borderLeftColor: c.cor ?? 'var(--chart-neutro)' }}
                  title={`${formatarHora(c.inicio)} · ${c.titulo || c.tipoCulto} · ${c.local}`}>
                  <span className="evento-cal-hora">{formatarHora(c.inicio)}</span> {c.titulo || c.tipoCulto}
                </Link>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ListaAgenda({ cultos, mostrarCongregacao, vazio }: { cultos: CultoResumoResponse[]; mostrarCongregacao: boolean; vazio: React.ReactNode }) {
  if (cultos.length === 0) return <>{vazio}</>;
  const grupos = new Map<string, CultoResumoResponse[]>();
  for (const c of cultos) { const k = c.inicio.slice(0, 10); grupos.set(k, [...(grupos.get(k) ?? []), c]); }
  const hoje = paraDataIso(new Date());
  return (
    <ol className="agenda-lista">
      {[...grupos.entries()].map(([dia, lista]) => {
        const d = new Date(`${dia}T00:00:00`);
        return (
          <li key={dia} className={`agenda-dia ${dia === hoje ? 'hoje' : ''} ${dia < hoje ? 'passado' : ''}`}>
            <div className="agenda-data">
              <span className="agenda-data-num">{format(d, 'dd')}</span>
              <span className="agenda-data-sem">{DIAS_LONGOS[d.getDay()].split('-')[0]}</span>
            </div>
            <ul className="agenda-cultos">
              {lista.map(c => (
                <li key={c.id}>
                  <Link to={`/cultos/${c.id}`} className={`agenda-culto status-${c.status}`}>
                    <CorTipo cor={c.cor} tamanho={12} />
                    <div className="agenda-culto-info">
                      <span className="agenda-culto-titulo">{c.titulo || c.tipoCulto}</span>
                      <span className="cell-sub">
                        {formatarHora(c.inicio)}–{formatarHora(c.fim)} · {c.local}{mostrarCongregacao ? ` · ${c.congregacao}` : ''}
                        {c.pregador ? ` · ${c.pregador}` : ''}
                      </span>
                    </div>
                    <div className="agenda-culto-meta">
                      {c.publicoTotal != null && <span className="cell-sub"><Users size={13} aria-hidden="true" /> {c.publicoTotal}</span>}
                      <BadgeStatusCulto status={c.status} />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </li>
        );
      })}
    </ol>
  );
}
