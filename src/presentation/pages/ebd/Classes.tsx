import { BookOpen, ClipboardCheck, Plus } from 'lucide-react';
import { useCallback, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../application/contexts/AuthContext';
import { useFetch } from '../../../application/hooks/useFetch';
import { useFiltrosUrl } from '../../../application/hooks/useFiltrosUrl';
import { useMinhasClasses } from '../../../application/hooks/useMinhasClasses';
import { ebdService } from '../../../infrastructure/api/ebdService';
import { descreverFaixa } from '../../../utils/ebd';
import { ajudaClasses } from '../../ajuda/ebd';
import { Badge } from '../../components/comum/Badge';
import { Botao } from '../../components/comum/Botao';
import { Esqueleto } from '../../components/comum/Carregando';
import { EmptyState } from '../../components/comum/EmptyState';
import { ErroCarregamento } from '../../components/comum/ErroCarregamento';
import { PageHeader } from '../../components/comum/PageHeader';
import { SeletorCongregacao } from '../../components/comum/SeletorCongregacao';
import { ClasseFormModal } from '../../components/ebd/ClasseFormModal';

export function Classes() {
  const { congregacaoFixa } = useAuth();
  const { gestao, podeChamada } = useMinhasClasses();
  const navigate = useNavigate();
  const { params, definir } = useFiltrosUrl();
  const congregacaoId = params.get('congregacaoId') ?? '';
  const incluirInativas = params.get('inativas') === '1';
  const [criando, setCriando] = useState(false);
  const carregar = useCallback(() => ebdService.classes({ congregacaoId: congregacaoId || undefined, incluirInativas }), [congregacaoId, incluirInativas]);
  const { data, erro, recarregar, carregando } = useFetch(carregar);
  const nova = gestao && <Botao icone={<Plus size={17} />} onClick={() => setCriando(true)}>Nova classe</Botao>;

  return (
    <div className="page">
      <PageHeader ajuda={ajudaClasses(gestao)} titulo="Classes da EBD" descricao="Turmas da Escola Bíblica, com professores, alunos e chamada." acoes={nova} />
      <div className="card">
        <div className="card-header">
          <label className="check small"><input type="checkbox" checked={incluirInativas} onChange={e => definir({ inativas: e.target.checked ? '1' : null })} /> Mostrar desativadas</label>
          {!congregacaoFixa && <div><SeletorCongregacao aria-label="Congregação" valor={congregacaoId} onChange={v => definir({ congregacaoId: v })} /></div>}
        </div>
        {erro ? <ErroCarregamento erro={erro} onTentar={recarregar} />
          : !data ? <Esqueleto linhas={5} />
          : data.length === 0 ? <EmptyState icone={BookOpen} titulo="Nenhuma classe encontrada" descricao={gestao ? 'Crie as classes por faixa etária, defina os professores e matricule os alunos.' : 'A secretaria cadastra as classes da Escola Bíblica.'} acao={nova} />
          : (
            <div className={`table-wrap ${carregando ? 'atualizando' : ''}`}>
              <table className="table tabela-cartoes">
                <thead><tr><th>Classe</th>{!congregacaoFixa && <th>Congregação</th>}<th>Professores</th><th>Local</th><th className="text-right">Alunos</th><th><span className="sr-only">Chamada</span></th></tr></thead>
                <tbody>
                  {data.map(c => (
                    <tr key={c.id}>
                      <td><Link to={`/ebd/classes/${c.id}`} className="cell-main">{c.nome}</Link> {!c.ativa && <Badge>Desativada</Badge>}<div className="cell-sub">{descreverFaixa(c.idadeMinima, c.idadeMaxima)}</div></td>
                      {!congregacaoFixa && <td data-rotulo="Congregação">{c.congregacao}</td>}
                      <td data-rotulo="Professores">{c.professores.length ? c.professores.join(', ') : <span className="muted">Sem professor</span>}</td>
                      <td data-rotulo="Local">{c.local ?? '—'}</td>
                      <td className="text-right num" data-rotulo="Alunos">{c.alunos}</td>
                      <td className="text-right">{c.ativa && podeChamada(c.id) && <Link to={`/ebd/classes/${c.id}/chamada`} className="btn btn-soft btn-sm" aria-label={`Fazer chamada de ${c.nome}`}><ClipboardCheck size={15} /> Chamada</Link>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
      </div>
      {criando && <ClasseFormModal onFechar={() => setCriando(false)} onSalvo={c => navigate(`/ebd/classes/${c.id}`)} />}
    </div>
  );
}
