import { HeartHandshake, Music, Plus } from 'lucide-react';
import { useCallback, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../application/contexts/AuthContext';
import { useFetch } from '../../../application/hooks/useFetch';
import { useFiltrosUrl } from '../../../application/hooks/useFiltrosUrl';
import { ministerioService } from '../../../infrastructure/api/ministerioService';
import { ajudaMinisterios } from '../../ajuda/ministerios';
import { Badge } from '../../components/comum/Badge';
import { Botao } from '../../components/comum/Botao';
import { Esqueleto } from '../../components/comum/Carregando';
import { EmptyState } from '../../components/comum/EmptyState';
import { ErroCarregamento } from '../../components/comum/ErroCarregamento';
import { PageHeader } from '../../components/comum/PageHeader';
import { SeletorCongregacao } from '../../components/comum/SeletorCongregacao';
import { MinisterioFormModal } from '../../components/ministerios/MinisterioFormModal';
import '../../components/ministerios/Ministerios.css';

export function Ministerios() {
  const { pode, congregacaoFixa } = useAuth();
  const navigate = useNavigate();
  const gestao = pode('Gestao');
  const { params, definir } = useFiltrosUrl();
  const congregacaoId = params.get('congregacaoId') ?? '';
  const incluirInativos = params.get('inativos') === '1';
  const [criando, setCriando] = useState(false);

  const carregar = useCallback(() => ministerioService.listar({ congregacaoId: congregacaoId || undefined, incluirInativos }), [congregacaoId, incluirInativos]);
  const { data, erro, recarregar, carregando } = useFetch(carregar);
  const novo = gestao && <Botao icone={<Plus size={17} />} onClick={() => setCriando(true)}>Novo ministério</Botao>;

  return (
    <div className="page">
      <PageHeader ajuda={ajudaMinisterios(gestao)} titulo="Ministérios" descricao="Equipes da igreja, as funções de cada uma e quem participa." acoes={novo} />
      <div className="card">
        <div className="card-header">
          <label className="check small"><input type="checkbox" checked={incluirInativos} onChange={e => definir({ inativos: e.target.checked ? '1' : null })} /> Mostrar desativados</label>
          {!congregacaoFixa && (
            <div><SeletorCongregacao aria-label="Congregação" valor={congregacaoId} onChange={v => definir({ congregacaoId: v })} /></div>
          )}
        </div>
        {erro ? <ErroCarregamento erro={erro} onTentar={recarregar} />
          : !data ? <Esqueleto linhas={5} />
          : data.length === 0 ? (
            <EmptyState icone={HeartHandshake} titulo="Nenhum ministério encontrado"
              descricao={gestao ? 'Crie um ministério (Louvor, Recepção, Mídia), cadastre as funções e inclua os integrantes para montar as escalas.' : 'A secretaria cadastra os ministérios da igreja.'}
              acao={novo} />
          ) : (
            <div className={`table-wrap ${carregando ? 'atualizando' : ''}`}>
              <table className="table tabela-cartoes">
                <thead><tr><th>Ministério</th>{!congregacaoFixa && <th>Atende</th>}<th>Liderança</th><th className="text-right">Integrantes</th><th>Situação</th></tr></thead>
                <tbody>
                  {data.map(m => (
                    <tr key={m.id}>
                      <td>
                        <span className="ministerio-titulo">
                          <Link to={`/ministerios/${m.id}`} className="cell-main">{m.nome}</Link>
                          {m.ehLouvor && <Badge tom="brand"><Music size={12} aria-hidden="true" /> Louvor</Badge>}
                        </span>
                      </td>
                      {!congregacaoFixa && <td data-rotulo="Atende">{m.congregacaoNome ?? 'A igreja toda'}</td>}
                      <td data-rotulo="Liderança">{m.lideres.length ? m.lideres.join(', ') : <span className="muted">Sem líder</span>}</td>
                      <td className="text-right num" data-rotulo="Integrantes">{m.integrantes}</td>
                      <td data-rotulo="Situação">{m.ativo ? <Badge tom="success" ponto>Ativo</Badge> : <Badge ponto>Desativado</Badge>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
      </div>
      {criando && <MinisterioFormModal onFechar={() => setCriando(false)} onSalvo={m => navigate(`/ministerios/${m.id}`)} />}
    </div>
  );
}
