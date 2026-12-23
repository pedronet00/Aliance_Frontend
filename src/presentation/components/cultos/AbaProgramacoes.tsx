import { CalendarRange, Pencil, Plus, Power, Sparkles } from 'lucide-react';
import { useCallback, useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../../../application/contexts/AuthContext';
import { useErrosCampo } from '../../../application/hooks/useErrosCampo';
import { useFetch } from '../../../application/hooks/useFetch';
import type { Id } from '../../../domain/models/common';
import type { ProgramacaoResponse } from '../../../domain/models/culto';
import type { DiaSemana } from '../../../domain/models/enums';
import { DIAS_SEMANA, ROTULO_DIA_SEMANA } from '../../../domain/models/rotulos';
import { localService, programacaoService, tipoCultoService } from '../../../infrastructure/api/cultoService';
import { confirmAction } from '../../../utils/alerts';
import { tratarErro } from '../../../utils/apiErrors';
import { formatarHoraSimples } from '../../../utils/formatters';
import { Badge } from '../comum/Badge';
import { Botao } from '../comum/Botao';
import { Campo } from '../comum/Campo';
import { Esqueleto } from '../comum/Carregando';
import { EmptyState } from '../comum/EmptyState';
import { ErroCarregamento } from '../comum/ErroCarregamento';
import { Modal } from '../comum/Modal';
import { SeletorCongregacao } from '../comum/SeletorCongregacao';
import { GerarCultosModal } from './GerarCultosModal';

const duracaoTexto = (min: number) => (min % 60 === 0 ? `${min / 60}h` : min > 60 ? `${Math.floor(min / 60)}h${String(min % 60).padStart(2, '0')}` : `${min} min`);

export function AbaProgramacoes() {
  const { congregacaoFixa } = useAuth();
  const [inativas, setInativas] = useState(false);
  const carregar = useCallback(() => programacaoService.listar({ incluirInativas: inativas }), [inativas]);
  const { data, erro, recarregar } = useFetch(carregar);
  const [editando, setEditando] = useState<ProgramacaoResponse | 'nova' | null>(null);
  const [gerar, setGerar] = useState(false);

  const alternar = async (p: ProgramacaoResponse) => {
    if (p.ativa && !await confirmAction({ title: 'Desativar esta programação?', text: 'Cultos já gerados continuam na agenda. Ela só deixa de gerar novos.', confirmText: 'Desativar', danger: true })) return;
    try { await programacaoService.alterarStatus(p.id, !p.ativa); toast.success(p.ativa ? 'Programação desativada.' : 'Programação reativada.'); recarregar(); } catch (err) { tratarErro(err, 'Não foi possível alterar.'); }
  };

  const ordem = (d: DiaSemana) => DIAS_SEMANA.indexOf(d);
  const lista = [...(data ?? [])].sort((a, b) => ordem(a.diaSemana) - ordem(b.diaSemana) || a.horaInicio.localeCompare(b.horaInicio));

  return (
    <section className="card">
      <div className="card-header">
        <label className="check small"><input type="checkbox" checked={inativas} onChange={e => setInativas(e.target.checked)} /> Mostrar desativadas</label>
        <div className="row" style={{ gap: 8 }}>
          {lista.some(p => p.ativa) && <Botao variante="secondary" tamanho="sm" icone={<Sparkles size={15} />} onClick={() => setGerar(true)}>Gerar agenda</Botao>}
          <Botao tamanho="sm" icone={<Plus size={15} />} onClick={() => setEditando('nova')}>Nova programação</Botao>
        </div>
      </div>
      {erro ? <ErroCarregamento erro={erro} onTentar={recarregar} />
        : !data ? <Esqueleto linhas={4} />
        : lista.length === 0 ? <EmptyState icone={CalendarRange} titulo="Nenhuma programação semanal" descricao="Cadastre os cultos fixos (ex.: domingo 19h, quarta 20h) para gerar a agenda de uma vez." />
        : (
          <div className="table-wrap">
            <table className="table tabela-cartoes">
              <thead><tr><th>Dia e hora</th><th>Culto</th><th>Local</th>{!congregacaoFixa && <th>Congregação</th>}<th>Situação</th><th className="acoes-col"><span className="sr-only">Ações</span></th></tr></thead>
              <tbody>
                {lista.map(p => (
                  <tr key={p.id}>
                    <td data-rotulo="Dia e hora"><span className="cell-main">{ROTULO_DIA_SEMANA[p.diaSemana]}, {formatarHoraSimples(p.horaInicio)}</span></td>
                    <td data-rotulo="Culto"><div><span>{p.titulo || p.tipoCulto}</span><div className="cell-sub">{p.titulo ? `${p.tipoCulto} · ` : ''}{duracaoTexto(p.duracaoMinutos)}</div></div></td>
                    <td data-rotulo="Local">{p.local}</td>
                    {!congregacaoFixa && <td data-rotulo="Congregação">{p.congregacaoNome}</td>}
                    <td data-rotulo="Situação"><span>{p.ativa ? <Badge tom="success" ponto>Ativa</Badge> : <Badge ponto>Desativada</Badge>}</span></td>
                    <td className="acoes-col">
                      <Botao variante="ghost" tamanho="sm" icone={<Pencil size={14} />} onClick={() => setEditando(p)}>Editar</Botao>
                      <Botao variante={p.ativa ? 'danger-ghost' : 'ghost'} tamanho="sm" icone={<Power size={14} />} onClick={() => alternar(p)}>{p.ativa ? 'Desativar' : 'Reativar'}</Botao>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      {editando && <ModalProgramacao programacao={editando === 'nova' ? null : editando} onFechar={() => setEditando(null)} onSalvo={() => { setEditando(null); recarregar(); }} />}
      {gerar && <GerarCultosModal onFechar={() => setGerar(false)} onGerado={() => undefined} />}
    </section>
  );
}

function ModalProgramacao({ programacao: p, onFechar, onSalvo }: { programacao: ProgramacaoResponse | null; onFechar: () => void; onSalvo: () => void }) {
  const { congregacaoFixa } = useAuth();
  const [form, setForm] = useState({
    congregacaoId: (p?.congregacaoId ?? '') as Id | '',
    tipoCultoId: p?.tipoCultoId ?? '',
    localId: p?.localId ?? '',
    diaSemana: (p?.diaSemana ?? 'Sunday') as DiaSemana,
    horaInicio: p ? formatarHoraSimples(p.horaInicio) : '19:00',
    duracao: String(p?.duracaoMinutos ?? 120),
    titulo: p?.titulo ?? '',
  });
  const [salvando, setSalvando] = useState(false);
  const { erros, setErros, limpar, tratar } = useErrosCampo();
  const set = (k: keyof typeof form, v: string) => { setForm(f => ({ ...f, [k]: v })); limpar(k); };
  const carregarTipos = useCallback(() => tipoCultoService.listar(), []);
  const { data: tipos } = useFetch(carregarTipos);
  const carregarLocais = useCallback(() => localService.listar({ congregacaoId: form.congregacaoId || undefined }), [form.congregacaoId]);
  const { data: locais } = useFetch(congregacaoFixa || form.congregacaoId ? carregarLocais : null);

  const salvar = async (e: FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!congregacaoFixa && !form.congregacaoId) er.congregacaoId = 'Escolha a congregação.';
    if (!form.tipoCultoId) er.tipoCultoId = 'Escolha o tipo de culto.';
    if (!form.localId) er.localId = 'Escolha o local.';
    if (!form.horaInicio) er.horaInicio = 'Informe o horário.';
    const dur = Number(form.duracao);
    if (!dur || dur < 15 || dur > 720) er.duracaoMinutos = 'Entre 15 minutos e 12 horas.';
    setErros(er);
    if (Object.keys(er).length) return;
    setSalvando(true);
    try {
      const dados = {
        congregacaoId: congregacaoFixa ? null : form.congregacaoId || null, tipoCultoId: form.tipoCultoId, localId: form.localId,
        diaSemana: form.diaSemana, horaInicio: `${form.horaInicio}:00`, duracaoMinutos: dur, titulo: form.titulo.trim() || null,
      };
      if (p) await programacaoService.atualizar(p.id, dados); else await programacaoService.criar(dados);
      toast.success(p ? 'Programação atualizada.' : 'Programação cadastrada.');
      onSalvo();
    } catch (err) { tratar(err, 'Não foi possível salvar.'); setSalvando(false); }
  };

  return (
    <Modal aberto titulo={p ? 'Editar programação' : 'Nova programação semanal'} onFechar={onFechar} bloqueado={salvando} tamanho="md"
      descricao={p ? 'Alterações valem para os próximos cultos gerados; os que já estão na agenda não mudam.' : undefined}
      rodape={<><Botao variante="secondary" onClick={onFechar} disabled={salvando}>Cancelar</Botao><Botao type="submit" form="form-prog" carregando={salvando}>Salvar</Botao></>}>
      <form id="form-prog" className="form-grid" onSubmit={salvar} noValidate>
        {!congregacaoFixa && (
          <Campo rotulo="Congregação" obrigatorio className="col-12" erro={erros.congregacaoId}>
            {pp => <SeletorCongregacao {...pp} valor={form.congregacaoId} rotuloTodas="" onChange={v => { setForm(f => ({ ...f, congregacaoId: v, localId: '' })); limpar('congregacaoId'); }} />}
          </Campo>
        )}
        <Campo rotulo="Dia da semana" obrigatorio className="col-4" erro={erros.diaSemana}>
          {pp => <select {...pp} className="select" value={form.diaSemana} onChange={e => set('diaSemana', e.target.value)} data-autofocus>{DIAS_SEMANA.map(d => <option key={d} value={d}>{ROTULO_DIA_SEMANA[d]}</option>)}</select>}
        </Campo>
        <Campo rotulo="Horário" obrigatorio className="col-4" erro={erros.horaInicio}>
          {pp => <input {...pp} type="time" className="input" value={form.horaInicio} onChange={e => set('horaInicio', e.target.value)} />}
        </Campo>
        <Campo rotulo="Duração (min)" obrigatorio className="col-4" erro={erros.duracaoMinutos}>
          {pp => <input {...pp} className="input" inputMode="numeric" value={form.duracao} onChange={e => set('duracao', e.target.value.replace(/\D/g, '').slice(0, 3))} />}
        </Campo>
        <Campo rotulo="Tipo de culto" obrigatorio className="col-6" erro={erros.tipoCultoId}>
          {pp => <select {...pp} className="select" value={form.tipoCultoId} onChange={e => set('tipoCultoId', e.target.value)}><option value="" disabled>Selecione…</option>{(tipos ?? []).map(t => <option key={t.id} value={t.id}>{t.nome}</option>)}</select>}
        </Campo>
        <Campo rotulo="Local" obrigatorio className="col-6" erro={erros.localId}>
          {pp => <select {...pp} className="select" value={form.localId} onChange={e => set('localId', e.target.value)} disabled={!locais?.length}><option value="" disabled>Selecione…</option>{(locais ?? []).map(l => <option key={l.id} value={l.id}>{l.nome}</option>)}</select>}
        </Campo>
        <Campo rotulo="Título" opcional className="col-12" erro={erros.titulo} dica="Em branco, os cultos gerados usam o nome do tipo.">
          {pp => <input {...pp} className="input" maxLength={150} value={form.titulo} onChange={e => set('titulo', e.target.value)} />}
        </Campo>
      </form>
    </Modal>
  );
}
