import { addDays, subMonths } from 'date-fns';
import { AlertTriangle, BookOpen, ChevronLeft, ChevronRight, Users } from 'lucide-react';
import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../application/contexts/AuthContext';
import { useFetch } from '../../../application/hooks/useFetch';
import { useFiltrosUrl } from '../../../application/hooks/useFiltrosUrl';
import { ebdService } from '../../../infrastructure/api/ebdService';
import { FALTAS_ALERTA, ultimoDomingo } from '../../../utils/ebd';
import { formatarDataExtenso, formatarMoeda, formatarNumero, formatarPercentual, hojeIso, lerDataLocal, paraDataIso } from '../../../utils/formatters';
import { ajudaRelatoriosEbd } from '../../ajuda/ebd';
import { Badge } from '../../components/comum/Badge';
import { Esqueleto } from '../../components/comum/Carregando';
import { EmptyState } from '../../components/comum/EmptyState';
import { ErroCarregamento } from '../../components/comum/ErroCarregamento';
import { PageHeader } from '../../components/comum/PageHeader';
import { SeletorCongregacao } from '../../components/comum/SeletorCongregacao';
import { Tabs } from '../../components/comum/Tabs';
import { SeletorPeriodo } from '../../components/financeiro/SeletorPeriodo';
import '../financeiro/Financeiro.css';
import '../../components/ebd/Ebd.css';

export function RelatoriosEbd() {
  const { params, definir } = useFiltrosUrl();
  const aba = params.get('aba') === 'frequencia' ? 'frequencia' : 'domingo';
  return (
    <div className="page">
      <PageHeader ajuda={ajudaRelatoriosEbd()} titulo="Relatórios da EBD" descricao="O domingo por classe e a frequência de cada aluno." />
      <Tabs idBase="ebd" rotulo="Relatórios" ativa={aba} onMudar={a => definir({ aba: a === 'domingo' ? null : a })} abas={[{ id: 'domingo', rotulo: 'Domingo' }, { id: 'frequencia', rotulo: 'Frequência' }]} />
      <div role="tabpanel" id={`ebd-painel-${aba}`} aria-labelledby={`ebd-aba-${aba}`} className="stack">{aba === 'domingo' ? <Domingo /> : <Frequencia />}</div>
    </div>
  );
}

