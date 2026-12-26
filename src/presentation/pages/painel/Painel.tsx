import { ArrowDownRight, ArrowUpRight, BookOpen, CalendarDays, Cake, ClipboardList, HandCoins, MapPin, Mic, Users } from 'lucide-react';
import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../application/contexts/AuthContext';
import { useFetch } from '../../../application/hooks/useFetch';
import type { Id } from '../../../domain/models/common';
import type { DashboardResponse, FinanceiroPainel } from '../../../domain/models/dashboard';
import { dashboardService } from '../../../infrastructure/api/dashboardService';
import {
  formatarDataExtenso, formatarDiaCurto, formatarHora, formatarMoeda, formatarNumero, formatarPercentual, hojeIso,
} from '../../../utils/formatters';
import { ajudaPainel } from '../../ajuda/geral';
import { BotaoAjuda } from '../../components/comum/BotaoAjuda';
import { Avatar } from '../../components/comum/Avatar';
import { Badge } from '../../components/comum/Badge';
import { Esqueleto } from '../../components/comum/Carregando';
import { EmptyState } from '../../components/comum/EmptyState';
import { ErroCarregamento } from '../../components/comum/ErroCarregamento';
import { SeletorCongregacao } from '../../components/comum/SeletorCongregacao';
import './Painel.css';

export function Painel() {
  const { usuario, pode, congregacaoFixa } = useAuth();
  const [congregacaoId, setCongregacaoId] = useState<Id | ''>('');
  const carregar = useCallback(() => dashboardService.obter(congregacaoId || undefined), [congregacaoId]);
  const { data, carregando, erro, recarregar } = useFetch(carregar);
  const primeiroNome = usuario?.nome.split(' ')[0] ?? '';

  return (
    <div className="page painel">
      <header className="page-header">
        <div className="titulo">
          <div className="titulo-com-ajuda"><h1>Olá, {primeiroNome}</h1><BotaoAjuda ajuda={ajudaPainel(pode('Gestao'), pode('Financeiro'))} /></div>
          <p className="descricao painel-data">{formatarDataExtenso(hojeIso())}</p>
        </div>
        {!congregacaoFixa && (
          <div className="acoes">
            <label className="sr-only" htmlFor="painel-congregacao">Congregação</label>
            <SeletorCongregacao id="painel-congregacao" valor={congregacaoId} onChange={setCongregacaoId} />
          </div>
        )}
      </header>

      {erro ? <div className="card"><ErroCarregamento erro={erro} onTentar={recarregar} /></div>
        : !data ? <div className="card"><Esqueleto linhas={6} /></div>
        : <Conteudo dados={data} podeGestao={pode('Gestao')} podeMinisterios={pode('Ministerios')} atualizando={carregando} />}
    </div>
  );
}

