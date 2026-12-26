import { Building, Pencil, Plus, Power } from 'lucide-react';
import { useCallback, useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../application/contexts/AuthContext';
import { useFetch } from '../../../application/hooks/useFetch';
import { useFiltrosUrl } from '../../../application/hooks/useFiltrosUrl';
import type { CongregacaoResponse } from '../../../domain/models/igreja';
import { congregacaoService } from '../../../infrastructure/api/igrejaService';
import { confirmAction } from '../../../utils/alerts';
import { tratarErro } from '../../../utils/apiErrors';
import { formatarNumero, formatarTelefone } from '../../../utils/formatters';
import { ajudaCongregacoes } from '../../ajuda/administracao';
import { CongregacaoFormModal } from '../../components/admin/CongregacaoFormModal';
import { Badge } from '../../components/comum/Badge';
import { Botao } from '../../components/comum/Botao';
import { Esqueleto } from '../../components/comum/Carregando';
import { EmptyState } from '../../components/comum/EmptyState';
import { ErroCarregamento } from '../../components/comum/ErroCarregamento';
import { PageHeader } from '../../components/comum/PageHeader';

export function Congregacoes() {
  const { congregacaoFixa } = useAuth();
  const { params, definir } = useFiltrosUrl();
  const incluirInativas = params.get('inativas') === '1';
  const [modal, setModal] = useState<{ congregacao?: CongregacaoResponse } | null>(null);
  const carregar = useCallback(() => congregacaoService.listar(incluirInativas), [incluirInativas]);
  const { data, erro, recarregar, carregando } = useFetch(carregar);

  const alternar = async (c: CongregacaoResponse) => {
    if (c.ativa && c.membrosAtivos > 0) {
      toast.error(`${c.nome} tem ${formatarNumero(c.membrosAtivos)} ${c.membrosAtivos === 1 ? 'cadastro ativo' : 'cadastros ativos'}. Transfira para outra congregação antes de desativar.`, { duration: 7000 });
      return;
    }
    if (c.ativa && !await confirmAction({ title: `Desativar ${c.nome}?`, text: 'Ela sai das listas e dos filtros. O histórico é mantido e dá para reativar depois.', confirmText: 'Desativar', danger: true })) return;
    try {
      await congregacaoService.alterarStatus(c.id, !c.ativa);
      toast.success(c.ativa ? 'Congregação desativada.' : 'Congregação reativada.');
      recarregar();
    } catch (err) { tratarErro(err, 'Não foi possível alterar.'); }
  };

  return (
    <div className="page">
      <PageHeader ajuda={ajudaCongregacoes()} titulo="Congregações" descricao="A sede e as congregações da igreja, com o dirigente de cada uma."
        acoes={!congregacaoFixa && <Botao icone={<Plus size={17} />} onClick={() => setModal({})}>Nova congregação</Botao>} />
      <div className="card">
        <div className="card-header"><label className="check small"><input type="checkbox" checked={incluirInativas} onChange={e => definir({ inativas: e.target.checked ? '1' : null })} /> Mostrar desativadas</label></div>
        {erro ? <ErroCarregamento erro={erro} onTentar={recarregar} />
          : !data ? <Esqueleto linhas={4} />
          : data.length === 0 ? <EmptyState icone={Building} titulo="Nenhuma congregação encontrada" />
          : (
            <div className={`table-wrap ${carregando ? 'atualizando' : ''}`}>
              <table className="table tabela-cartoes">
                <thead><tr><th>Congregação</th><th>Dirigente</th><th>Contato</th><th className="text-right">Cadastros ativos</th><th><span className="sr-only">Ações</span></th></tr></thead>
                <tbody>
                  {data.map(c => (
                    <tr key={c.id}>
                      <td><div><span className="cell-main">{c.nome}</span> {c.ehSede && <Badge tom="brand">Sede</Badge>} {!c.ativa && <Badge>Desativada</Badge>}<div className="cell-sub">{c.endereco ? `${c.endereco.logradouro}${c.endereco.numero ? `, ${c.endereco.numero}` : ''} · ${c.endereco.cidade}/${c.endereco.estado}` : 'Sem endereço'}</div></div></td>
                      <td data-rotulo="Dirigente">{c.dirigenteId ? <Link to={`/membros/${c.dirigenteId}`}>{c.dirigenteNome}</Link> : <span className="muted">Não definido</span>}</td>
                      <td data-rotulo="Contato"><div>{c.telefone ? formatarTelefone(c.telefone) : '—'}{c.email && <div className="cell-sub">{c.email}</div>}</div></td>
                      <td className="text-right num" data-rotulo="Cadastros ativos"><Link to={`/membros?congregacaoId=${c.id}`}>{formatarNumero(c.membrosAtivos)}</Link></td>
                      <td className="text-right"><div className="row" style={{ justifyContent: 'flex-end', flexWrap: 'nowrap', gap: 4 }}>
                        <Botao variante="ghost" tamanho="sm" icone={<Pencil size={15} />} onClick={() => setModal({ congregacao: c })} aria-label={`Editar ${c.nome}`}>Editar</Botao>
                        {!c.ehSede && !congregacaoFixa && <Botao variante={c.ativa ? 'danger-ghost' : 'ghost'} tamanho="sm" icone={<Power size={15} />} onClick={() => alternar(c)} aria-label={`${c.ativa ? 'Desativar' : 'Reativar'} ${c.nome}`}>{c.ativa ? 'Desativar' : 'Reativar'}</Botao>}
                      </div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
      </div>
      {modal && <CongregacaoFormModal congregacao={modal.congregacao} onFechar={() => setModal(null)} onSalva={() => { setModal(null); recarregar(); }} />}
    </div>
  );
}
