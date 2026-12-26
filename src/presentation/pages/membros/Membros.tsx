import { Cake, FilterX, HandHeart, Plus, Search, Tags, Users } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../application/contexts/AuthContext';
import { useDebounce } from '../../../application/hooks/useDebounce';
import { useFetch } from '../../../application/hooks/useFetch';
import { useFiltrosUrl } from '../../../application/hooks/useFiltrosUrl';
import type { SituacaoMembro, Sexo, StatusMembro } from '../../../domain/models/enums';
import type { FiltroMembros } from '../../../domain/models/membro';
import { opcoes, ROTULO_SEXO, ROTULO_SITUACAO, ROTULO_STATUS_MEMBRO } from '../../../domain/models/rotulos';
import { cargoService, membroService } from '../../../infrastructure/api/membroService';
import { formatarTelefone } from '../../../utils/formatters';
import { ajudaMembros } from '../../ajuda/membros';
import { Esqueleto } from '../../components/comum/Carregando';
import { EmptyState } from '../../components/comum/EmptyState';
import { ErroCarregamento } from '../../components/comum/ErroCarregamento';
import { PageHeader } from '../../components/comum/PageHeader';
import { Paginacao } from '../../components/comum/Paginacao';
import { SeletorCongregacao } from '../../components/comum/SeletorCongregacao';
import { BadgeSituacao, BadgeStatusMembro } from '../../components/membros/BadgesMembro';
import './Membros.css';

const FILTROS = ['situacao', 'status', 'congregacaoId', 'cargoEclesiasticoId', 'dizimista', 'sexo'] as const;