function Conteudo({ dados, podeGestao, podeMinisterios, atualizando }: { dados: DashboardResponse; podeGestao: boolean; podeMinisterios: boolean; atualizando: boolean }) {
  const { membresia, financeiro, ebd, escalas } = dados;
  return (
    <div className={`painel-conteudo ${atualizando ? 'atualizando' : ''}`} aria-busy={atualizando}>
      <section aria-labelledby="painel-membresia">
        <h2 id="painel-membresia" className="painel-secao-titulo"><Users size={17} aria-hidden="true" /> Membresia</h2>
        <div className="tiles">
          <Tile rotulo="Membros" valor={membresia.membros} para={podeGestao ? '/membros?situacao=Membro' : undefined} />
          <Tile rotulo="Congregados" valor={membresia.congregados} para={podeGestao ? '/membros?situacao=Congregado' : undefined} />
          <Tile rotulo="Visitantes" valor={membresia.visitantes} para={podeGestao ? '/membros?situacao=Visitante' : undefined} />
          <Tile rotulo="Novos no mês" valor={membresia.novosNoMes} />
          <Tile rotulo="Batismos no ano" valor={membresia.batismosNoAno} />
          <Tile rotulo="Dizimistas" valor={membresia.dizimistas} />
        </div>
      </section>

      <div className="painel-grade">
        {financeiro && <BlocoFinanceiro f={financeiro} />}

        <section className="card painel-card" aria-labelledby="painel-cultos">
          <div className="card-header">
            <h2 id="painel-cultos"><CalendarDays size={17} aria-hidden="true" /> Próximos cultos</h2>
            <Link to="/cultos" className="small">Ver agenda</Link>
          </div>
          {dados.proximosCultos.length === 0 ? (
            <EmptyState compacto icone={CalendarDays} titulo="Nenhum culto agendado"
              descricao={podeGestao ? 'Cadastre uma programação semanal e use Gerar cultos para preencher a agenda.' : 'A agenda ainda não tem cultos marcados.'} />
          ) : (
            <ul className="lista-cultos">
              {dados.proximosCultos.map(c => (
                <li key={c.id}>
                  <Link to={`/cultos/${c.id}`} className="culto-item">
                    <span className="culto-data" style={{ borderColor: c.cor ?? 'var(--brand)' }}>
                      <span className="culto-dia">{formatarDiaCurto(c.inicio)}</span>
                      <span className="culto-hora">{formatarHora(c.inicio)}</span>
                    </span>
                    <span className="culto-info">
                      <span className="culto-titulo">{c.titulo ?? c.tipoCulto}</span>
                      <span className="culto-meta">
                        <span><MapPin size={13} aria-hidden="true" /> {c.local} · {c.congregacao}</span>
                        {c.pregador && <span><Mic size={13} aria-hidden="true" /> {c.pregador}</span>}
                      </span>
                    </span>
                    <span className="culto-escalas">
                      {c.status === 'Cancelado' ? <Badge tom="danger">Cancelado</Badge>
                        : c.escalas > 0 ? <Badge tom="brand">{c.escalas} {c.escalas === 1 ? 'escala' : 'escalas'}</Badge>
                        : <Badge>Sem escala</Badge>}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card painel-card" aria-labelledby="painel-aniversariantes">
          <div className="card-header">
            <h2 id="painel-aniversariantes"><Cake size={17} aria-hidden="true" /> Aniversariantes da semana{dados.aniversariantesDaSemana.length > 0 && ` (${dados.aniversariantesDaSemana.length})`}</h2>
            <Link to="/aniversariantes" className="small">Ver o mês</Link>
          </div>
          {dados.aniversariantesDaSemana.length === 0 ? (
            <EmptyState compacto icone={Cake} titulo="Nenhum aniversariante nesta semana" descricao="Quem tiver data de nascimento no cadastro aparece aqui." />
          ) : (
            <ul className="lista-pessoas lista-pessoas-rolagem">
              {dados.aniversariantesDaSemana.map(a => (
                <li key={a.id}>
                  <Avatar nome={a.nome} tamanho={34} />
                  <span className="pessoa-info">
                    <Link to={`/membros/${a.id}`} className="pessoa-nome">{a.nome}</Link>
                    <span className="pessoa-sub">{formatarDiaCurto(a.data)} · completa {a.idade} {a.idade === 1 ? 'ano' : 'anos'}</span>
                  </span>
                  {a.data === hojeIso() && <Badge tom="gold">Hoje</Badge>}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card painel-card" aria-labelledby="painel-escalas">
          <div className="card-header">
            <h2 id="painel-escalas"><ClipboardList size={17} aria-hidden="true" /> Escalas</h2>
            {podeMinisterios && <Link to="/escalas" className="small">Ver escalas</Link>}
          </div>
          <div className="card-body pendencias">
            <Pendencia valor={escalas.rascunhosFuturos} rotulo={escalas.rascunhosFuturos === 1 ? 'escala futura ainda em rascunho' : 'escalas futuras ainda em rascunho'} dica="Publique para avisar a equipe por e-mail." />
            <Pendencia valor={escalas.confirmacoesPendentes} rotulo={escalas.confirmacoesPendentes === 1 ? 'confirmação pendente' : 'confirmações pendentes'} dica="Pessoas escaladas que ainda não responderam." />
            <Pendencia valor={escalas.recusas} rotulo={escalas.recusas === 1 ? 'recusa para substituir' : 'recusas para substituir'} dica="Alguém não poderá servir: escale outra pessoa." alerta />
          </div>
        </section>

        {ebd && (
          <section className="card painel-card" aria-labelledby="painel-ebd">
            <div className="card-header">
              <h2 id="painel-ebd"><BookOpen size={17} aria-hidden="true" /> EBD · {formatarDiaCurto(ebd.data)}</h2>
              {podeGestao && <Link to="/ebd/relatorios" className="small">Relatório</Link>}
            </div>
            <div className="card-body">
              <div className="ebd-presenca">
                <span className="ebd-percentual num">{formatarPercentual(ebd.percentualPresenca)}</span>
                <span className="muted">de presença ({formatarNumero(ebd.presentes)} de {formatarNumero(ebd.matriculados)} matriculados)</span>
              </div>
              <Medidor valor={ebd.percentualPresenca} rotulo="Presença na EBD" />
              <dl className="mini-dados">
                <div><dt>Visitantes</dt><dd className="num">{formatarNumero(ebd.visitantes)}</dd></div>
                <div><dt>Oferta</dt><dd className="num">{formatarMoeda(ebd.oferta)}</dd></div>
              </dl>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

function Tile({ rotulo, valor, para }: { rotulo: string; valor: number; para?: string }) {
  const conteudo = <><span className="tile-valor num">{formatarNumero(valor)}</span><span className="tile-rotulo">{rotulo}</span></>;
  return para ? <Link to={para} className="tile card tile-link">{conteudo}</Link> : <div className="tile card">{conteudo}</div>;
}

function Pendencia({ valor, rotulo, dica, alerta }: { valor: number; rotulo: string; dica: string; alerta?: boolean }) {
  const ativo = valor > 0;
  return (
    <div className={`pendencia ${ativo ? (alerta ? 'alerta' : 'ativa') : ''}`}>
      <span className="pendencia-valor num">{valor}</span>
      <span>
        <span className="pendencia-rotulo">{rotulo}</span>
        {ativo && <span className="pendencia-dica">{dica}</span>}
      </span>
    </div>
  );
}

function Medidor({ valor, rotulo }: { valor: number; rotulo: string }) {
  const pct = Math.max(0, Math.min(100, valor));
  return (
    <div className="medidor" role="meter" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={rotulo}>
      <span style={{ width: `${pct}%` }} />
    </div>
  );
}

function BlocoFinanceiro({ f }: { f: FinanceiroPainel }) {
  const partes = [
    { chave: 'dizimos', rotulo: 'Dízimos', valor: f.dizimos, cor: 'var(--chart-1)' },
    { chave: 'ofertas', rotulo: 'Ofertas', valor: f.ofertas, cor: 'var(--chart-2)' },
    { chave: 'outros', rotulo: 'Outras entradas', valor: f.outros, cor: 'var(--chart-neutro)' },
  ];
  const total = partes.reduce((s, p) => s + p.valor, 0);
  const variacao = f.variacaoPercentual;
  const pctDizimistas = f.totalDizimistas > 0 ? (f.dizimistasQueContribuiram / f.totalDizimistas) * 100 : 0;

  return (
    <section className="card painel-card financeiro" aria-labelledby="painel-financeiro">
      <div className="card-header">
        <h2 id="painel-financeiro"><HandCoins size={17} aria-hidden="true" /> Financeiro do mês</h2>
        <Link to="/financeiro/resumo" className="small">Resumo</Link>
      </div>
      <div className="card-body stack">
        <div>
          <div className="fin-total num">{formatarMoeda(f.totalMes)}</div>
          <div className="fin-comparacao">
            {variacao != null && (
              <span className={variacao >= 0 ? 'text-success' : 'text-danger'}>
                {variacao >= 0 ? <ArrowUpRight size={15} aria-hidden="true" /> : <ArrowDownRight size={15} aria-hidden="true" />}
                {formatarPercentual(Math.abs(variacao), 1)} {variacao >= 0 ? 'acima' : 'abaixo'}
              </span>
            )}
            <span className="muted"> do mês anterior ({formatarMoeda(f.totalMesAnterior)})</span>
          </div>
        </div>

        {total > 0 && (
          <div className="barra-composicao" role="img" aria-label={partes.map(p => `${p.rotulo}: ${formatarMoeda(p.valor)}`).join('; ')}>
            {partes.filter(p => p.valor > 0).map(p => (
              <span key={p.chave} className="barra-segmento" style={{ flexGrow: p.valor, background: p.cor }}>
                <span className="barra-tooltip" role="tooltip">{p.rotulo}: {formatarMoeda(p.valor)} ({formatarPercentual((p.valor / total) * 100)})</span>
              </span>
            ))}
          </div>
        )}
        <ul className="legenda">
          {partes.map(p => (
            <li key={p.chave}>
              <span className="legenda-cor" style={{ background: p.cor }} aria-hidden="true" />
              <span className="legenda-rotulo">{p.rotulo}</span>
              <span className="legenda-valor num">{formatarMoeda(p.valor)}</span>
            </li>
          ))}
        </ul>

        <div className="fin-dizimistas">
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <span className="small"><strong className="num">{f.dizimistasQueContribuiram}</strong> de <span className="num">{f.totalDizimistas}</span> dizimistas entregaram neste mês</span>
            <Link to="/financeiro/dizimistas" className="small">Regularidade</Link>
          </div>
          <Medidor valor={pctDizimistas} rotulo="Dizimistas que entregaram no mês" />
        </div>
      </div>
    </section>
  );
}
