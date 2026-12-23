import { addHours, format } from 'date-fns';
import { useCallback, useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../../../application/contexts/AuthContext';
import { useErrosCampo } from '../../../application/hooks/useErrosCampo';
import { useFetch } from '../../../application/hooks/useFetch';
import type { Id } from '../../../domain/models/common';
import type { CultoResponse } from '../../../domain/models/culto';
import { cultoService, localService, tipoCultoService } from '../../../infrastructure/api/cultoService';
import { hojeIso, lerDataLocal } from '../../../utils/formatters';
import { Botao } from '../comum/Botao';
import { Campo } from '../comum/Campo';
import { Modal } from '../comum/Modal';
import { SeletorCongregacao } from '../comum/SeletorCongregacao';

interface Props {
  culto?: CultoResponse | null;
  /** Data sugerida ao criar (ex.: dia clicado na agenda). */
  dataInicial?: string;
  onFechar: () => void;
  onSalvo: (c: CultoResponse) => void;
}

/** Cria ou edita um culto avulso. Horários em Brasília, enviados sem fuso. */
export function CultoFormModal({ culto, dataInicial, onFechar, onSalvo }: Props) {
  const { congregacaoFixa } = useAuth();
  const inicio = culto ? lerDataLocal(culto.inicio)! : null;
  const fim = culto ? lerDataLocal(culto.fim)! : null;
  const [form, setForm] = useState({
    congregacaoId: (culto?.congregacaoId ?? '') as Id | '',
    tipoCultoId: culto?.tipoCultoId ?? '',
    localId: culto?.localId ?? '',
    data: inicio ? format(inicio, 'yyyy-MM-dd') : dataInicial ?? hojeIso(),
    horaInicio: inicio ? format(inicio, 'HH:mm') : '19:00',
    dataFim: fim ? format(fim, 'yyyy-MM-dd') : '',
    horaFim: fim ? format(fim, 'HH:mm') : '21:00',
    titulo: culto?.titulo ?? '',
    tema: culto?.tema ?? '',
    textoBase: culto?.textoBase ?? '',
  });
  const [salvando, setSalvando] = useState(false);
  const { erros, setErros, limpar, tratar } = useErrosCampo();
  const set = (k: keyof typeof form, v: string) => { setForm(f => ({ ...f, [k]: v })); limpar(k); };

  const carregarTipos = useCallback(() => tipoCultoService.listar(), []);
  const { data: tipos } = useFetch(carregarTipos);
  const carregarLocais = useCallback(() => localService.listar({ congregacaoId: form.congregacaoId || undefined }), [form.congregacaoId]);
  const { data: locais } = useFetch(congregacaoFixa || form.congregacaoId ? carregarLocais : null);
  // Ao editar, o tipo/local atual pode estar inativo: mantém na lista.
  const opcoesTipo = [...(tipos ?? [])];
  if (culto && !opcoesTipo.some(t => t.id === culto.tipoCultoId)) opcoesTipo.push({ id: culto.tipoCultoId, nome: culto.tipoCulto, cor: culto.cor, ativo: false });
  const opcoesLocal = [...(locais ?? [])].map(l => ({ id: l.id, nome: l.nome }));
  if (culto && culto.congregacaoId === form.congregacaoId && !opcoesLocal.some(l => l.id === culto.localId)) opcoesLocal.push({ id: culto.localId, nome: culto.local });

  // Término: mesmo dia, salvo se passar da meia-noite (hora fim menor que a de início).
  const dataFim = form.dataFim || (form.horaFim && form.horaFim <= form.horaInicio && form.data
    ? format(addHours(new Date(`${form.data}T00:00:00`), 24), 'yyyy-MM-dd') : form.data);

  // Mudar o horário de um culto com escala publicada dispara e-mail e zera as confirmações.
  const avisaEquipe = culto?.status === 'Agendado' && culto.escalas.some(e => e.status === 'Publicada')
    && form.data >= hojeIso() && `${form.data}T${form.horaInicio}` !== culto.inicio.slice(0, 16);

  const salvar = async (e: FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!congregacaoFixa && !form.congregacaoId) er.congregacaoId = 'Escolha a congregação.';
    if (!form.tipoCultoId) er.tipoCultoId = 'Escolha o tipo de culto.';
    if (!form.localId) er.localId = 'Escolha o local.';
    if (!form.data) er.inicio = 'Informe a data.';
    if (!form.horaInicio) er.inicio = 'Informe o horário de início.';
    if (!form.horaFim) er.fim = 'Informe o horário de término.';
    setErros(er);
    if (Object.keys(er).length) return;
    setSalvando(true);
    try {
      const dados = {
        congregacaoId: congregacaoFixa ? null : form.congregacaoId || null,
        tipoCultoId: form.tipoCultoId,
        localId: form.localId,
        inicio: `${form.data}T${form.horaInicio}:00`,
        fim: `${dataFim}T${form.horaFim}:00`,
        titulo: form.titulo.trim() || null,
        tema: form.tema.trim() || null,
        textoBase: form.textoBase.trim() || null,
      };
      const salvo = culto ? await cultoService.atualizar(culto.id, dados) : await cultoService.criar(dados);
      toast.success(!culto ? 'Culto agendado.' : avisaEquipe ? 'Culto atualizado. Confira nas escalas se todos receberam o aviso.' : 'Culto atualizado.');
      onSalvo(salvo);
    } catch (err) {
      tratar(err, 'Não foi possível salvar o culto.');
      setSalvando(false);
    }
  };

  return (
    <Modal aberto titulo={culto ? 'Editar culto' : 'Agendar culto'} onFechar={onFechar} bloqueado={salvando} tamanho="md"
      descricao={culto ? undefined : 'Para cultos que se repetem toda semana, use as programações e gere a agenda de uma vez.'}
      rodape={<><Botao variante="secondary" onClick={onFechar} disabled={salvando}>Cancelar</Botao><Botao type="submit" form="form-culto" carregando={salvando}>Salvar</Botao></>}>
      <form id="form-culto" className="form-grid" onSubmit={salvar} noValidate>
        {!congregacaoFixa && (
          <Campo rotulo="Congregação" obrigatorio className="col-12" erro={erros.congregacaoId}>
            {p => <SeletorCongregacao {...p} valor={form.congregacaoId} rotuloTodas="" onChange={v => { setForm(f => ({ ...f, congregacaoId: v, localId: '' })); limpar('congregacaoId'); }} />}
          </Campo>
        )}
        <Campo rotulo="Tipo de culto" obrigatorio className="col-6" erro={erros.tipoCultoId}>
          {p => (
            <select {...p} className="select" value={form.tipoCultoId} onChange={e => set('tipoCultoId', e.target.value)} data-autofocus>
              <option value="" disabled>Selecione…</option>
              {opcoesTipo.map(t => <option key={t.id} value={t.id}>{t.nome}{t.ativo ? '' : ' (inativo)'}</option>)}
            </select>
          )}
        </Campo>
        <Campo rotulo="Local" obrigatorio className="col-6" erro={erros.localId} dica={!congregacaoFixa && !form.congregacaoId ? 'Escolha a congregação primeiro.' : locais && locais.length === 0 ? 'Nenhum local nesta congregação. Cadastre em Configurações.' : undefined}>
          {p => (
            <select {...p} className="select" value={form.localId} onChange={e => set('localId', e.target.value)} disabled={!opcoesLocal.length}>
              <option value="" disabled>Selecione…</option>
              {opcoesLocal.map(l => <option key={l.id} value={l.id}>{l.nome}</option>)}
            </select>
          )}
        </Campo>
        <Campo rotulo="Data" obrigatorio className="col-4" erro={erros.inicio}>
          {p => <input {...p} type="date" className="input" value={form.data} onChange={e => set('data', e.target.value)} />}
        </Campo>
        <Campo rotulo="Início" obrigatorio className="col-4">
          {p => <input {...p} type="time" className="input" value={form.horaInicio} onChange={e => set('horaInicio', e.target.value)} />}
        </Campo>
        <Campo rotulo="Término" obrigatorio className="col-4" erro={erros.fim} dica={dataFim !== form.data ? 'Termina no dia seguinte.' : undefined}>
          {p => <input {...p} type="time" className="input" value={form.horaFim} onChange={e => { setForm(f => ({ ...f, horaFim: e.target.value, dataFim: '' })); limpar('fim'); }} />}
        </Campo>
        {avisaEquipe && <div className="alert alert-gold col-12" role="status"><div>Este culto tem escala publicada. Ao salvar, a equipe recebe um e-mail com o novo horário e precisa confirmar de novo.</div></div>}
        <Campo rotulo="Título" opcional className="col-12" erro={erros.titulo} dica="Em branco, aparece o nome do tipo de culto.">
          {p => <input {...p} className="input" maxLength={150} placeholder="Ex.: Culto de Santa Ceia" value={form.titulo} onChange={e => set('titulo', e.target.value)} />}
        </Campo>
        <Campo rotulo="Tema" opcional className="col-6" erro={erros.tema}>
          {p => <input {...p} className="input" maxLength={200} value={form.tema} onChange={e => set('tema', e.target.value)} />}
        </Campo>
        <Campo rotulo="Texto base" opcional className="col-6" erro={erros.textoBase}>
          {p => <input {...p} className="input" maxLength={200} placeholder="Ex.: João 3.16" value={form.textoBase} onChange={e => set('textoBase', e.target.value)} />}
        </Campo>
      </form>
    </Modal>
  );
}
