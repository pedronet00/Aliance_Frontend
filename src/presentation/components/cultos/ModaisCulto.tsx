import { useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { useErrosCampo } from '../../../application/hooks/useErrosCampo';
import type { CultoResponse, CultoVisitanteResponse } from '../../../domain/models/culto';
import type { Sexo } from '../../../domain/models/enums';
import { opcoes, ROTULO_SEXO } from '../../../domain/models/rotulos';
import { cultoService } from '../../../infrastructure/api/cultoService';
import { hojeIso } from '../../../utils/formatters';
import { mascaraTelefone } from '../../../utils/masks';
import { Botao } from '../comum/Botao';
import { BuscaMembro, type MembroSelecionado } from '../comum/BuscaMembro';
import { Campo } from '../comum/Campo';
import { Modal } from '../comum/Modal';

interface BaseProps { culto: CultoResponse; onFechar: () => void; }

function Rodape({ form, salvando, onFechar, rotulo = 'Salvar' }: { form: string; salvando: boolean; onFechar: () => void; rotulo?: string }) {
  return <><Botao variante="secondary" onClick={onFechar} disabled={salvando}>Cancelar</Botao><Botao type="submit" form={form} carregando={salvando}>{rotulo}</Botao></>;
}

/** Pregador (membro ou convidado) e dirigente. */
export function ResponsaveisModal({ culto, onFechar, onSalvo }: BaseProps & { onSalvo: (c: CultoResponse) => void }) {
  const [convidado, setConvidado] = useState(!!culto.pregadorConvidado);
  const [pregador, setPregador] = useState<MembroSelecionado | null>(culto.pregadorId ? { id: culto.pregadorId, nome: culto.pregadorNome ?? '' } : null);
  const [nomeConvidado, setNomeConvidado] = useState(culto.pregadorConvidado ?? '');
  const [dirigente, setDirigente] = useState<MembroSelecionado | null>(culto.dirigenteId ? { id: culto.dirigenteId, nome: culto.dirigenteNome ?? '' } : null);
  const [salvando, setSalvando] = useState(false);
  const { erros, tratar } = useErrosCampo();

  const salvar = async (e: FormEvent) => {
    e.preventDefault();
    setSalvando(true);
    try {
      onSalvo(await cultoService.definirResponsaveis(culto.id, {
        pregadorId: convidado ? null : pregador?.id ?? null,
        pregadorConvidado: convidado ? nomeConvidado.trim() || null : null,
        dirigenteId: dirigente?.id ?? null,
      }));
      toast.success('Responsáveis definidos.');
    } catch (err) {
      tratar(err, 'Não foi possível salvar.');
      setSalvando(false);
    }
  };

  return (
    <Modal aberto titulo="Responsáveis pelo culto" onFechar={onFechar} bloqueado={salvando} tamanho="sm" rodape={<Rodape form="form-resp" salvando={salvando} onFechar={onFechar} />}>
      <form id="form-resp" className="stack" onSubmit={salvar} noValidate>
        <fieldset className="stack" style={{ border: 0, padding: 0, margin: 0, gap: 10 }}>
          <legend className="field-label" style={{ marginBottom: 8 }}>Pregador</legend>
          <div className="row" style={{ gap: 16 }}>
            <label className="check"><input type="radio" name="tipo-pregador" checked={!convidado} onChange={() => setConvidado(false)} /> Membro da igreja</label>
            <label className="check"><input type="radio" name="tipo-pregador" checked={convidado} onChange={() => setConvidado(true)} /> Convidado</label>
          </div>
          {convidado ? (
            <Campo rotulo="Nome do convidado" erro={erros.pregadorConvidado}>
              {p => <input {...p} className="input" maxLength={150} placeholder="Ex.: Pr. Antônio (IB Central)" value={nomeConvidado} onChange={e => setNomeConvidado(e.target.value)} />}
            </Campo>
          ) : (
            <Campo rotulo="Membro" erro={erros.pregadorId}>
              {p => <BuscaMembro {...p} valor={pregador} onChange={setPregador} placeholder="Buscar membro ativo…" />}
            </Campo>
          )}
        </fieldset>
        <Campo rotulo="Dirigente" erro={erros.dirigenteId} dica="Quem conduz a liturgia.">
          {p => <BuscaMembro {...p} valor={dirigente} onChange={setDirigente} placeholder="Buscar membro ativo…" />}
        </Campo>
      </form>
    </Modal>
  );
}

const numeroOuNull = (v: string) => (v.trim() === '' ? null : Number(v));

/** Registro do culto realizado: público, decisões e observações. */
export function RealizacaoModal({ culto, onFechar, onSalvo }: BaseProps & { onSalvo: (c: CultoResponse) => void }) {
  const [form, setForm] = useState({
    adultos: culto.publicoAdultos?.toString() ?? '',
    criancas: culto.publicoCriancas?.toString() ?? '',
    decisoes: culto.decisoes?.toString() ?? '',
    observacoes: culto.observacoes ?? '',
  });
  const [salvando, setSalvando] = useState(false);
  const { erros, tratar } = useErrosCampo();
  const set = (k: keyof typeof form, v: string) => setForm(f => ({ ...f, [k]: k === 'observacoes' ? v : v.replace(/\D/g, '').slice(0, 6) }));
  const total = (numeroOuNull(form.adultos) ?? 0) + (numeroOuNull(form.criancas) ?? 0);

  const salvar = async (e: FormEvent) => {
    e.preventDefault();
    setSalvando(true);
    try {
      onSalvo(await cultoService.registrarRealizacao(culto.id, {
        publicoAdultos: numeroOuNull(form.adultos), publicoCriancas: numeroOuNull(form.criancas),
        decisoes: numeroOuNull(form.decisoes), observacoes: form.observacoes.trim() || null,
      }));
      toast.success(culto.status === 'Realizado' ? 'Registro atualizado.' : 'Culto marcado como realizado.');
    } catch (err) {
      tratar(err, 'Não foi possível registrar.');
      setSalvando(false);
    }
  };

  return (
    <Modal aberto titulo={culto.status === 'Realizado' ? 'Editar registro do culto' : 'Registrar culto realizado'} onFechar={onFechar} bloqueado={salvando} tamanho="sm"
      descricao="Os números entram nos relatórios de frequência. Deixe em branco o que não foi contado."
      rodape={<Rodape form="form-realizacao" salvando={salvando} onFechar={onFechar} rotulo="Registrar" />}>
      <form id="form-realizacao" className="form-grid" onSubmit={salvar} noValidate>
        <Campo rotulo="Adultos" className="col-4" erro={erros.publicoAdultos}>
          {p => <input {...p} className="input" inputMode="numeric" value={form.adultos} onChange={e => set('adultos', e.target.value)} data-autofocus />}
        </Campo>
        <Campo rotulo="Crianças" className="col-4" erro={erros.publicoCriancas}>
          {p => <input {...p} className="input" inputMode="numeric" value={form.criancas} onChange={e => set('criancas', e.target.value)} />}
        </Campo>
        <Campo rotulo="Decisões" className="col-4" erro={erros.decisoes} dica="Conversões, reconciliações.">
          {p => <input {...p} className="input" inputMode="numeric" value={form.decisoes} onChange={e => set('decisoes', e.target.value)} />}
        </Campo>
        <p className="col-12 small muted" aria-live="polite">Público total: <strong>{total}</strong></p>
        <Campo rotulo="Observações" opcional className="col-12" erro={erros.observacoes}>
          {p => <textarea {...p} className="textarea" rows={3} maxLength={4000} value={form.observacoes} onChange={e => set('observacoes', e.target.value)} />}
        </Campo>
      </form>
    </Modal>
  );
}

/** Registro rápido de visitante presente no culto. */
export function VisitanteModal({ culto, onFechar, onSalvo }: BaseProps & { onSalvo: (v: CultoVisitanteResponse) => void }) {
  const [form, setForm] = useState({ nome: '', telefone: '', email: '', comoConheceu: '', observacao: '' });
  const [salvando, setSalvando] = useState(false);
  const { erros, setErros, limpar, tratar } = useErrosCampo();
  const set = (k: keyof typeof form, v: string) => { setForm(f => ({ ...f, [k]: v })); limpar(k); };

  const salvar = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.nome.trim()) { setErros({ nome: 'Informe o nome.' }); return; }
    setSalvando(true);
    try {
      onSalvo(await cultoService.registrarVisitante(culto.id, {
        nome: form.nome.trim(), telefone: form.telefone || null, email: form.email.trim() || null,
        comoConheceu: form.comoConheceu.trim() || null, observacao: form.observacao.trim() || null,
      }));
      toast.success('Visitante registrado.');
    } catch (err) {
      tratar(err, 'Não foi possível registrar o visitante.');
      setSalvando(false);
    }
  };

  return (
    <Modal aberto titulo="Registrar visitante" onFechar={onFechar} bloqueado={salvando} tamanho="md"
      descricao="Só o nome é obrigatório. Depois, se a pessoa voltar, dá para cadastrá-la como visitante na membresia."
      rodape={<Rodape form="form-visitante" salvando={salvando} onFechar={onFechar} rotulo="Registrar" />}>
      <form id="form-visitante" className="form-grid" onSubmit={salvar} noValidate>
        <Campo rotulo="Nome" obrigatorio className="col-12" erro={erros.nome}>
          {p => <input {...p} className="input" maxLength={200} value={form.nome} onChange={e => set('nome', e.target.value)} data-autofocus />}
        </Campo>
        <Campo rotulo="Telefone / WhatsApp" opcional className="col-6" erro={erros.telefone}>
          {p => <input {...p} className="input" inputMode="tel" placeholder="(00) 00000-0000" value={form.telefone} onChange={e => set('telefone', mascaraTelefone(e.target.value))} />}
        </Campo>
        <Campo rotulo="E-mail" opcional className="col-6" erro={erros.email}>
          {p => <input {...p} type="email" className="input" value={form.email} onChange={e => set('email', e.target.value)} />}
        </Campo>
        <Campo rotulo="Como conheceu a igreja" opcional className="col-12" erro={erros.comoConheceu}>
          {p => <input {...p} className="input" maxLength={200} placeholder="Ex.: convite de um amigo, Instagram" value={form.comoConheceu} onChange={e => set('comoConheceu', e.target.value)} />}
        </Campo>
        <Campo rotulo="Observação" opcional className="col-12" erro={erros.observacao}>
          {p => <textarea {...p} className="textarea" rows={2} maxLength={500} value={form.observacao} onChange={e => set('observacao', e.target.value)} />}
        </Campo>
      </form>
    </Modal>
  );
}

