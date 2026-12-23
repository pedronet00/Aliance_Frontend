import { BookOpen, CalendarCheck, Crown, HandHelping } from 'lucide-react';
import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useFetch } from '../../../application/hooks/useFetch';
import type { Id } from '../../../domain/models/common';
import type { MembroResponse } from '../../../domain/models/membro';
import type { EscalaDoMembroResponse } from '../../../domain/models/ministerio';
import { escalaService } from '../../../infrastructure/api/ministerioService';
import { formatarData, formatarDiaCurto, formatarHora } from '../../../utils/formatters';
import { Badge } from '../comum/Badge';
import { Esqueleto } from '../comum/Carregando';
import { EmptyState } from '../comum/EmptyState';
import { ErroCarregamento } from '../comum/ErroCarregamento';
import { BadgeConfirmacao, BadgeStatusEscala } from '../escalas/BadgesEscala';

export function AbaMinisterios({ membro }: { membro: MembroResponse }) {
  return (
    <div className="stack">
      <section className="card">
        <div className="card-header"><h3>Ministérios</h3></div>
        {membro.ministerios.length === 0 ? (
          <EmptyState compacto icone={HandHelping} titulo="Não participa de nenhum ministério" descricao="A pessoa é incluída pela tela do ministério, em Ministérios." />
        ) : (
          <ul className="lista-simples">
            {membro.ministerios.map(m => (
              <li key={m.ministerioId}>
                <div className="lista-simples-principal">
                  <Link to={`/ministerios/${m.ministerioId}`} className="cell-main">{m.ministerio}</Link>
                  <span className="cell-sub">{m.funcoes.length ? m.funcoes.join(', ') : 'Sem função definida'} · desde {formatarData(m.dataEntrada)}</span>
                </div>
                {m.ehLider && <Badge tom="gold"><Crown size={12} aria-hidden="true" /> Líder</Badge>}
              </li>
            ))}
          </ul>
        )}
      </section>
      <ProximasEscalas membroId={membro.id} />
      <section className="card">
        <div className="card-header"><h3>Escola Bíblica (EBD)</h3></div>
        {membro.classesEbd.length === 0 ? (
          <EmptyState compacto icone={BookOpen} titulo="Não está em nenhuma classe da EBD" />
        ) : (
          <ul className="lista-simples">
            {membro.classesEbd.map(c => (
              <li key={c.classeId}>
                <div className="lista-simples-principal">
                  <Link to={`/ebd/classes/${c.classeId}`} className="cell-main">{c.classe}</Link>
                </div>
                <Badge tom={c.professor ? 'brand' : 'neutro'}>{c.professor ? 'Professor(a)' : 'Aluno(a)'}</Badge>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function ProximasEscalas({ membroId }: { membroId: Id }) {
  const carregar = useCallback(() => escalaService.doMembro(membroId), [membroId]);
  const { data, erro, recarregar } = useFetch(carregar);
  // A API devolve uma linha por função: junta as da mesma escala.
  const grupos = new Map<Id, EscalaDoMembroResponse[]>();
  for (const i of data ?? []) grupos.set(i.escalaId, [...(grupos.get(i.escalaId) ?? []), i]);
  return (
    <section className="card">
      <div className="card-header"><h3>Próximas escalas</h3><span className="cell-sub">60 dias</span></div>
      {erro ? <ErroCarregamento erro={erro} onTentar={recarregar} compacto />
        : !data ? <Esqueleto linhas={2} />
        : grupos.size === 0 ? <EmptyState compacto icone={CalendarCheck} titulo="Nenhuma escala nos próximos 60 dias" />
        : (
          <ul className="lista-simples">
            {[...grupos.values()].map(itens => {
              const e = itens[0];
              return (
                <li key={e.escalaId}>
                  <div className="lista-simples-principal">
                    <Link to={`/escalas/${e.escalaId}`} className="cell-main">{e.evento}</Link>
                    <span className="cell-sub">{formatarDiaCurto(e.inicio)}, {formatarHora(e.inicio)} · {e.ministerio}: {itens.map(i => i.funcao).join(', ')}</span>
                    {e.motivoRecusa && <span className="cell-sub">“{e.motivoRecusa}”</span>}
                  </div>
                  {e.status === 'Rascunho' || e.cultoStatus === 'Cancelado' ? <BadgeStatusEscala status={e.status} cultoStatus={e.cultoStatus} /> : <BadgeConfirmacao confirmacao={e.confirmacao} />}
                </li>
              );
            })}
          </ul>
        )}
    </section>
  );
}
