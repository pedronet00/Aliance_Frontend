import { Save } from 'lucide-react';
import { useCallback, useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../../application/contexts/AuthContext';
import { useErrosCampo } from '../../../application/hooks/useErrosCampo';
import { useFetch } from '../../../application/hooks/useFetch';
import type { EstadoCivil, FormaAdmissao, SituacaoMembro, Sexo } from '../../../domain/models/enums';
import type { DadosEclesiasticosRequest, DadosPessoaisRequest, MembroResponse } from '../../../domain/models/membro';
import { opcoes, ROTULO_ESTADO_CIVIL, ROTULO_FORMA_ADMISSAO, ROTULO_SEXO, ROTULO_SITUACAO } from '../../../domain/models/rotulos';
import { cargoService, membroService } from '../../../infrastructure/api/membroService';
import { ENDERECO_VAZIO, enderecoParaApi, enderecoParaForm, validarEndereco, type EnderecoForm } from '../../../utils/endereco';
import { lerMoeda, mascaraCpf, mascaraMoeda, mascaraTelefone, moedaParaCampo } from '../../../utils/masks';
import { ajudaMembroForm } from '../../ajuda/membros';
import { Botao } from '../../components/comum/Botao';
import { Campo } from '../../components/comum/Campo';
import { CamposEndereco } from '../../components/comum/CamposEndereco';
import { Esqueleto } from '../../components/comum/Carregando';
import { ErroCarregamento } from '../../components/comum/ErroCarregamento';
import { PageHeader } from '../../components/comum/PageHeader';
import { SeletorCongregacao } from '../../components/comum/SeletorCongregacao';

interface FormMembro {
  nome: string; sexo: Sexo | ''; dataNascimento: string; estadoCivil: EstadoCivil | ''; cpf: string; rg: string;
  email: string; telefone: string; profissao: string; naturalidade: string; observacoes: string;
  situacao: SituacaoMembro; congregacaoId: string; dataConversao: string; dataBatismo: string; dataAdmissao: string;
  formaAdmissao: FormaAdmissao | ''; igrejaOrigem: string; cargoEclesiasticoId: string; dizimista: boolean; valorReferencia: string;
}

const VAZIO: FormMembro = {
  nome: '', sexo: '', dataNascimento: '', estadoCivil: '', cpf: '', rg: '', email: '', telefone: '', profissao: '', naturalidade: '',
  observacoes: '', situacao: 'Membro', congregacaoId: '', dataConversao: '', dataBatismo: '', dataAdmissao: '', formaAdmissao: '',
  igrejaOrigem: '', cargoEclesiasticoId: '', dizimista: false, valorReferencia: '',
};

function paraForm(m: MembroResponse): FormMembro {
  return {
    nome: m.nome, sexo: m.sexo, dataNascimento: m.dataNascimento ?? '', estadoCivil: m.estadoCivil ?? '', cpf: m.cpf ? mascaraCpf(m.cpf) : '',
    rg: m.rg ?? '', email: m.email ?? '', telefone: m.telefone ? mascaraTelefone(m.telefone) : '', profissao: m.profissao ?? '',
    naturalidade: m.naturalidade ?? '', observacoes: m.observacoes ?? '', situacao: m.situacao, congregacaoId: m.congregacaoId,
    dataConversao: m.dataConversao ?? '', dataBatismo: m.dataBatismo ?? '', dataAdmissao: m.dataAdmissao ?? '',
    formaAdmissao: m.formaAdmissao ?? '', igrejaOrigem: m.igrejaOrigem ?? '', cargoEclesiasticoId: m.cargoEclesiasticoId ?? '',
    dizimista: m.dizimista, valorReferencia: moedaParaCampo(m.valorReferenciaDizimo),
  };
}

const ou = (v: string) => v.trim() || null;

function dadosPessoais(f: FormMembro, endereco: EnderecoForm): DadosPessoaisRequest {
  return {
    nome: f.nome.trim(), sexo: f.sexo as Sexo, dataNascimento: f.dataNascimento || null, estadoCivil: f.estadoCivil || null,
    cpf: ou(f.cpf), rg: ou(f.rg), email: ou(f.email), telefone: ou(f.telefone), endereco: enderecoParaApi(endereco),
    profissao: ou(f.profissao), naturalidade: ou(f.naturalidade), observacoes: ou(f.observacoes),
  };
}

function dadosEclesiasticos(f: FormMembro): DadosEclesiasticosRequest {
  return {
    dataConversao: f.dataConversao || null, dataBatismo: f.dataBatismo || null, dataAdmissao: f.dataAdmissao || null,
    formaAdmissao: f.formaAdmissao || null, igrejaOrigem: ou(f.igrejaOrigem),
  };
}

export function MembroForm() {
  const { id } = useParams();
  const editando = !!id;
  const carregar = useCallback(() => membroService.obter(id!), [id]);
  const { data: membro, erro } = useFetch(editando ? carregar : null);

  if (editando && erro) return <div className="page"><div className="card"><ErroCarregamento erro={erro} /></div></div>;
  if (editando && !membro) return <div className="page"><div className="card"><Esqueleto linhas={8} /></div></div>;
  return <Formulario key={membro?.id ?? 'novo'} membro={membro ?? null} />;
}

function Formulario({ membro }: { membro: MembroResponse | null }) {
  const navigate = useNavigate();
  const { congregacaoFixa } = useAuth();
  const editando = !!membro;
  const inicial = membro ? paraForm(membro) : VAZIO;
  const [form, setForm] = useState<FormMembro>(inicial);
  const [endereco, setEndereco] = useState<EnderecoForm>(membro ? enderecoParaForm(membro.endereco) : ENDERECO_VAZIO);
  const [salvando, setSalvando] = useState(false);
  const { erros, setErros, limpar, tratar } = useErrosCampo();
  const carregarCargos = useCallback(() => cargoService.listar(), []);
  const { data: cargos } = useFetch(editando ? null : carregarCargos);

  const set = <K extends keyof FormMembro>(campo: K, valor: FormMembro[K]) => {
    setForm(f => ({ ...f, [campo]: valor }));
    limpar(campo);
  };

  const validar = () => {
    const novos: Record<string, string> = { ...validarEndereco(endereco) };
    if (!form.nome.trim()) novos.nome = 'Informe o nome completo.';
    if (!form.sexo) novos.sexo = 'Selecione o sexo.';
    if (form.cpf && form.cpf.replace(/\D/g, '').length !== 11) novos.cpf = 'O CPF deve ter 11 dígitos.';
    const tel = form.telefone.replace(/\D/g, '');
    if (tel && tel.length < 10) novos.telefone = 'Informe o telefone com DDD.';
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email.trim())) novos.email = 'Confira o e-mail.';
    if (!editando && !congregacaoFixa && !form.congregacaoId) novos.congregacaoId = 'Selecione a congregação.';
    if (form.dizimista && form.valorReferencia && (lerMoeda(form.valorReferencia) ?? 0) <= 0) novos.valorReferencia = 'Informe um valor maior que zero, ou deixe em branco.';
    setErros(novos);
    return Object.keys(novos).length === 0;
  };

  const salvar = async (e: FormEvent) => {
    e.preventDefault();
    if (!validar()) {
      toast.error('Revise os campos destacados.', { id: 'revise-campos' });
      return;
    }
    setSalvando(true);
    try {
      if (membro) {
        await membroService.atualizarDadosPessoais(membro.id, dadosPessoais(form, endereco));
        const ecl = dadosEclesiasticos(form);
        if (JSON.stringify(ecl) !== JSON.stringify(dadosEclesiasticos(inicial))) await membroService.atualizarDadosEclesiasticos(membro.id, ecl);
        toast.success('Cadastro atualizado.');
        navigate(`/membros/${membro.id}`);
      } else {
        const criado = await membroService.criar({
          ...dadosPessoais(form, endereco),
          ...dadosEclesiasticos(form),
          congregacaoId: congregacaoFixa ? null : form.congregacaoId,
          situacao: form.situacao,
          cargoEclesiasticoId: form.cargoEclesiasticoId || null,
          dizimista: form.dizimista,
          valorReferenciaDizimo: form.dizimista ? lerMoeda(form.valorReferencia) : null,
        });
        toast.success(`${criado.nome} cadastrado(a).`);
        navigate(`/membros/${criado.id}`);
      }
    } catch (err) {
      tratar(err, 'Não foi possível salvar o cadastro.');
      setSalvando(false);
    }
  };

  const texto = (campo: keyof FormMembro, rotulo: string, classe: string, extra: Partial<React.InputHTMLAttributes<HTMLInputElement>> = {}, mascara?: (v: string) => string) => (
    <Campo rotulo={rotulo} className={classe} erro={erros[campo]} obrigatorio={extra.required}>
      {p => <input {...p} {...extra} required={undefined} className="input" value={form[campo] as string} onChange={e => set(campo, (mascara ? mascara(e.target.value) : e.target.value) as never)} />}
    </Campo>
  );

  return (
    <div className="page page-narrow">
      <PageHeader
        ajuda={ajudaMembroForm(editando)}
        titulo={editando ? `Editar ${membro.nome}` : 'Novo cadastro'}
        descricao={editando ? 'Situação, status, cargo, congregação e dízimo são alterados pela ficha, para ficar no histórico.' : 'Cadastre membros, congregados e visitantes. Só nome e sexo são obrigatórios.'}
        voltar={editando ? { para: `/membros/${membro.id}`, rotulo: 'Voltar para a ficha' } : { para: '/membros', rotulo: 'Membros' }}
      />

      <form className="card card-body" onSubmit={salvar} noValidate>
        <section className="form-section">
          <h3>Dados pessoais</h3>
          <p className="muted">Como a pessoa aparece nas listas, escalas e recibos.</p>
          <div className="form-grid">
            {texto('nome', 'Nome completo', 'col-8', { required: true, autoComplete: 'off', autoFocus: !editando })}
            <Campo rotulo="Sexo" obrigatorio className="col-4" erro={erros.sexo}>
              {p => (
                <select {...p} className="select" value={form.sexo} onChange={e => set('sexo', e.target.value as Sexo)}>
                  <option value="" disabled>Selecione…</option>
                  {opcoes(ROTULO_SEXO).map(([v, r]) => <option key={v} value={v}>{r}</option>)}
                </select>
              )}
            </Campo>
            {texto('dataNascimento', 'Data de nascimento', 'col-4', { type: 'date', max: new Date().toISOString().slice(0, 10) })}
            <Campo rotulo="Estado civil" className="col-4" erro={erros.estadoCivil}>
              {p => (
                <select {...p} className="select" value={form.estadoCivil} onChange={e => set('estadoCivil', e.target.value as EstadoCivil)}>
                  <option value="">Não informado</option>
                  {opcoes(ROTULO_ESTADO_CIVIL).map(([v, r]) => <option key={v} value={v}>{r}</option>)}
                </select>
              )}
            </Campo>
            {texto('cpf', 'CPF', 'col-4', { inputMode: 'numeric', placeholder: '000.000.000-00' }, mascaraCpf)}
            {texto('rg', 'RG', 'col-4')}
            {texto('profissao', 'Profissão', 'col-4')}
            {texto('naturalidade', 'Naturalidade', 'col-4', { placeholder: 'Cidade/UF' })}
          </div>
        </section>

        <section className="form-section">
          <h3>Contato e endereço</h3>
          <p className="muted">O e-mail é usado para escalas, recibos e comunicados.</p>
          <div className="form-grid" style={{ marginBottom: 16 }}>
            {texto('telefone', 'Telefone / WhatsApp', 'col-4', { inputMode: 'tel', placeholder: '(00) 00000-0000', autoComplete: 'off' }, mascaraTelefone)}
            {texto('email', 'E-mail', 'col-8', { type: 'email', autoComplete: 'off' })}
          </div>
          <CamposEndereco valor={endereco} onChange={v => { setEndereco(v); setErros(({ ...atual }) => Object.fromEntries(Object.entries(atual).filter(([k]) => !k.startsWith('endereco.')))); }} erros={erros} />
        </section>

        <section className="form-section">
          <h3>Dados eclesiásticos</h3>
          <p className="muted">{editando ? 'Datas e forma de admissão.' : 'Relação com a igreja, datas e forma de admissão.'}</p>
          <div className="form-grid">
            {!editando && (
              <>
                <Campo rotulo="Situação" obrigatorio className="col-4" erro={erros.situacao}>
                  {p => (
                    <select {...p} className="select" value={form.situacao} onChange={e => set('situacao', e.target.value as SituacaoMembro)}>
                      {opcoes(ROTULO_SITUACAO).map(([v, r]) => <option key={v} value={v}>{r}</option>)}
                    </select>
                  )}
                </Campo>
                <Campo rotulo="Congregação" obrigatorio={!congregacaoFixa} className="col-8" erro={erros.congregacaoId}>
                  {p => <SeletorCongregacao {...p} rotuloTodas="" valor={form.congregacaoId} onChange={v => set('congregacaoId', v)} />}
                </Campo>
              </>
            )}
            {texto('dataConversao', 'Data de conversão', 'col-4', { type: 'date' })}
            {texto('dataBatismo', 'Data de batismo', 'col-4', { type: 'date' })}
            {texto('dataAdmissao', 'Data de admissão', 'col-4', { type: 'date' })}
            <Campo rotulo="Forma de admissão" className="col-4" erro={erros.formaAdmissao}>
              {p => (
                <select {...p} className="select" value={form.formaAdmissao} onChange={e => set('formaAdmissao', e.target.value as FormaAdmissao)}>
                  <option value="">Não informada</option>
                  {opcoes(ROTULO_FORMA_ADMISSAO).map(([v, r]) => <option key={v} value={v}>{r}</option>)}
                </select>
              )}
            </Campo>
            {texto('igrejaOrigem', 'Igreja de origem', 'col-8', { placeholder: 'Para quem veio por transferência' })}
            {!editando && (
              <>
                <Campo rotulo="Cargo" className="col-4" erro={erros.cargoEclesiasticoId}>
                  {p => (
                    <select {...p} className="select" value={form.cargoEclesiasticoId} onChange={e => set('cargoEclesiasticoId', e.target.value)}>
                      <option value="">Sem cargo</option>
                      {(cargos ?? []).map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
                    </select>
                  )}
                </Campo>
                <div className="col-4 campo-check">
                  <label className="check"><input type="checkbox" checked={form.dizimista} onChange={e => set('dizimista', e.target.checked)} /> É dizimista</label>
                </div>
                {form.dizimista && texto('valorReferencia', 'Valor de referência do dízimo', 'col-4', { inputMode: 'numeric', placeholder: '0,00' }, mascaraMoeda)}
              </>
            )}
          </div>
        </section>

        <section className="form-section">
          <h3>Observações</h3>
          <Campo rotulo="Observações gerais" erro={erros.observacoes} dica="Visível para quem acessa a ficha.">
            {p => <textarea {...p} className="textarea" value={form.observacoes} onChange={e => set('observacoes', e.target.value)} />}
          </Campo>
        </section>

        <div className="form-actions">
          <Botao variante="secondary" onClick={() => navigate(-1)} disabled={salvando}>Cancelar</Botao>
          <Botao type="submit" carregando={salvando} icone={<Save size={16} />}>{editando ? 'Salvar alterações' : 'Cadastrar'}</Botao>
        </div>
      </form>
    </div>
  );
}