export function Membros() {
  const { pode } = useAuth();
  const navigate = useNavigate();
  const { params, definir, limpar: limparUrl } = useFiltrosUrl();
  const [texto, setTexto] = useState(params.get('busca') ?? '');
  const busca = useDebounce(texto.trim());
  const pagina = Number(params.get('pagina') ?? 1) || 1;
  const tamanhoPagina = Number(params.get('tamanho') ?? 30) || 30;

  // Busca digitada vai para a URL (com atraso), para o link ser compartilhável e o voltar funcionar.
  useEffect(() => {
    if ((params.get('busca') ?? '') !== busca) definir({ busca: busca || null });
  }, [busca, params, definir]);

  const filtro: FiltroMembros = {
    busca: params.get('busca') || undefined,
    situacao: (params.get('situacao') as SituacaoMembro) || undefined,
    status: (params.get('status') as StatusMembro) || undefined,
    congregacaoId: params.get('congregacaoId') || undefined,
    cargoEclesiasticoId: params.get('cargoEclesiasticoId') || undefined,
    dizimista: params.get('dizimista') ? params.get('dizimista') === 'true' : undefined,
    sexo: (params.get('sexo') as Sexo) || undefined,
    pagina,
    tamanhoPagina,
  };
  const chave = JSON.stringify(filtro);
  const carregar = useCallback(() => membroService.listar(JSON.parse(chave) as FiltroMembros), [chave]);
  const { data, carregando, erro, recarregar } = useFetch(carregar);

  const carregarCargos = useCallback(() => cargoService.listar(), []);
  const { data: cargos } = useFetch(carregarCargos);

  const temFiltro = FILTROS.some(f => params.get(f)) || !!filtro.busca;
  const limpar = () => { setTexto(''); limparUrl(); };
  const abrir = (id: string) => navigate(`/membros/${id}`);

  return (
    <div className="page">
      <PageHeader
        ajuda={ajudaMembros(pode('Gestao'))}
        titulo="Membros"
        descricao="Membros, congregados e visitantes cadastrados."
        acoes={<>
          <Link to="/aniversariantes" className="btn btn-secondary"><Cake size={16} /> Aniversariantes</Link>
          {pode('Gestao') && <Link to="/membros/cargos" className="btn btn-secondary"><Tags size={16} /> Cargos</Link>}
          {pode('Gestao') && <Link to="/membros/novo" className="btn btn-primary"><Plus size={17} /> Novo cadastro</Link>}
        </>}
      />

      <div className="card">
        <div className="card-body toolbar filtros-membros">
          <div className="field busca">
            <label className="field-label" htmlFor="membros-busca">Buscar</label>
            <div className="input-group">
              <Search size={16} aria-hidden="true" />
              <input id="membros-busca" className="input" type="search" placeholder="Nome ou CPF" value={texto} onChange={e => setTexto(e.target.value)} />
            </div>
          </div>
          <div className="field">
            <label className="field-label" htmlFor="f-situacao">Situação</label>
            <select id="f-situacao" className="select" value={params.get('situacao') ?? ''} onChange={e => definir({ situacao: e.target.value })}>
              <option value="">Todas</option>
              {opcoes(ROTULO_SITUACAO).map(([v, r]) => <option key={v} value={v}>{r}</option>)}
            </select>
          </div>
          <div className="field">
            <label className="field-label" htmlFor="f-status">Status</label>
            <select id="f-status" className="select" value={params.get('status') ?? ''} onChange={e => definir({ status: e.target.value })}>
              <option value="">Todos</option>
              {opcoes(ROTULO_STATUS_MEMBRO).map(([v, r]) => <option key={v} value={v}>{r}</option>)}
            </select>
          </div>
          <div className="field">
            <label className="field-label" htmlFor="f-congregacao">Congregação</label>
            <SeletorCongregacao id="f-congregacao" rotuloTodas="Todas" valor={params.get('congregacaoId') ?? ''} onChange={v => definir({ congregacaoId: v })} />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="f-cargo">Cargo</label>
            <select id="f-cargo" className="select" value={params.get('cargoEclesiasticoId') ?? ''} onChange={e => definir({ cargoEclesiasticoId: e.target.value })}>
              <option value="">Todos</option>
              {(cargos ?? []).map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
            </select>
          </div>
          <div className="field">
            <label className="field-label" htmlFor="f-dizimista">Dizimista</label>
            <select id="f-dizimista" className="select" value={params.get('dizimista') ?? ''} onChange={e => definir({ dizimista: e.target.value })}>
              <option value="">Todos</option>
              <option value="true">Sim</option>
              <option value="false">Não</option>
            </select>
          </div>
          <div className="field">
            <label className="field-label" htmlFor="f-sexo">Sexo</label>
            <select id="f-sexo" className="select" value={params.get('sexo') ?? ''} onChange={e => definir({ sexo: e.target.value })}>
              <option value="">Todos</option>
              {opcoes(ROTULO_SEXO).map(([v, r]) => <option key={v} value={v}>{r}</option>)}
            </select>
          </div>
          {temFiltro && (
            <button type="button" className="btn btn-ghost limpar-filtros" onClick={limpar}><FilterX size={16} /> Limpar filtros</button>
          )}
        </div>

        {erro ? <ErroCarregamento erro={erro} onTentar={recarregar} />
          : !data ? <Esqueleto linhas={8} />
          : data.itens.length === 0 ? (
            temFiltro
              ? <EmptyState icone={Search} titulo="Ninguém encontrado com esses filtros" descricao="Confira a busca ou limpe os filtros para ver todos." acao={<button type="button" className="btn btn-secondary" onClick={limpar}>Limpar filtros</button>} />
              : <EmptyState icone={Users} titulo="Nenhum cadastro ainda" descricao={pode('Gestao') ? 'Comece cadastrando os membros, congregados e visitantes da igreja.' : 'A secretaria ainda não cadastrou ninguém.'} acao={pode('Gestao') && <Link to="/membros/novo" className="btn btn-primary"><Plus size={17} /> Novo cadastro</Link>} />
          ) : (
            <div className={`table-wrap ${carregando ? 'atualizando' : ''}`}>
              <table className="table tabela-membros">
                <thead>
                  <tr><th>Nome</th><th>Contato</th><th>Situação</th><th>Status</th><th>Congregação</th><th>Cargo</th></tr>
                </thead>
                <tbody>
                  {data.itens.map(m => (
                    <tr key={m.id} className="clicavel" tabIndex={0} onClick={() => abrir(m.id)} onKeyDown={e => { if (e.key === 'Enter') abrir(m.id); }}>
                      <td>
                        <Link to={`/membros/${m.id}`} className="cell-main" onClick={e => e.stopPropagation()}>{m.nome}</Link>
                        <div className="cell-sub">
                          {m.idade != null ? `${m.idade} anos` : 'Idade não informada'}
                          {m.dizimista && <span className="dizimista-tag" title="Dizimista"><HandHeart size={13} aria-hidden="true" /> Dizimista</span>}
                        </div>
                      </td>
                      <td data-rotulo="Contato">
                        <div>{m.telefone ? formatarTelefone(m.telefone) : '—'}</div>
                        {m.email && <div className="cell-sub">{m.email}</div>}
                      </td>
                      <td data-rotulo="Situação"><BadgeSituacao situacao={m.situacao} /></td>
                      <td data-rotulo="Status"><BadgeStatusMembro status={m.status} /></td>
                      <td data-rotulo="Congregação">{m.congregacaoNome}</td>
                      <td data-rotulo="Cargo">{m.cargoNome ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        {data && (
          <Paginacao
            pagina={data.pagina} totalPaginas={data.totalPaginas} total={data.total} tamanhoPagina={data.tamanhoPagina}
            onPagina={p => definir({ pagina: String(p) }, true)} onTamanho={t => definir({ tamanho: String(t) })}
            rotuloItens={['cadastro', 'cadastros']}
          />
        )}
      </div>
    </div>
  );
}
