import { FilterX, Mail, Search } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useDebounce } from '../../../application/hooks/useDebounce';
import { useFetch } from '../../../application/hooks/useFetch';
import { useFiltrosUrl } from '../../../application/hooks/useFiltrosUrl';
import type { FiltroEmails } from '../../../domain/models/comunicacao';
import type { CategoriaEmail } from '../../../domain/models/enums';
import { opcoes, ROTULO_CATEGORIA_EMAIL } from '../../../domain/models/rotulos';
import { comunicacaoService } from '../../../infrastructure/api/comunicacaoService';
import { formatarDataHoraUtc } from '../../../utils/formatters';
import { ajudaEmails } from '../../ajuda/administracao';
import { Badge } from '../../components/comum/Badge';
import { Botao } from '../../components/comum/Botao';
import { Campo } from '../../components/comum/Campo';
import { Esqueleto } from '../../components/comum/Carregando';
import { EmptyState } from '../../components/comum/EmptyState';
import { ErroCarregamento } from '../../components/comum/ErroCarregamento';
import { PageHeader } from '../../components/comum/PageHeader';
import { Paginacao } from '../../components/comum/Paginacao';
import '../../components/admin/Admin.css';

export function EmailsEnviados() {
  const { params, definir, limpar } = useFiltrosUrl();
  const [texto, setTexto] = useState(params.get('busca') ?? '');
  const busca = useDebounce(texto.trim());
  useEffect(() => { if ((params.get('busca') ?? '') !== busca) definir({ busca }); }, [busca, params, definir]);
  const situacao = params.get('situacao') ?? '';
  const de = params.get('de') ?? '', ate = params.get('ate') ?? '';
  const filtro: FiltroEmails = {
    busca: params.get('busca') || undefined, categoria: (params.get('categoria') as CategoriaEmail) || undefined,
    sucesso: situacao === 'falha' ? false : situacao === 'enviado' ? true : undefined, de: de || undefined, ate: ate || undefined,
    pagina: Number(params.get('pagina')) || 1, tamanhoPagina: Number(params.get('tamanho')) || 30,
  };
  const chave = JSON.stringify(filtro);
  const carregar = useCallback(() => comunicacaoService.emails(JSON.parse(chave) as FiltroEmails), [chave]);
  const { data, erro, recarregar, carregando } = useFetch(carregar);
  const temFiltro = ['busca', 'categoria', 'situacao', 'de', 'ate'].some(k => params.get(k));
  const limparFiltros = () => { setTexto(''); limpar(['tamanho']); };

  return (
    <div className="page">
      <PageHeader ajuda={ajudaEmails()} titulo="E-mails enviados" descricao="Tudo o que o sistema mandou pela igreja: convites, escalas, recibos, aniversários e comunicados." />
      <div className="card">
        <div className="card-body toolbar">
          <Campo rotulo="Buscar" className="busca">{p => <div className="input-group"><Search size={16} aria-hidden="true" /><input {...p} type="search" className="input" placeholder="Destinatário ou assunto" value={texto} onChange={e => setTexto(e.target.value)} /></div>}</Campo>
          <Campo rotulo="Tipo">{p => <select {...p} className="select" value={params.get('categoria') ?? ''} onChange={e => definir({ categoria: e.target.value })}><option value="">Todos</option>{opcoes(ROTULO_CATEGORIA_EMAIL).map(([v, r]) => <option key={v} value={v}>{r}</option>)}</select>}</Campo>
          <Campo rotulo="Situação">{p => <select {...p} className="select" value={situacao} onChange={e => definir({ situacao: e.target.value })}><option value="">Todas</option><option value="enviado">Enviados</option><option value="falha">Com falha</option></select>}</Campo>
          <Campo rotulo="De">{p => <input {...p} type="date" className="input" value={de} max={ate || undefined} onChange={e => definir({ de: e.target.value })} />}</Campo>
          <Campo rotulo="Até">{p => <input {...p} type="date" className="input" value={ate} min={de || undefined} onChange={e => definir({ ate: e.target.value })} />}</Campo>
          {temFiltro && <Botao variante="ghost" icone={<FilterX size={16} />} onClick={limparFiltros}>Limpar</Botao>}
        </div>
        {erro ? <ErroCarregamento erro={erro} onTentar={recarregar} />
          : !data ? <Esqueleto linhas={7} />
          : data.itens.length === 0 ? <EmptyState icone={Mail} titulo={temFiltro ? 'Nenhum e-mail com esses filtros' : 'Nenhum e-mail enviado ainda'} descricao={temFiltro ? undefined : 'Convites, escalas publicadas, recibos e comunicados aparecem aqui.'} acao={temFiltro && <Botao variante="secondary" onClick={limparFiltros}>Limpar filtros</Botao>} />
          : (
            <div className={`table-wrap ${carregando ? 'atualizando' : ''}`}>
              <table className="table tabela-cartoes">
                <thead><tr><th>Data</th><th>Assunto</th><th>Destinatário</th><th>Tipo</th><th>Situação</th></tr></thead>
                <tbody>
                  {data.itens.map(e => (
                    <tr key={e.id}>
                      <td className="nowrap num" data-rotulo="Data">{formatarDataHoraUtc(e.enviadoEm)}</td>
                      <td data-rotulo="Assunto"><div><span className="cell-main">{e.assunto}</span>{!e.sucesso && <div className="email-erro">{e.erro ? `Motivo: ${e.erro}` : 'Motivo não informado'}</div>}</div></td>
                      <td data-rotulo="Destinatário" style={{ overflowWrap: 'anywhere' }}>{e.para}</td>
                      <td data-rotulo="Tipo">{ROTULO_CATEGORIA_EMAIL[e.categoria]}</td>
                      <td data-rotulo="Situação">{e.sucesso ? <Badge tom="success" ponto>Enviado</Badge> : <Badge tom="danger" ponto>Falhou</Badge>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        {data && <Paginacao pagina={data.pagina} totalPaginas={data.totalPaginas} total={data.total} tamanhoPagina={data.tamanhoPagina} onPagina={p => definir({ pagina: String(p) }, true)} onTamanho={t => definir({ tamanho: String(t) })} rotuloItens={['e-mail', 'e-mails']} />}
      </div>
      <p className="muted small">“Enviado” quer dizer que o serviço de e-mail aceitou a mensagem. Endereço errado ou caixa cheia não aparecem aqui.</p>
    </div>
  );
}
