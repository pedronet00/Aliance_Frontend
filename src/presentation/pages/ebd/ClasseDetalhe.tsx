import { ClipboardCheck, GraduationCap, Pencil, Power, Trash2, UserPlus, Users } from 'lucide-react';
import { useCallback, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../../../application/contexts/AuthContext';
import { useFetch } from '../../../application/hooks/useFetch';
import type { AlunoResponse, ClasseResponse } from '../../../domain/models/ebd';
import { ebdService } from '../../../infrastructure/api/ebdService';
import { confirmAction } from '../../../utils/alerts';
import { tratarErro } from '../../../utils/apiErrors';
import { descreverFaixa } from '../../../utils/ebd';
import { formatarData, formatarDiaCurto, formatarMoeda, formatarTelefone } from '../../../utils/formatters';
import { ajudaClasse } from '../../ajuda/ebd';
import { Badge } from '../../components/comum/Badge';
import { Botao } from '../../components/comum/Botao';
import { Esqueleto } from '../../components/comum/Carregando';
import { EmptyState } from '../../components/comum/EmptyState';
import { ErroCarregamento } from '../../components/comum/ErroCarregamento';
import { PageHeader } from '../../components/comum/PageHeader';
import { ClasseFormModal } from '../../components/ebd/ClasseFormModal';
import { MatricularModal } from '../../components/ebd/MatricularModal';
import { ProfessoresModal } from '../../components/ebd/ProfessoresModal';
import '../../components/ebd/Ebd.css';

export function ClasseDetalhe() {
  const { id } = useParams();
  const carregar = useCallback(() => ebdService.classe(id!), [id]);
  const { data, erro, recarregar, definirData } = useFetch(carregar);
  if (erro) return <div className="page"><div className="card"><ErroCarregamento erro={erro} onTentar={recarregar} /></div></div>;
  if (!data || data.id !== id) return <div className="page"><div className="card"><Esqueleto linhas={8} /></div></div>;
  return <Detalhe key={data.id} classe={data} onAtualizada={definirData} />;
}

function Detalhe({ classe: c, onAtualizada }: { classe: ClasseResponse; onAtualizada: (c: ClasseResponse) => void }) {
  const { pode, usuario } = useAuth();
  const gestao = pode('Gestao');
  const [modal, setModal] = useState<'editar' | 'professores' | 'matricular' | null>(null);
  const fazChamada = c.ativa && (gestao || c.professores.some(p => p.id === usuario?.membroId));
  const salva = (nova: ClasseResponse) => { onAtualizada(nova); setModal(null); };

  const alternar = async () => {
    if (c.ativa && !await confirmAction({ title: `Desativar a classe ${c.nome}?`, text: 'Ela sai das listas e não recebe novas chamadas. O histórico é mantido.', confirmText: 'Desativar', danger: true })) return;
    try {
      await ebdService.alterarStatusClasse(c.id, !c.ativa);
      onAtualizada({ ...c, ativa: !c.ativa });
      toast.success(c.ativa ? 'Classe desativada.' : 'Classe reativada.');
    } catch (err) { tratarErro(err, 'Não foi possível alterar.'); }
  };
  const tirar = async (a: AlunoResponse) => {
    if (!await confirmAction({ title: `Tirar ${a.nome} da classe?`, text: 'As presenças já registradas são mantidas.', confirmText: 'Tirar', danger: true })) return;
    try {
      onAtualizada(await ebdService.desmatricular(c.id, a.membroId));
      toast.success(`${a.nome} saiu da classe.`);
    } catch (err) { tratarErro(err, 'Não foi possível tirar o aluno.'); }
  };
  const matricular = <Botao variante="soft" tamanho="sm" icone={<UserPlus size={15} />} onClick={() => setModal('matricular')}>Matricular</Botao>;

  return (
    <div className="page">
      <PageHeader ajuda={ajudaClasse(gestao)} voltar={{ para: '/ebd/classes', rotulo: 'Classes' }} titulo={<>{c.nome} {!c.ativa && <Badge>Desativada</Badge>}</>}
        descricao={[c.congregacao, descreverFaixa(c.idadeMinima, c.idadeMaxima), c.local].filter(Boolean).join(' · ')}
        acoes={<>
          {gestao && <Botao variante={c.ativa ? 'danger-ghost' : 'secondary'} icone={<Power size={16} />} onClick={alternar}>{c.ativa ? 'Desativar' : 'Reativar'}</Botao>}
          {gestao && <Botao variante="secondary" icone={<Pencil size={16} />} onClick={() => setModal('editar')}>Editar</Botao>}
          {fazChamada && <Link to={`/ebd/classes/${c.id}/chamada`} className="btn btn-primary"><ClipboardCheck size={17} /> Fazer chamada</Link>}
        </>} />
      <div className="ebd-grade">
        <section className="card">
          <div className="card-header"><h2>Alunos{c.alunos.length ? ` (${c.alunos.length})` : ''}</h2>{gestao && matricular}</div>
          {c.alunos.length === 0 ? <EmptyState compacto icone={Users} titulo="Nenhum aluno matriculado" acao={gestao && matricular} /> : (
            <ul className="lista-simples">
              {c.alunos.map(a => (
                <li key={a.membroId}>
                  <div className="lista-simples-principal">
                    <Link to={`/membros/${a.membroId}`} className="cell-main">{a.nome}</Link>
                    <span className="cell-sub">{[a.idade != null && `${a.idade} anos`, a.telefone && formatarTelefone(a.telefone), `desde ${formatarData(a.dataMatricula)}`].filter(Boolean).join(' · ')}</span>
                  </div>
                  {gestao && <Botao variante="danger-ghost" tamanho="sm" className="btn-icon" icone={<Trash2 size={15} />} aria-label={`Tirar ${a.nome} da classe`} onClick={() => tirar(a)} />}
                </li>
              ))}
            </ul>
          )}
        </section>
        <div className="stack">
          <section className="card">
            <div className="card-header"><h2>Professores</h2>{gestao && <Botao variante="soft" tamanho="sm" icone={<Pencil size={14} />} onClick={() => setModal('professores')}>Definir</Botao>}</div>
            {c.professores.length === 0 ? <EmptyState compacto icone={GraduationCap} titulo="Nenhum professor definido" /> : (
              <ul className="lista-simples">{c.professores.map(p => <li key={p.id}><Link to={`/membros/${p.id}`} className="cell-main">{p.nome}</Link></li>)}</ul>
            )}
          </section>
          <AulasRecentes classeId={c.id} />
        </div>
      </div>
      {modal === 'editar' && <ClasseFormModal classe={c} onFechar={() => setModal(null)} onSalvo={salva} />}
      {modal === 'professores' && <ProfessoresModal classe={c} onFechar={() => setModal(null)} onSalvo={salva} />}
      {modal === 'matricular' && <MatricularModal classe={c} onFechar={() => setModal(null)} onSalvo={salva} />}
    </div>
  );
}

function AulasRecentes({ classeId }: { classeId: string }) {
  const { pode } = useAuth();
  const carregar = useCallback(() => ebdService.aulas({ classeId }), [classeId]);
  const { data, erro, recarregar } = useFetch(carregar);
  return (
    <section className="card">
      <div className="card-header"><h2>Chamadas dos últimos 3 meses</h2>{pode('Gestao') && <Link to={`/ebd/relatorios?aba=frequencia&classeId=${classeId}`} className="small nowrap">Frequência</Link>}</div>
      {erro ? <ErroCarregamento erro={erro} onTentar={recarregar} compacto />
        : !data ? <Esqueleto linhas={3} />
        : data.length === 0 ? <EmptyState compacto icone={ClipboardCheck} titulo="Nenhuma chamada registrada" />
        : (
          <ul className="lista-simples">
            {data.map(a => (
              <li key={a.id}>
                <div className="lista-simples-principal">
                  <Link to={`/ebd/classes/${classeId}/chamada?data=${a.data}`} className="cell-main">{formatarDiaCurto(a.data)}</Link>
                  <span className="cell-sub">{a.licao ? `Lição ${a.licao}` : 'Sem lição informada'}</span>
                </div>
                <div className="text-right small">{a.presentes} {a.presentes === 1 ? 'presente' : 'presentes'}{a.visitantes > 0 && ` + ${a.visitantes} vis.`}<div className="cell-sub">{formatarMoeda(a.oferta)}</div></div>
              </li>
            ))}
          </ul>
        )}
    </section>
  );
}
