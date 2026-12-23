import { addDays } from 'date-fns';
import { useCallback, useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { useErrosCampo } from '../../../application/hooks/useErrosCampo';
import { useFetch } from '../../../application/hooks/useFetch';
import { useGestaoMinisterios } from '../../../application/hooks/useGestaoMinisterios';
import type { Id } from '../../../domain/models/common';
import type { EscalaResponse } from '../../../domain/models/ministerio';
import { cultoService } from '../../../infrastructure/api/cultoService';
import { escalaService, ministerioService } from '../../../infrastructure/api/ministerioService';
import { deInputDataHora, formatarDiaCurto, formatarHora, hojeIso, paraDataIso, paraInputDataHora } from '../../../utils/formatters';
import { Botao } from '../comum/Botao';
import { Campo } from '../comum/Campo';
import { Modal } from '../comum/Modal';

/** Até onde a lista de cultos olha para a frente. */
const DIAS_A_FRENTE = 90;

interface Props {
  /** Edição. Sem escala, cria uma nova. */
  escala?: EscalaResponse;
  ministerioId?: Id;
  cultoId?: Id;
  onFechar: () => void;
  onSalvo: (e: EscalaResponse) => void;
}

/** Cria ou edita os dados da escala (culto ou data avulsa). As pessoas são escaladas na tela da escala. */
export function EscalaFormModal({ escala, ministerioId: ministerioInicial, cultoId: cultoInicial, onFechar, onSalvo }: Props) {
  const { podeGerenciar, carregando: carregandoPermissao } = useGestaoMinisterios();
  const [form, setForm] = useState({
    ministerioId: escala?.ministerioId ?? ministerioInicial ?? '',
    avulsa: escala ? !escala.cultoId : false,
    cultoId: escala?.cultoId ?? cultoInicial ?? '',
    inicio: escala && !escala.cultoId ? paraInputDataHora(escala.inicio) : '',
    titulo: escala?.titulo ?? '',
    observacoes: escala?.observacoes ?? '',
  });
  const [salvando, setSalvando] = useState(false);
  const { erros, setErros, limpar, tratar } = useErrosCampo();
  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => { setForm(f => ({ ...f, [k]: v })); limpar(k); };

  const carregarMinisterios = useCallback(() => ministerioService.listar(), []);
  const { data: todos } = useFetch(escala ? null : carregarMinisterios);
  const ministerios = (todos ?? []).filter(m => podeGerenciar(m.id));

  const [periodo] = useState(() => ({ de: hojeIso(), ate: paraDataIso(addDays(new Date(), DIAS_A_FRENTE)) }));
  const carregarCultos = useCallback(() => cultoService.listar({ ...periodo, status: 'Agendado' }), [periodo]);
  const { data: cultos, erro: erroCultos } = useFetch(form.avulsa ? null : carregarCultos);
  const carregarEscalas = useCallback(() => escalaService.listar({ ...periodo, ministerioId: form.ministerioId }), [periodo, form.ministerioId]);
  const { data: escalasDoMinisterio } = useFetch(form.ministerioId && !form.avulsa ? carregarEscalas : null);

  const congregacaoId = ministerios.find(m => m.id === form.ministerioId)?.congregacaoId;
  const opcoesCulto = [...(cultos ?? [])]
    .filter(c => !congregacaoId || c.congregacaoId === congregacaoId)
    .sort((a, b) => a.inicio.localeCompare(b.inicio));
  const comEscala = new Set((escalasDoMinisterio ?? []).filter(e => e.ministerioId === form.ministerioId && e.id !== escala?.id).map(e => e.cultoId));
  const variasCongregacoes = new Set(opcoesCulto.map(c => c.congregacaoId)).size > 1;
  // O culto atual pode estar fora da lista (já passou ou está além do período).
  const cultoForaDaLista = !!escala?.cultoId && !opcoesCulto.some(c => c.id === escala.cultoId);

  const salvar = async (e: FormEvent) => {
    e.preventDefault();
    const novos: Record<string, string> = {};
    if (!form.ministerioId) novos.ministerioId = 'Escolha o ministério.';
    if (form.avulsa) {
      if (!form.inicio) novos.inicio = 'Informe a data e a hora.';
      if (!form.titulo.trim()) novos.titulo = 'Dê um título, como "Ensaio geral".';
    } else if (!form.cultoId) novos.cultoId = 'Escolha o culto.';
    else if (comEscala.has(form.cultoId)) novos.cultoId = 'Este ministério já tem escala para este culto.';
    setErros(novos);
    if (Object.keys(novos).length) return;

    const dados = {
      cultoId: form.avulsa ? null : form.cultoId,
      inicio: form.avulsa ? deInputDataHora(form.inicio) : null,
      titulo: form.avulsa ? form.titulo.trim() : null,
      observacoes: form.observacoes.trim() || null,
    };
    setSalvando(true);
    try {
      const salva = escala
        ? await escalaService.atualizar(escala.id, dados)
        : await escalaService.criar({ ...dados, ministerioId: form.ministerioId, itens: null });
      toast.success(escala ? 'Escala atualizada.' : 'Escala criada. Agora escale as pessoas.');
      onSalvo(salva);
    } catch (err) {
      tratar(err, 'Não foi possível salvar a escala.');
      setSalvando(false);
    }
  };

  return (
    <Modal aberto titulo={escala ? 'Editar escala' : 'Nova escala'} onFechar={onFechar} bloqueado={salvando}
      descricao={escala ? escala.ministerio : 'A escala nasce em rascunho: ninguém é avisado até você publicar.'}
      rodape={<><Botao variante="secondary" onClick={onFechar} disabled={salvando}>Cancelar</Botao><Botao type="submit" form="form-escala" carregando={salvando}>{escala ? 'Salvar' : 'Criar escala'}</Botao></>}>
      <form id="form-escala" className="stack" onSubmit={salvar} noValidate>
        {escala?.status === 'Publicada' && (
          <div className="alert alert-gold"><div>Esta escala já foi publicada. Se mudar a data ou o culto, a equipe recebe um e-mail e todos precisam confirmar de novo.</div></div>
        )}
        {!escala && (
          <Campo rotulo="Ministério" obrigatorio erro={erros.ministerioId}
            dica={todos && !carregandoPermissao && ministerios.length === 0 ? 'Nenhum ministério ativo que você possa gerenciar.' : undefined}>
            {p => (
              <select {...p} className="select" value={form.ministerioId} onChange={e => set('ministerioId', e.target.value)}>
                <option value="" disabled>Selecione…</option>
                {ministerios.map(m => <option key={m.id} value={m.id}>{m.nome}{m.congregacaoNome ? ` (${m.congregacaoNome})` : ''}</option>)}
              </select>
            )}
          </Campo>
        )}
        <fieldset className="escala-tipo">
          <legend className="field-label">Para quando?</legend>
          <label className="check"><input type="radio" name="tipo-escala" checked={!form.avulsa} onChange={() => set('avulsa', false)} /> Um culto da agenda</label>
          <label className="check"><input type="radio" name="tipo-escala" checked={form.avulsa} onChange={() => set('avulsa', true)} /> Outra data (ensaio, evento)</label>
        </fieldset>
        {form.avulsa ? (
          <div className="form-grid">
            <Campo rotulo="Título" obrigatorio className="col-6" erro={erros.titulo}>
              {p => <input {...p} className="input" maxLength={150} placeholder="Ex.: Ensaio geral" value={form.titulo} onChange={e => set('titulo', e.target.value)} />}
            </Campo>
            <Campo rotulo="Data e hora" obrigatorio className="col-6" erro={erros.inicio}>
              {p => <input {...p} type="datetime-local" className="input" value={form.inicio} onChange={e => set('inicio', e.target.value)} />}
            </Campo>
          </div>
        ) : (
          <Campo rotulo="Culto" obrigatorio erro={erros.cultoId ?? (erroCultos ? 'Não foi possível carregar os cultos.' : undefined)}
            dica={cultos && opcoesCulto.length === 0 ? `Nenhum culto agendado nos próximos ${DIAS_A_FRENTE} dias.` : `Cultos agendados nos próximos ${DIAS_A_FRENTE} dias.`}>
            {p => (
              <select {...p} className="select" value={form.cultoId} onChange={e => set('cultoId', e.target.value)}>
                <option value="" disabled>{cultos ? 'Selecione…' : 'Carregando…'}</option>
                {cultoForaDaLista && <option value={escala.cultoId!}>{formatarDiaCurto(escala.inicio)} {formatarHora(escala.inicio)} · {escala.evento}</option>}
                {opcoesCulto.map(c => (
                  <option key={c.id} value={c.id} disabled={comEscala.has(c.id)}>
                    {formatarDiaCurto(c.inicio)} {formatarHora(c.inicio)} · {c.titulo || c.tipoCulto}{variasCongregacoes ? ` · ${c.congregacao}` : ''}{comEscala.has(c.id) ? ' (já tem escala)' : ''}
                  </option>
                ))}
              </select>
            )}
          </Campo>
        )}
        <Campo rotulo="Observações" opcional erro={erros.observacoes} dica="Vão no e-mail para a equipe. Ex.: chegar 1 hora antes, cor da roupa.">
          {p => <textarea {...p} className="textarea" rows={3} maxLength={1000} value={form.observacoes} onChange={e => set('observacoes', e.target.value)} />}
        </Campo>
      </form>
    </Modal>
  );
}
