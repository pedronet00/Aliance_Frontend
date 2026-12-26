import { Building2, LogIn, Plus, Power, Search } from 'lucide-react';
import { useCallback, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../application/contexts/AuthContext';
import { useDebounce } from '../../../application/hooks/useDebounce';
import { useFetch } from '../../../application/hooks/useFetch';
import type { IgrejaResponse } from '../../../domain/models/igreja';
import { igrejaService } from '../../../infrastructure/api/igrejaService';
import { confirmAction } from '../../../utils/alerts';
import { errorMessage } from '../../../utils/apiErrors';
import { formatarDataUtc } from '../../../utils/formatters';
import { ajudaIgrejas } from '../../ajuda/geral';
import { Badge } from '../../components/comum/Badge';
import { Botao } from '../../components/comum/Botao';
import { Esqueleto } from '../../components/comum/Carregando';
import { EmptyState } from '../../components/comum/EmptyState';
import { ErroCarregamento } from '../../components/comum/ErroCarregamento';
import { PageHeader } from '../../components/comum/PageHeader';
import { NovaIgrejaModal } from './NovaIgrejaModal';
import type { CriarIgrejaResponse } from '../../../domain/models/igreja';

export function Igrejas() {
  const { selecionarIgreja, igrejaId } = useAuth();
  const navigate = useNavigate();
  const [busca, setBusca] = useState('');
  const buscaDebounced = useDebounce(busca.trim());
  const [novaAberta, setNovaAberta] = useState(false);
  const [acao, setAcao] = useState<string | null>(null);

  const carregar = useCallback(() => igrejaService.listar(buscaDebounced || undefined), [buscaDebounced]);
  const { data: igrejas, carregando, erro, recarregar, definirData } = useFetch(carregar);

  const entrar = async (igreja: IgrejaResponse) => {
    setAcao(igreja.id);
    try {
      await selecionarIgreja(igreja.id);
      toast.success(`Você entrou em ${igreja.nomeCurto ?? igreja.nome}.`);
      navigate('/dashboard');
    } catch (err) {
      toast.error(errorMessage(err, 'Não foi possível entrar na igreja.'));
      setAcao(null);
    }
  };

  const alternarStatus = async (igreja: IgrejaResponse) => {
    const desativar = igreja.ativa;
    const ok = await confirmAction({
      title: desativar ? `Desativar ${igreja.nome}?` : `Reativar ${igreja.nome}?`,
      text: desativar
        ? 'Os usuários desta igreja deixam de conseguir entrar até ela ser reativada. Nenhum dado é apagado.'
        : 'Os usuários desta igreja voltam a conseguir entrar.',
      confirmText: desativar ? 'Desativar' : 'Reativar',
      danger: desativar,
    });
    if (!ok) return;
    setAcao(igreja.id);
    try {
      await igrejaService.alterarStatus(igreja.id, !desativar);
      definirData(lista => (lista ?? []).map(i => (i.id === igreja.id ? { ...i, ativa: !desativar } : i)));
      toast.success(desativar ? 'Igreja desativada.' : 'Igreja reativada.');
    } catch (err) {
      toast.error(errorMessage(err, 'Não foi possível alterar o status.'));
    } finally {
      setAcao(null);
    }
  };

  return (
    <div className="page">
      <PageHeader
        ajuda={ajudaIgrejas()}
        titulo="Igrejas"
        descricao="Igrejas atendidas pelo Aliance. Entre numa igreja para ver o sistema como ela."
        acoes={<Botao icone={<Plus size={17} />} onClick={() => setNovaAberta(true)}>Nova igreja</Botao>}
      />

      <div className="card">
        <div className="card-header">
          <div className="input-group" style={{ maxWidth: 360, flex: 1 }}>
            <Search size={17} aria-hidden="true" />
            <input className="input" type="search" placeholder="Buscar por nome" aria-label="Buscar igreja por nome" value={busca} onChange={e => setBusca(e.target.value)} />
          </div>
        </div>

        {erro ? <ErroCarregamento erro={erro} onTentar={recarregar} /> : carregando && !igrejas ? <Esqueleto /> : !igrejas?.length ? (
          <EmptyState
            icone={Building2}
            titulo={buscaDebounced ? 'Nenhuma igreja encontrada' : 'Nenhuma igreja cadastrada'}
            descricao={buscaDebounced ? 'Confira o nome digitado ou limpe a busca.' : 'Cadastre a primeira igreja com a sede e o administrador.'}
            acao={!buscaDebounced && <Botao icone={<Plus size={17} />} onClick={() => setNovaAberta(true)}>Nova igreja</Botao>}
          />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr><th>Igreja</th><th>Cidade</th><th className="text-right">Congregações</th><th>Desde</th><th>Situação</th><th className="acoes-col"><span className="sr-only">Ações</span></th></tr>
              </thead>
              <tbody>
                {igrejas.map(igreja => (
                  <tr key={igreja.id}>
                    <td>
                      <div className="cell-main">{igreja.nome}</div>
                      <div className="cell-sub">{[igreja.nomeCurto, igreja.email].filter(Boolean).join(' · ') || '—'}</div>
                    </td>
                    <td>{igreja.endereco ? `${igreja.endereco.cidade}/${igreja.endereco.estado}` : '—'}</td>
                    <td className="text-right num">{igreja.congregacoes}</td>
                    <td className="nowrap">{formatarDataUtc(igreja.dataCriacao)}</td>
                    <td>{igreja.ativa ? <Badge tom="success" ponto>Ativa</Badge> : <Badge tom="danger" ponto>Inativa</Badge>}{!igreja.acessoAtivado && <div className="cell-sub nowrap" title="Ninguém da igreja criou a senha de acesso ainda">Senha não criada</div>}</td>
                    <td className="acoes-col">
                      <div className="row" style={{ justifyContent: 'flex-end', flexWrap: 'nowrap', gap: 6 }}>
                        <Botao
                          variante="soft" tamanho="sm" icone={<LogIn size={15} />}
                          onClick={() => entrar(igreja)} disabled={!igreja.ativa || acao !== null || igreja.id === igrejaId}
                          carregando={acao === igreja.id}
                          title={!igreja.ativa ? 'Reative a igreja para entrar' : undefined}
                        >
                          {igreja.id === igrejaId ? 'Você está aqui' : 'Entrar na igreja'}
                        </Botao>
                        <Botao
                          variante={igreja.ativa ? 'danger-ghost' : 'ghost'} tamanho="sm" icone={<Power size={15} />}
                          onClick={() => alternarStatus(igreja)} disabled={acao !== null}
                        >
                          {igreja.ativa ? 'Desativar' : 'Reativar'}
                        </Botao>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <NovaIgrejaModal
        aberto={novaAberta}
        onFechar={() => setNovaAberta(false)}
        onCriada={r => { setNovaAberta(false); avisarIgrejaCriada(r); recarregar(); }}
      />
    </div>
  );
}

function avisarIgrejaCriada(r: CriarIgrejaResponse) {
  toast.success(r.conviteEnviado
    ? `${r.igreja.nome} cadastrada. O administrador recebeu o convite por e-mail.`
    : `${r.igreja.nome} cadastrada.`);
}
