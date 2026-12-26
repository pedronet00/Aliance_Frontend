import { Ban, Download, FileText, Mail, Plus } from 'lucide-react';
import { useCallback, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useParams } from 'react-router-dom';
import { useFetch } from '../../../application/hooks/useFetch';
import { ROTULO_FORMA_PAGAMENTO, ROTULO_TIPO_CONTRIBUICAO } from '../../../domain/models/rotulos';
import { contribuicaoService } from '../../../infrastructure/api/contribuicaoService';
import { confirmAction, promptText } from '../../../utils/alerts';
import { errorMessage, tratarErro } from '../../../utils/apiErrors';
import { abrirArquivo, baixarArquivo } from '../../../utils/arquivos';
import { formatarCompetencia, formatarData, formatarDataHoraUtc, formatarMoeda } from '../../../utils/formatters';
import { ajudaContribuicao } from '../../ajuda/financeiro';
import { Botao } from '../../components/comum/Botao';
import { Esqueleto } from '../../components/comum/Carregando';
import { ErroCarregamento } from '../../components/comum/ErroCarregamento';
import { PageHeader } from '../../components/comum/PageHeader';
import { BadgeStatusContribuicao, Contribuinte } from '../../components/financeiro/Contribuinte';
import './Financeiro.css';

export function ContribuicaoDetalhe() {
  const { id } = useParams();
  const carregar = useCallback(() => contribuicaoService.obter(id!), [id]);
  const { data: c, erro, recarregar, definirData } = useFetch(carregar);
  const [ocupado, setOcupado] = useState<'abrir' | 'baixar' | 'email' | 'estorno' | null>(null);

  if (erro) return <div className="page page-narrow"><div className="card"><ErroCarregamento erro={erro} onTentar={recarregar} /></div></div>;
  if (!c) return <div className="page page-narrow"><div className="card"><Esqueleto linhas={6} /></div></div>;

  const estornada = c.status === 'Estornada';

  const recibo = async (modo: 'abrir' | 'baixar') => {
    setOcupado(modo);
    try {
      const arq = await contribuicaoService.recibo(c.id, c.numero);
      if (modo === 'abrir') abrirArquivo(arq); else baixarArquivo(arq);
    } catch (err) {
      toast.error(errorMessage(err, 'Não foi possível gerar o recibo.'));
    } finally {
      setOcupado(null);
    }
  };

  const enviar = async () => {
    if (!await confirmAction({ title: 'Enviar o recibo por e-mail?', text: `O recibo nº ${c.numero} vai para o e-mail cadastrado de ${c.membroNome}.`, confirmText: 'Enviar' })) return;
    setOcupado('email');
    try {
      await contribuicaoService.enviarRecibo(c.id);
      toast.success('Recibo enviado por e-mail.');
    } catch (err) {
      tratarErro(err, 'Não foi possível enviar o recibo.');
    } finally {
      setOcupado(null);
    }
  };

  const estornar = async () => {
    const motivo = await promptText({
      title: `Estornar o recibo nº ${c.numero}?`,
      text: `${formatarMoeda(c.valor)} deixa de contar nos totais. O registro continua no histórico e não pode ser desfeito.`,
      label: 'Motivo do estorno',
      placeholder: 'Ex.: valor lançado em duplicidade',
      confirmText: 'Estornar',
      danger: true,
    });
    if (!motivo) return;
    setOcupado('estorno');
    try {
      definirData(await contribuicaoService.estornar(c.id, motivo));
      toast.success('Contribuição estornada.');
    } catch (err) {
      tratarErro(err, 'Não foi possível estornar.');
    } finally {
      setOcupado(null);
    }
  };

  return (
    <div className="page page-narrow">
      <PageHeader
        ajuda={ajudaContribuicao()}
        titulo={`Recibo nº ${c.numero}`}
        descricao={`${ROTULO_TIPO_CONTRIBUICAO[c.tipo]} · lançado em ${formatarDataHoraUtc(c.dataCriacao)}`}
        voltar={{ para: '/financeiro/contribuicoes', rotulo: 'Contribuições' }}
        acoes={<Link to="/financeiro/lancar" className="btn btn-secondary"><Plus size={16} /> Novo lançamento</Link>}
      />

      {estornada && (
        <div className="alert alert-danger" role="status">
          <Ban size={18} aria-hidden="true" />
          <div><strong>Estornada em {formatarDataHoraUtc(c.estornadaEm)}.</strong> Motivo: {c.motivoEstorno}</div>
        </div>
      )}

      <section className="card">
        <div className="card-body detalhe-valor">
          <span className="muted small">Valor</span>
          <span className={`detalhe-valor-numero ${estornada ? 'riscado' : ''}`}>{formatarMoeda(c.valor)}</span>
          <BadgeStatusContribuicao status={c.status} />
        </div>
        <div className="card-body" style={{ borderTop: '1px solid var(--line)' }}>
          <dl className="lista-dados">
            <div><dt>Contribuinte</dt><dd><Contribuinte c={c} /></dd></div>
            <div><dt>Data</dt><dd>{formatarData(c.data)}</dd></div>
            {c.competencia && <div><dt>Mês de referência</dt><dd>{formatarCompetencia(c.competencia)}</dd></div>}
            <div><dt>Forma de pagamento</dt><dd>{ROTULO_FORMA_PAGAMENTO[c.formaPagamento]}</dd></div>
            <div><dt>Congregação</dt><dd>{c.congregacaoNome}</dd></div>
            <div><dt>Culto</dt><dd>{c.cultoId ? <Link to={`/cultos/${c.cultoId}`}>{c.cultoDescricao ?? 'Ver culto'}</Link> : '—'}</dd></div>
            {c.descricao && <div style={{ gridColumn: '1 / -1' }}><dt>Descrição</dt><dd className="texto-livre">{c.descricao}</dd></div>}
          </dl>
        </div>
        <div className="card-footer detalhe-acoes">
          <Botao variante="secondary" icone={<FileText size={16} />} carregando={ocupado === 'abrir'} disabled={!!ocupado} onClick={() => recibo('abrir')}>Abrir recibo</Botao>
          <Botao variante="secondary" icone={<Download size={16} />} carregando={ocupado === 'baixar'} disabled={!!ocupado} onClick={() => recibo('baixar')}>Baixar PDF</Botao>
          {c.membroId && !estornada && <Botao variante="secondary" icone={<Mail size={16} />} carregando={ocupado === 'email'} disabled={!!ocupado} onClick={enviar}>Enviar por e-mail</Botao>}
          {!estornada && <Botao variante="danger-ghost" icone={<Ban size={16} />} carregando={ocupado === 'estorno'} disabled={!!ocupado} onClick={estornar} className="detalhe-estornar">Estornar</Botao>}
        </div>
      </section>
    </div>
  );
}