function Domingo() {
  const { congregacaoFixa } = useAuth();
  const { params, definir } = useFiltrosUrl();
  const data = params.get('data') || ultimoDomingo();
  const congregacaoId = params.get('congregacaoId') ?? '';
  const carregar = useCallback(() => ebdService.relatorioDomingo({ data, congregacaoId: congregacaoId || undefined }), [data, congregacaoId]);
  const { data: r, erro, recarregar, carregando } = useFetch(carregar);
  const semanas = (n: number) => paraDataIso(addDays(lerDataLocal(data)!, n * 7));
  const mostraCong = !congregacaoFixa && !congregacaoId && new Set(r?.classes.map(c => c.congregacaoId)).size > 1;
  const comAula = r?.classes.filter(c => c.aulaRegistrada) ?? [];
  const esperados = comAula.reduce((s, c) => s + c.matriculados, 0);
  const faltam = r ? r.classes.length - comAula.length : 0;

  return (
    <>
      <div className="card card-body row" style={{ justifyContent: 'space-between' }}>
        <div className="domingo-nav">
          <button type="button" className="btn btn-secondary btn-icon" aria-label="Semana anterior" onClick={() => definir({ data: semanas(-1) })}><ChevronLeft size={17} /></button>
          <input type="date" className="input" aria-label="Data" value={data} max={hojeIso()} onChange={e => e.target.value && definir({ data: e.target.value })} />
          <button type="button" className="btn btn-secondary btn-icon" aria-label="Semana seguinte" disabled={semanas(1) > hojeIso()} onClick={() => definir({ data: semanas(1) })}><ChevronRight size={17} /></button>
        </div>
        {!congregacaoFixa && <div style={{ minWidth: 220 }}><SeletorCongregacao aria-label="Congregação" valor={congregacaoId} onChange={v => definir({ congregacaoId: v })} /></div>}
      </div>
      {erro ? <div className="card"><ErroCarregamento erro={erro} onTentar={recarregar} /></div>
        : !r ? <div className="card"><Esqueleto linhas={6} /></div>
        : r.classes.length === 0 ? <div className="card"><EmptyState icone={BookOpen} titulo="Nenhuma classe ativa" descricao="Cadastre as classes da EBD para acompanhar o domingo." /></div>
        : (
          <div className={`stack ${carregando ? 'atualizando' : ''}`}>
            <div className="tiles-resumo">
              <div className="card tile-resumo tile-resumo-destaque"><span className="tile-resumo-rotulo">Presença · {formatarDataExtenso(r.data)}</span><span className="tile-resumo-valor">{comAula.length ? formatarPercentual(r.percentualPresenca) : '—'}</span><span className="cell-sub">{comAula.length ? `${formatarNumero(r.presentes)} de ${formatarNumero(esperados)} alunos das classes com chamada` : 'Nenhuma chamada registrada'}</span></div>
              <div className="card tile-resumo"><span className="tile-resumo-rotulo">Visitantes</span><span className="tile-resumo-valor">{formatarNumero(r.visitantes)}</span></div>
              <div className="card tile-resumo"><span className="tile-resumo-rotulo">Bíblias e revistas</span><span className="tile-resumo-valor">{formatarNumero(r.biblias)} e {formatarNumero(r.revistas)}</span></div>
              <div className="card tile-resumo"><span className="tile-resumo-rotulo">Oferta</span><span className="tile-resumo-valor">{formatarMoeda(r.oferta)}</span></div>
            </div>
            {faltam > 0 && <div className="alert alert-gold" role="status"><AlertTriangle size={18} aria-hidden="true" /><span>{faltam === 1 ? 'Falta a chamada de 1 classe.' : `Faltam as chamadas de ${faltam} classes.`} Os números acima não contam {faltam === 1 ? 'essa classe' : 'essas classes'}.</span></div>}
            <div className="card table-wrap">
              <table className="table tabela-cartoes">
                <thead><tr><th>Classe</th>{['Matriculados', 'Presentes', 'Ausentes', 'Visitantes', 'Bíblias', 'Revistas', 'Oferta'].map(t => <th key={t} className="text-right">{t}</th>)}</tr></thead>
                <tbody>
                  {r.classes.map(c => {
                    const n = (v: number) => (c.aulaRegistrada ? formatarNumero(v) : '—');
                    return (
                      <tr key={c.classeId}>
                        <td><Link to={`/ebd/classes/${c.classeId}/chamada?data=${r.data}`} className="cell-main">{c.classe}</Link> {!c.aulaRegistrada && <Badge tom="gold">Sem chamada</Badge>}{mostraCong && <div className="cell-sub">{c.congregacao}</div>}</td>
                        <td className="text-right num" data-rotulo="Matriculados">{c.matriculados}</td>
                        <td className="text-right num" data-rotulo="Presentes">{n(c.presentes)}</td>
                        <td className="text-right num" data-rotulo="Ausentes">{n(c.ausentes)}</td>
                        <td className="text-right num" data-rotulo="Visitantes">{n(c.visitantes)}</td>
                        <td className="text-right num" data-rotulo="Bíblias">{n(c.biblias)}</td>
                        <td className="text-right num" data-rotulo="Revistas">{n(c.revistas)}</td>
                        <td className="text-right num" data-rotulo="Oferta">{c.aulaRegistrada ? formatarMoeda(c.oferta) : '—'}</td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot><tr><td>Total</td>{([['Matriculados', r.matriculados], ['Presentes', r.presentes], ['Ausentes', r.ausentes], ['Visitantes', r.visitantes], ['Bíblias', r.biblias], ['Revistas', r.revistas]] as const).map(([t, v]) => <td key={t} className="text-right num" data-rotulo={t}>{formatarNumero(v)}</td>)}<td className="text-right num" data-rotulo="Oferta">{formatarMoeda(r.oferta)}</td></tr></tfoot>
              </table>
            </div>
          </div>
        )}
    </>
  );
}

function Frequencia() {
  const { params, definir } = useFiltrosUrl();
  // Mesmo padrão da API: últimos três meses.
  const [padrao] = useState(() => ({ de: paraDataIso(subMonths(new Date(), 3)), ate: hojeIso() }));
  const de = params.get('de') ?? padrao.de;
  const ate = params.get('ate') ?? padrao.ate;
  const carregarClasses = useCallback(() => ebdService.classes({ incluirInativas: true }), []);
  const { data: classes, erro: erroClasses, recarregar: recarregarClasses } = useFetch(carregarClasses);
  const classeId = params.get('classeId') || classes?.find(c => c.ativa)?.id || classes?.[0]?.id || '';
  const carregar = useCallback(() => ebdService.frequencia({ classeId, de, ate }), [classeId, de, ate]);
  const { data, erro, recarregar, carregando } = useFetch(classeId ? carregar : null);
  const alunos = [...(data ?? [])].sort((a, b) => b.faltasSeguidas - a.faltasSeguidas || a.nome.localeCompare(b.nome));
  const emAlerta = alunos.filter(a => a.faltasSeguidas >= FALTAS_ALERTA).length;
  const variasCong = new Set(classes?.map(c => c.congregacaoId)).size > 1;

  if (erroClasses) return <div className="card"><ErroCarregamento erro={erroClasses} onTentar={recarregarClasses} /></div>;
  if (classes?.length === 0) return <div className="card"><EmptyState icone={BookOpen} titulo="Nenhuma classe cadastrada" /></div>;
  return (
    <>
      <div className="card card-body row" style={{ justifyContent: 'space-between' }}>
        <select className="select" style={{ width: 'auto', minWidth: 220, maxWidth: '100%' }} aria-label="Classe" value={classeId} onChange={e => definir({ classeId: e.target.value })}>
          {classes?.map(c => <option key={c.id} value={c.id}>{c.nome}{variasCong ? ` · ${c.congregacao}` : ''}{c.ativa ? '' : ' (desativada)'}</option>)}
        </select>
        <SeletorPeriodo valor={{ de, ate }} onChange={p => definir({ de: p.de, ate: p.ate })} />
      </div>
      {emAlerta > 0 && <div className="alert alert-danger" role="status"><AlertTriangle size={18} aria-hidden="true" /><span><strong>{emAlerta} {emAlerta === 1 ? 'aluno está' : 'alunos estão'} com {FALTAS_ALERTA} ou mais faltas seguidas.</strong> Vale uma ligação ou visita.</span></div>}
      <div className="card">
        {erro ? <ErroCarregamento erro={erro} onTentar={recarregar} />
          : !data ? <Esqueleto linhas={5} />
          : alunos.length === 0 ? <EmptyState icone={Users} titulo="Nenhum aluno matriculado nesta classe" />
          : (
            <div className={`table-wrap ${carregando ? 'atualizando' : ''}`}>
              <table className="table tabela-cartoes">
                <thead><tr><th>Aluno</th><th>Presenças</th><th>Frequência</th><th>Faltas seguidas</th></tr></thead>
                <tbody>
                  {alunos.map(a => (
                    <tr key={a.membroId} className={a.faltasSeguidas >= FALTAS_ALERTA ? 'aluno-alerta' : ''}>
                      <td><Link to={`/membros/${a.membroId}`} className="cell-main">{a.nome}</Link></td>
                      <td className="num" data-rotulo="Presenças">{a.aulas ? `${a.presencas} de ${a.aulas} ${a.aulas === 1 ? 'aula' : 'aulas'}` : <span className="muted">Nenhuma aula no período</span>}</td>
                      <td data-rotulo="Frequência">{a.aulas ? <><span className="num">{formatarPercentual(a.percentual)}</span><div className="barra-h-trilho freq-barra" aria-hidden="true"><div className="barra-h-preenchimento" style={{ width: `${a.percentual}%` }} /></div></> : '—'}</td>
                      <td data-rotulo="Faltas seguidas">{a.faltasSeguidas >= FALTAS_ALERTA ? <Badge tom="danger">{a.faltasSeguidas} faltas</Badge> : a.faltasSeguidas === 0 ? '—' : a.faltasSeguidas}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
      </div>
      <p className="muted small">Contam as aulas desde a matrícula de cada aluno e as anteriores em que ele está na chamada.</p>
    </>
  );
}
