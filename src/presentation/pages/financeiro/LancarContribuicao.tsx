import { CheckCircle2, Download, FileText, Receipt } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../../application/contexts/AuthContext';
import { useErrosCampo } from '../../../application/hooks/useErrosCampo';
import { useFetch } from '../../../application/hooks/useFetch';
import type { Id } from '../../../domain/models/common';
import type { FormaPagamento, TipoContribuicao } from '../../../domain/models/enums';
import type { ContribuicaoResponse } from '../../../domain/models/financeiro';
import { opcoes, ROTULO_FORMA_PAGAMENTO, ROTULO_TIPO_CONTRIBUICAO } from '../../../domain/models/rotulos';
import { contribuicaoService } from '../../../infrastructure/api/contribuicaoService';
import { cultoService } from '../../../infrastructure/api/cultoService';
import { membroService } from '../../../infrastructure/api/membroService';
import { errorMessage } from '../../../utils/apiErrors';
import { abrirArquivo, baixarArquivo } from '../../../utils/arquivos';
import { formatarHora, formatarMoeda, hojeIso } from '../../../utils/formatters';
import { lerMoeda, mascaraMoeda } from '../../../utils/masks';
import { ajudaLancarContribuicao } from '../../ajuda/financeiro';
import { Botao } from '../../components/comum/Botao';
import { BuscaMembro, type MembroSelecionado } from '../../components/comum/BuscaMembro';
import { Campo } from '../../components/comum/Campo';
import { PageHeader } from '../../components/comum/PageHeader';
import { SeletorCongregacao } from '../../components/comum/SeletorCongregacao';
import { Contribuinte } from '../../components/financeiro/Contribuinte';
import './Financeiro.css';

type QuemContribui = 'membro' | 'outra' | 'anonima';

interface Form {
  valor: string;
  tipo: TipoContribuicao;
  quem: QuemContribui;
  membro: MembroSelecionado | null;
  membroEmail: string | null;
  nomeContribuinte: string;
  formaPagamento: FormaPagamento;
  data: string;
  competencia: string; // yyyy-MM
  congregacaoId: Id | '';
  cultoId: Id | '';
  descricao: string;
  enviarRecibo: boolean;
}

const FORMAS_RAPIDAS: FormaPagamento[] = ['Pix', 'Dinheiro', 'CartaoDebito', 'CartaoCredito', 'Transferencia'];