/** Transforma o visitante do culto em cadastro (situação Visitante) na membresia. */
export function CadastrarVisitanteModal({ culto, visitante, onFechar, onSalvo }: BaseProps & { visitante: CultoVisitanteResponse; onSalvo: (v: CultoVisitanteResponse) => void }) {
  const [sexo, setSexo] = useState<Sexo | ''>('');
  const [nascimento, setNascimento] = useState('');
  const [salvando, setSalvando] = useState(false);
  const { erros, setErros, tratar } = useErrosCampo();

  const salvar = async (e: FormEvent) => {
    e.preventDefault();
    if (!sexo) { setErros({ sexo: 'Informe o sexo.' }); return; }
    setSalvando(true);
    try {
      onSalvo(await cultoService.cadastrarVisitante(culto.id, visitante.id, { sexo, dataNascimento: nascimento || null }));
      toast.success(`${visitante.nome} agora está na membresia como visitante.`);
    } catch (err) {
      tratar(err, 'Não foi possível cadastrar.');
      setSalvando(false);
    }
  };

  return (
    <Modal aberto titulo={`Cadastrar ${visitante.nome}`} onFechar={onFechar} bloqueado={salvando} tamanho="sm"
      descricao="Cria o cadastro na membresia com a situação Visitante, usando nome, telefone e e-mail já informados."
      rodape={<Rodape form="form-cad-visitante" salvando={salvando} onFechar={onFechar} rotulo="Cadastrar" />}>
      <form id="form-cad-visitante" className="form-grid" onSubmit={salvar} noValidate>
        <Campo rotulo="Sexo" obrigatorio className="col-6" erro={erros.sexo}>
          {p => (
            <select {...p} className="select" value={sexo} onChange={e => { setSexo(e.target.value as Sexo); setErros({}); }} data-autofocus>
              <option value="" disabled>Selecione…</option>
              {opcoes(ROTULO_SEXO).map(([v, r]) => <option key={v} value={v}>{r}</option>)}
            </select>
          )}
        </Campo>
        <Campo rotulo="Nascimento" opcional className="col-6" erro={erros.dataNascimento}>
          {p => <input {...p} type="date" className="input" max={hojeIso()} value={nascimento} onChange={e => setNascimento(e.target.value)} />}
        </Campo>
      </form>
    </Modal>
  );
}
