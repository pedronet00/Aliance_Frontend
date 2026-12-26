import { Cake, ChevronLeft, ChevronRight, Mail, Phone } from 'lucide-react';
import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../application/contexts/AuthContext';
import { useFetch } from '../../../application/hooks/useFetch';
import type { Id } from '../../../domain/models/common';
import type { AniversarianteResponse } from '../../../domain/models/membro';
import { membroService } from '../../../infrastructure/api/membroService';
import { formatarTelefone, nomeDoMes } from '../../../utils/formatters';
import { ajudaAniversariantes } from '../../ajuda/membros';
import { Avatar } from '../../components/comum/Avatar';
import { Badge } from '../../components/comum/Badge';
import { Esqueleto } from '../../components/comum/Carregando';
import { EmptyState } from '../../components/comum/EmptyState';
import { ErroCarregamento } from '../../components/comum/ErroCarregamento';
import { PageHeader } from '../../components/comum/PageHeader';
import { SeletorCongregacao } from '../../components/comum/SeletorCongregacao';
import './Aniversariantes.css';

const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

export function Aniversariantes() {
  const { congregacaoFixa } = useAuth();
  const hoje = new Date();
  const [mes, setMes] = useState(hoje.getMonth() + 1);
  const [congregacaoId, setCongregacaoId] = useState<Id | ''>('');
  const carregar = useCallback(() => membroService.aniversariantes({ mes, congregacaoId: congregacaoId || undefined }), [mes, congregacaoId]);
  const { data, erro, recarregar, carregando } = useFetch(carregar);

  const porDia = new Map<number, AniversarianteResponse[]>();
  for (const a of [...(data ?? [])].sort((x, y) => x.dia - y.dia || x.nome.localeCompare(y.nome))) {
    porDia.set(a.dia, [...(porDia.get(a.dia) ?? []), a]);
  }
  const ehMesAtual = mes === hoje.getMonth() + 1;
  const anoExibido = hoje.getFullYear();

  return (
    <div className="page page-narrow">
      <PageHeader ajuda={ajudaAniversariantes()} titulo="Aniversariantes" descricao="Quem faz aniversário no mês, para lembrar e celebrar." voltar={{ para: '/membros', rotulo: 'Membros' }} />

      <div className="card card-body row" style={{ justifyContent: 'space-between' }}>
        <div className="seletor-mes" role="group" aria-label="Mês">
          <button type="button" className="btn btn-secondary btn-icon btn-sm" onClick={() => setMes(m => (m === 1 ? 12 : m - 1))} aria-label="Mês anterior"><ChevronLeft size={16} /></button>
          <span className="seletor-mes-nome" aria-live="polite">{nomeDoMes(mes)}</span>
          <button type="button" className="btn btn-secondary btn-icon btn-sm" onClick={() => setMes(m => (m === 12 ? 1 : m + 1))} aria-label="Próximo mês"><ChevronRight size={16} /></button>
          {!ehMesAtual && <button type="button" className="btn btn-ghost btn-sm" onClick={() => setMes(hoje.getMonth() + 1)}>Mês atual</button>}
        </div>
        {!congregacaoFixa && (
          <div style={{ minWidth: 220 }}>
            <label className="sr-only" htmlFor="aniv-congregacao">Congregação</label>
            <SeletorCongregacao id="aniv-congregacao" valor={congregacaoId} onChange={setCongregacaoId} />
          </div>
        )}
      </div>

      <div className={`card ${carregando ? 'atualizando' : ''}`}>
        {erro ? <ErroCarregamento erro={erro} onTentar={recarregar} />
          : !data ? <Esqueleto linhas={6} />
          : data.length === 0 ? <EmptyState icone={Cake} titulo={`Nenhum aniversariante em ${nomeDoMes(mes).toLowerCase()}`} descricao="Só aparece quem tem data de nascimento no cadastro." />
          : (
            <ol className="aniv-dias">
              {[...porDia.entries()].map(([dia, pessoas]) => {
                const data_ = new Date(anoExibido, mes - 1, dia);
                const ehHoje = ehMesAtual && dia === hoje.getDate();
                return (
                  <li key={dia} className={`aniv-dia ${ehHoje ? 'hoje' : ''}`}>
                    <div className="aniv-data">
                      <span className="aniv-numero num">{String(dia).padStart(2, '0')}</span>
                      <span className="aniv-semana">{DIAS[data_.getDay()]}</span>
                    </div>
                    <ul className="aniv-pessoas">
                      {pessoas.map(a => (
                        <li key={a.id}>
                          <Avatar nome={a.nome} tamanho={36} />
                          <div className="lista-simples-principal">
                            <Link to={`/membros/${a.id}`} className="cell-main">{a.nome}</Link>
                            <span className="cell-sub">Completa {a.idadeQueCompleta} {a.idadeQueCompleta === 1 ? 'ano' : 'anos'} · {a.congregacaoNome}</span>
                          </div>
                          {ehHoje && <Badge tom="gold">Hoje</Badge>}
                          <div className="aniv-contatos">
                            {a.telefone && <a className="btn btn-ghost btn-icon btn-sm" href={`tel:${a.telefone.replace(/\D/g, '')}`} aria-label={`Ligar para ${a.nome}: ${formatarTelefone(a.telefone)}`} title={formatarTelefone(a.telefone)}><Phone size={16} /></a>}
                            {a.email && <a className="btn btn-ghost btn-icon btn-sm" href={`mailto:${a.email}`} aria-label={`Escrever para ${a.nome}`} title={a.email}><Mail size={16} /></a>}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </li>
                );
              })}
            </ol>
          )}
      </div>
    </div>
  );
}
