import { Pencil, Power, Search, Send, UserPlus, Users } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../application/contexts/AuthContext';
import { useDebounce } from '../../../application/hooks/useDebounce';
import { useFetch } from '../../../application/hooks/useFetch';
import { useFiltrosUrl } from '../../../application/hooks/useFiltrosUrl';
import { ROTULO_PERFIL } from '../../../domain/models/rotulos';
import type { UsuarioResponse } from '../../../domain/models/usuario';
import { usuarioService } from '../../../infrastructure/api/usuarioService';
import { confirmAction } from '../../../utils/alerts';
import { tratarErro } from '../../../utils/apiErrors';
import { formatarDataHoraUtc } from '../../../utils/formatters';
import { ajudaUsuarios } from '../../ajuda/administracao';
import { UsuarioFormModal } from '../../components/admin/UsuarioFormModal';
import { Badge } from '../../components/comum/Badge';
import { Botao } from '../../components/comum/Botao';
import { Esqueleto } from '../../components/comum/Carregando';
import { EmptyState } from '../../components/comum/EmptyState';
import { ErroCarregamento } from '../../components/comum/ErroCarregamento';
import { MenuAcoes } from '../../components/comum/MenuAcoes';
import { PageHeader } from '../../components/comum/PageHeader';
import '../../components/admin/Admin.css';

export function Usuarios() {
  const { usuario: logado, congregacaoFixa, recarregarUsuario } = useAuth();
  const { params, definir } = useFiltrosUrl();
  const [texto, setTexto] = useState(params.get('busca') ?? '');
  const busca = useDebounce(texto.trim());
  useEffect(() => { if ((params.get('busca') ?? '') !== busca) definir({ busca }); }, [busca, params, definir]);
  const buscaUrl = params.get('busca') ?? '';
  const situacao = params.get('situacao') ?? 'ativos';
  const [modal, setModal] = useState<{ usuario?: UsuarioResponse } | null>(null);
  const carregar = useCallback(() => usuarioService.listar(buscaUrl || undefined), [buscaUrl]);
  const { data, erro, recarregar, carregando } = useFetch(carregar);
  const lista = (data ?? []).filter(u => situacao === 'todos' || (situacao === 'pendentes' ? u.ativo && !u.senhaDefinida : u.ativo));

  const alternar = async (u: UsuarioResponse) => {
    if (u.ativo && !await confirmAction({ title: `Desativar o acesso de ${u.nome}?`, text: 'A pessoa deixa de conseguir entrar. O cadastro de membro não muda, e dá para reativar depois.', confirmText: 'Desativar', danger: true })) return;
    try {
      await usuarioService.alterarStatus(u.id, !u.ativo);
      toast.success(u.ativo ? 'Acesso desativado.' : 'Acesso reativado.');
      recarregar();
    } catch (err) { tratarErro(err, 'Não foi possível alterar.'); }
  };
  const reenviar = async (u: UsuarioResponse) => {
    try {
      await usuarioService.reenviarConvite(u.id);
      toast.success(`Convite reenviado para ${u.email}. Vale por 72 horas.`);
    } catch (err) { tratarErro(err, 'Não foi possível reenviar o convite.'); }
  };
  const convidar = <Botao icone={<UserPlus size={17} />} onClick={() => setModal({})}>Convidar usuário</Botao>;

  return (
    <div className="page">
      <PageHeader ajuda={ajudaUsuarios()} titulo="Usuários" descricao="Quem entra no sistema e o que cada pessoa pode fazer." acoes={convidar} />
      <div className="card">
        <div className="card-header usuarios-filtros">
          <div className="input-group" style={{ maxWidth: 360, flex: '1 1 220px' }}><Search size={16} aria-hidden="true" /><input type="search" className="input" aria-label="Buscar usuário" placeholder="Nome ou e-mail" value={texto} onChange={e => setTexto(e.target.value)} /></div>
          <select className="select" style={{ width: 'auto' }} aria-label="Situação" value={situacao} onChange={e => definir({ situacao: e.target.value === 'ativos' ? null : e.target.value })}>
            <option value="ativos">Ativos</option><option value="pendentes">Convite pendente</option><option value="todos">Todos, com desativados</option>
          </select>
        </div>
        {erro ? <ErroCarregamento erro={erro} onTentar={recarregar} />
          : !data ? <Esqueleto linhas={5} />
          : lista.length === 0 ? <EmptyState icone={Users} titulo="Nenhum usuário encontrado" descricao={buscaUrl || situacao !== 'ativos' ? 'Ajuste a busca ou a situação.' : 'Convide a secretaria, a tesouraria e os líderes.'} acao={!buscaUrl && convidar} />
          : (
            <div className={carregando ? 'atualizando' : ''}>
              <table className="table tabela-cartoes">
                <thead><tr><th>Usuário</th><th>Perfis</th><th>Acesso a</th><th>Membro</th><th>Último acesso</th><th>Situação</th><th><span className="sr-only">Ações</span></th></tr></thead>
                <tbody>
                  {lista.map(u => {
                    const eu = u.id === logado?.id;
                    // Quem é restrito a uma congregação não edita usuário de fora dela: salvar o moveria para a sua.
                    const edita = !congregacaoFixa || u.congregacaoId === congregacaoFixa.id;
                    return (
                      <tr key={u.id}>
                        <td><div><span className="cell-main">{u.nome}</span>{eu && <span className="muted"> (você)</span>}<div className="cell-sub" style={{ overflowWrap: 'anywhere' }}>{u.email}</div></div></td>
                        <td data-rotulo="Perfis"><div className="usuario-perfis">{u.perfis.map(p => <Badge key={p} tom={p === 'Administrador' ? 'brand' : 'neutro'}>{ROTULO_PERFIL[p]}</Badge>)}</div></td>
                        <td data-rotulo="Acesso a">{u.congregacaoNome ?? 'Toda a igreja'}</td>
                        <td data-rotulo="Membro">{u.membroId ? <Link to={`/membros/${u.membroId}`}>{u.membroNome}</Link> : u.perfis.includes('Lider') ? <span className="text-gold">Falta vincular</span> : '—'}</td>
                        <td className="nowrap" data-rotulo="Último acesso">{u.ultimoAcesso ? formatarDataHoraUtc(u.ultimoAcesso) : <span className="muted">Nunca entrou</span>}</td>
                        <td data-rotulo="Situação">{!u.ativo ? <Badge ponto>Desativado</Badge> : u.senhaDefinida ? <Badge tom="success" ponto>Ativo</Badge> : <Badge tom="gold" ponto>Convite pendente</Badge>}</td>
                        <td className="text-right usuario-acoes">{edita && <MenuAcoes compacto rotulo={`Ações de ${u.nome}`} itens={[
                          { rotulo: 'Editar', icone: <Pencil size={16} />, onClick: () => setModal({ usuario: u }) },
                          { rotulo: 'Reenviar convite', icone: <Send size={16} />, onClick: () => void reenviar(u), oculto: u.senhaDefinida || !u.ativo },
                          { rotulo: u.ativo ? 'Desativar' : 'Reativar', icone: <Power size={16} />, onClick: () => void alternar(u), perigo: u.ativo, oculto: eu },
                        ]} />}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
      </div>
      {modal && <UsuarioFormModal usuario={modal.usuario} onFechar={() => setModal(null)} onSalvo={u => { setModal(null); recarregar(); if (u.id === logado?.id) void recarregarUsuario().catch(() => undefined); }} />}
    </div>
  );
}