/** Lançamento de contribuição. Pensado para o celular e para lançar várias seguidas (ex.: depois do culto). */
export function LancarContribuicao() {
  const { congregacaoFixa } = useAuth();
  const [params] = useSearchParams();
  const valorRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState<Form>(() => ({
    valor: '', tipo: 'Dizimo', quem: 'membro', membro: null, membroEmail: null, nomeContribuinte: '', formaPagamento: 'Pix',
    data: params.get('data') ?? hojeIso(), competencia: (params.get('data') ?? hojeIso()).slice(0, 7),
    congregacaoId: '', cultoId: params.get('cultoId') ?? '', descricao: '', enviarRecibo: false,
  }));
  const [salvando, setSalvando] = useState(false);
  const [ultima, setUltima] = useState<ContribuicaoResponse | null>(null);
  const [lancadasNaSessao, setLancadasNaSessao] = useState<ContribuicaoResponse[]>([]);
  const { erros, setErros, limpar: limparErro, tratar } = useErrosCampo();

  const set = <K extends keyof Form>(k: K, v: Form[K]) => { setForm(f => ({ ...f, [k]: v })); limparErro(k); };

  // Vindo da ficha do membro (?membroId=), já traz a pessoa escolhida.
  const membroId = params.get('membroId');
  useEffect(() => {
    if (!membroId) return;
    let ativo = true;
    membroService.obter(membroId).then(m => {
      if (ativo) setForm(f => ({ ...f, membro: { id: m.id, nome: m.nome }, membroEmail: m.email, enviarRecibo: !!m.email }));
    }).catch(() => undefined);
    return () => { ativo = false; };
  }, [membroId]);

  // Cultos do dia escolhido (para vincular a oferta ao culto).
  const carregarCultos = useCallback(
    () => cultoService.listar({ de: form.data, ate: form.data, congregacaoId: form.congregacaoId || undefined }),
    [form.data, form.congregacaoId],
  );
  const { data: cultosDoDia } = useFetch(form.data ? carregarCultos : null);
  const cultos = (cultosDoDia ?? []).filter(c => c.status !== 'Cancelado');
  // Culto que saiu da lista (mudou a data ou a congregação) deixa de valer.
  const cultoId = cultos.some(c => c.id === form.cultoId) ? form.cultoId : '';

  const dizimo = form.tipo === 'Dizimo';
  const quem: QuemContribui = dizimo ? 'membro' : form.quem;
  const podeRecibo = quem === 'membro' && !!form.membroEmail;

  const validar = () => {
    const e: Record<string, string> = {};
    const valor = lerMoeda(form.valor);
    if (!valor || valor <= 0) e.valor = 'Informe um valor maior que zero.';
    if (quem === 'membro' && !form.membro) e.membroId = dizimo ? 'O dízimo precisa estar ligado a um membro.' : 'Escolha o membro.';
    if (quem === 'outra' && !form.nomeContribuinte.trim()) e.nomeContribuinte = 'Informe o nome de quem contribuiu.';
    if (!form.data) e.data = 'Informe a data.';
    else if (form.data > hojeIso()) e.data = 'A data não pode ser futura.';
    if (dizimo && !form.competencia) e.competencia = 'Informe o mês de referência.';
    if (!congregacaoFixa && !form.congregacaoId && !cultoId && quem !== 'membro') e.congregacaoId = 'Informe a congregação.';
    setErros(e);
    return Object.keys(e).length === 0;
  };

  const salvar = async (ev: FormEvent) => {
    ev.preventDefault();
    if (!validar()) { toast.error('Revise os campos destacados.', { id: 'revise-campos' }); return; }
    setSalvando(true);
    try {
      const c = await contribuicaoService.registrar({
        congregacaoId: congregacaoFixa ? null : form.congregacaoId || null,
        membroId: quem === 'membro' ? form.membro!.id : null,
        nomeContribuinte: quem === 'outra' ? form.nomeContribuinte.trim() : null,
        tipo: form.tipo,
        valor: lerMoeda(form.valor)!,
        data: form.data,
        competencia: dizimo ? `${form.competencia}-01` : null,
        formaPagamento: form.formaPagamento,
        cultoId: cultoId || null,
        descricao: form.descricao.trim() || null,
        enviarRecibo: podeRecibo && form.enviarRecibo,
      });
      setUltima(c);
      setLancadasNaSessao(l => [c, ...l]);
      toast.success(`Contribuição nº ${c.numero} registrada.`);
      // Mantém data, culto, congregação, tipo e forma: o próximo lançamento costuma ser parecido.
      setForm(f => ({ ...f, valor: '', membro: null, membroEmail: null, nomeContribuinte: '', descricao: '', enviarRecibo: false }));
      setErros({});
      valorRef.current?.focus();
    } catch (err) {
      tratar(err, 'Não foi possível registrar a contribuição.');
    } finally {
      setSalvando(false);
    }
  };

  const totalSessao = lancadasNaSessao.reduce((s, c) => s + c.valor, 0);

  return (
    <div className="page page-narrow lancar">
      <PageHeader ajuda={ajudaLancarContribuicao()} titulo="Lançar contribuição" descricao="Dízimos, ofertas e outras entradas. Cada lançamento gera um recibo numerado." voltar={{ para: '/financeiro/contribuicoes', rotulo: 'Contribuições' }} />

      {ultima && <ResultadoLancamento c={ultima} />}

      <form className="card lancar-form" onSubmit={salvar} noValidate>
        <div className="card-body stack">
          <Campo rotulo="Valor" obrigatorio erro={erros.valor}>
            {p => (
              <div className="input-group valor-grande">
                <span className="input-prefix">R$</span>
                <input {...p} ref={valorRef} className="input com-prefixo" inputMode="numeric" placeholder="0,00" autoComplete="off" autoFocus
                  value={form.valor} onChange={e => set('valor', mascaraMoeda(e.target.value))} />
              </div>
            )}
          </Campo>

          <fieldset className="chips">
            <legend>Tipo</legend>
            {opcoes(ROTULO_TIPO_CONTRIBUICAO).map(([v, r]) => (
              <label key={v} className="chip">
                <input type="radio" name="tipo" value={v} checked={form.tipo === v} onChange={() => set('tipo', v)} />
                <span>{r}</span>
              </label>
            ))}
          </fieldset>

          {!dizimo && (
            <fieldset className="chips">
              <legend>Quem contribuiu</legend>
              {([['membro', 'Membro cadastrado'], ['outra', 'Outra pessoa'], ['anonima', 'Anônimo']] as const).map(([v, r]) => (
                <label key={v} className="chip">
                  <input type="radio" name="quem" value={v} checked={form.quem === v} onChange={() => set('quem', v)} />
                  <span>{r}</span>
                </label>
              ))}
            </fieldset>
          )}

          {quem === 'membro' && (
            <Campo rotulo={dizimo ? 'Dizimista' : 'Membro'} obrigatorio erro={erros.membroId} dica={dizimo ? 'Dízimo sempre fica ligado a um membro.' : undefined}>
              {p => (
                <BuscaMembro {...p} valor={form.membro} incluirInativos
                  onChange={(m, resumo) => {
                    setForm(f => ({ ...f, membro: m, membroEmail: resumo?.email ?? null, enviarRecibo: !!resumo?.email }));
                    limparErro('membroId');
                  }} />
              )}
            </Campo>
          )}
          {quem === 'outra' && (
            <Campo rotulo="Nome de quem contribuiu" obrigatorio erro={erros.nomeContribuinte}>
              {p => <input {...p} className="input" maxLength={200} value={form.nomeContribuinte} onChange={e => set('nomeContribuinte', e.target.value)} />}
            </Campo>
          )}

          <fieldset className="chips">
            <legend>Forma de pagamento</legend>
            {FORMAS_RAPIDAS.map(v => (
              <label key={v} className="chip">
                <input type="radio" name="forma" value={v} checked={form.formaPagamento === v} onChange={() => set('formaPagamento', v)} />
                <span>{ROTULO_FORMA_PAGAMENTO[v]}</span>
              </label>
            ))}
            <label className="sr-only" htmlFor="forma-outras">Outras formas</label>
            <select id="forma-outras" className="select select-chip" value={FORMAS_RAPIDAS.includes(form.formaPagamento) ? '' : form.formaPagamento}
              onChange={e => e.target.value && set('formaPagamento', e.target.value as FormaPagamento)}>
              <option value="">Outra…</option>
              {opcoes(ROTULO_FORMA_PAGAMENTO).filter(([v]) => !FORMAS_RAPIDAS.includes(v)).map(([v, r]) => <option key={v} value={v}>{r}</option>)}
            </select>
          </fieldset>

          <div className="form-grid">
            <Campo rotulo="Data" obrigatorio className={dizimo ? 'col-6' : 'col-12'} erro={erros.data}>
              {p => <input {...p} type="date" className="input" max={hojeIso()} value={form.data} onChange={e => set('data', e.target.value)} />}
            </Campo>
            {dizimo && (
              <Campo rotulo="Mês de referência" obrigatorio className="col-6" erro={erros.competencia} dica="O mês a que o dízimo se refere.">
                {p => <input {...p} type="month" className="input" value={form.competencia} onChange={e => set('competencia', e.target.value)} />}
              </Campo>
            )}
            {!congregacaoFixa && (
              <Campo rotulo="Congregação" className="col-6" erro={erros.congregacaoId} dica={quem === 'membro' ? 'Em branco: a do membro.' : undefined}>
                {p => <SeletorCongregacao {...p} valor={form.congregacaoId} onChange={v => set('congregacaoId', v)} rotuloTodas={quem === 'membro' || cultoId ? 'Automática' : 'Selecione…'} />}
              </Campo>
            )}
            <Campo rotulo="Culto" opcional className={congregacaoFixa ? 'col-12' : 'col-6'} erro={erros.cultoId}
              dica={cultosDoDia && cultos.length === 0 ? 'Nenhum culto nesta data.' : undefined}>
              {p => (
                <select {...p} className="select" value={cultoId} onChange={e => set('cultoId', e.target.value)} disabled={cultos.length === 0}>
                  <option value="">Sem culto</option>
                  {cultos.map(c => <option key={c.id} value={c.id}>{formatarHora(c.inicio)} · {c.titulo || c.tipoCulto}{congregacaoFixa ? '' : ` · ${c.congregacao}`}</option>)}
                </select>
              )}
            </Campo>
            <Campo rotulo="Descrição" opcional className="col-12" erro={erros.descricao}>
              {p => <input {...p} className="input" maxLength={500} placeholder={form.tipo === 'Campanha' ? 'Ex.: Campanha da reforma' : ''} value={form.descricao} onChange={e => set('descricao', e.target.value)} />}
            </Campo>
          </div>

          {quem === 'membro' && form.membro && (
            podeRecibo ? (
              <label className="check">
                <input type="checkbox" checked={form.enviarRecibo} onChange={e => set('enviarRecibo', e.target.checked)} />
                Enviar o recibo por e-mail para {form.membroEmail}
              </label>
            ) : <p className="muted small">Este membro não tem e-mail: o recibo pode ser impresso depois.</p>
          )}
        </div>
        <div className="card-footer lancar-rodape">
          {lancadasNaSessao.length > 0 && (
            <span className="muted small">{lancadasNaSessao.length} {lancadasNaSessao.length === 1 ? 'lançamento' : 'lançamentos'} agora · {formatarMoeda(totalSessao)}</span>
          )}
          <Botao type="submit" tamanho="lg" carregando={salvando} icone={<Receipt size={18} />}>Registrar contribuição</Botao>
        </div>
      </form>

      {lancadasNaSessao.length > 1 && (
        <section className="card">
          <div className="card-header"><h3>Lançados agora</h3></div>
          <ul className="lista-simples">
            {lancadasNaSessao.map(c => (
              <li key={c.id}>
                <div className="lista-simples-principal">
                  <span className="cell-main"><Contribuinte c={c} link={false} /></span>
                  <span className="cell-sub">nº {c.numero} · {ROTULO_TIPO_CONTRIBUICAO[c.tipo]} · {ROTULO_FORMA_PAGAMENTO[c.formaPagamento]}</span>
                </div>
                <span className="num">{formatarMoeda(c.valor)}</span>
                <Link to={`/financeiro/contribuicoes/${c.id}`} className="btn btn-ghost btn-sm">Ver</Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function ResultadoLancamento({ c }: { c: ContribuicaoResponse }) {
  const [baixando, setBaixando] = useState<'abrir' | 'baixar' | null>(null);
  const recibo = async (modo: 'abrir' | 'baixar') => {
    setBaixando(modo);
    try {
      const arq = await contribuicaoService.recibo(c.id, c.numero);
      if (modo === 'abrir') abrirArquivo(arq); else baixarArquivo(arq);
    } catch (err) {
      toast.error(errorMessage(err, 'Não foi possível gerar o recibo.'));
    } finally {
      setBaixando(null);
    }
  };
  return (
    <div className="alert alert-success lancado" role="status">
      <CheckCircle2 size={22} aria-hidden="true" />
      <div className="lancado-texto">
        <strong>Recibo nº {c.numero} · {formatarMoeda(c.valor)}</strong>
        <span>{ROTULO_TIPO_CONTRIBUICAO[c.tipo]} de <Contribuinte c={c} link={false} /></span>
      </div>
      <div className="lancado-acoes">
        <Botao variante="secondary" tamanho="sm" icone={<FileText size={15} />} carregando={baixando === 'abrir'} disabled={!!baixando} onClick={() => recibo('abrir')}>Recibo</Botao>
        <Botao variante="ghost" tamanho="sm" icone={<Download size={15} />} carregando={baixando === 'baixar'} disabled={!!baixando} onClick={() => recibo('baixar')} aria-label="Baixar recibo" />
      </div>
    </div>
  );
}
