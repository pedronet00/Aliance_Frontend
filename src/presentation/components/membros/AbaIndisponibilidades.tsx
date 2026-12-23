import { CalendarOff, Plus, Trash2 } from 'lucide-react';
import { useCallback, useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { useFetch } from '../../../application/hooks/useFetch';
import type { Id } from '../../../domain/models/common';
import { membroService } from '../../../infrastructure/api/membroService';
import { confirmAction } from '../../../utils/alerts';
import { tratarErro } from '../../../utils/apiErrors';
import { formatarData, hojeIso } from '../../../utils/formatters';
import { Badge } from '../comum/Badge';
import { Botao } from '../comum/Botao';
import { Campo } from '../comum/Campo';
import { Esqueleto } from '../comum/Carregando';
import { EmptyState } from '../comum/EmptyState';
import { ErroCarregamento } from '../comum/ErroCarregamento';

/** Períodos em que a pessoa não pode ser escalada (férias, viagem...). A montagem da escala respeita isso. */
export function AbaIndisponibilidades({ membroId, podeEditar, proprio }: { membroId: Id; podeEditar: boolean; proprio?: boolean }) {
  const carregar = useCallback(() => membroService.indisponibilidades(membroId), [membroId]);
  const { data, erro, recarregar, definirData } = useFetch(carregar);
  const [form, setForm] = useState({ inicio: hojeIso(), fim: hojeIso(), motivo: '' });
  const [erros, setErros] = useState<{ inicio?: string; fim?: string }>({});
  const [salvando, setSalvando] = useState(false);
  const hoje = hojeIso();

  const registrar = async (e: FormEvent) => {
    e.preventDefault();
    const novos: typeof erros = {};
    if (!form.inicio) novos.inicio = 'Informe o início.';
    if (!form.fim) novos.fim = 'Informe o fim.';
    else if (form.inicio && form.fim < form.inicio) novos.fim = 'O fim deve ser igual ou depois do início.';
    setErros(novos);
    if (Object.keys(novos).length) return;
    setSalvando(true);
    try {
      const nova = await membroService.registrarIndisponibilidade(membroId, { inicio: form.inicio, fim: form.fim, motivo: form.motivo.trim() || null });
      definirData(lista => [...(lista ?? []), nova].sort((a, b) => a.inicio.localeCompare(b.inicio)));
      setForm(f => ({ ...f, motivo: '' }));
      toast.success('Indisponibilidade registrada.');
    } catch (err) {
      tratarErro(err, 'Não foi possível registrar.');
    } finally {
      setSalvando(false);
    }
  };

  const remover = async (id: Id) => {
    if (!await confirmAction({ title: 'Remover este período?', text: `${proprio ? 'Você' : 'A pessoa'} volta a poder ser escalado(a) nessas datas.`, confirmText: 'Remover', danger: true })) return;
    try {
      await membroService.removerIndisponibilidade(membroId, id);
      definirData(lista => (lista ?? []).filter(i => i.id !== id));
      toast.success('Período removido.');
    } catch (err) {
      tratarErro(err, 'Não foi possível remover.');
    }
  };

  return (
    <div className="stack">
      {podeEditar && (
        <form className="card card-body stack" onSubmit={registrar} noValidate>
          <div>
            <h3 className="titulo-bloco">{proprio ? 'Quando você não pode servir' : 'Registrar indisponibilidade'}</h3>
            <p className="muted small">{proprio ? 'Nesses dias você não pode ser escalado(a).' : 'Nesses dias a pessoa não pode ser escalada.'} Útil para férias, viagens e compromissos.</p>
          </div>
          <div className="form-grid">
            <Campo rotulo="De" className="col-3" erro={erros.inicio}>
              {p => <input {...p} type="date" className="input" value={form.inicio} onChange={e => setForm(f => ({ ...f, inicio: e.target.value, fim: f.fim < e.target.value ? e.target.value : f.fim }))} />}
            </Campo>
            <Campo rotulo="Até" className="col-3" erro={erros.fim}>
              {p => <input {...p} type="date" className="input" value={form.fim} min={form.inicio} onChange={e => setForm(f => ({ ...f, fim: e.target.value }))} />}
            </Campo>
            <Campo rotulo="Motivo" opcional className="col-6">
              {p => <input {...p} className="input" placeholder="Ex.: férias" value={form.motivo} onChange={e => setForm(f => ({ ...f, motivo: e.target.value }))} />}
            </Campo>
          </div>
          <div className="form-actions"><Botao type="submit" variante="soft" carregando={salvando} icone={<Plus size={16} />}>Registrar período</Botao></div>
        </form>
      )}
      <section className="card">
        <div className="card-header"><h3>Períodos registrados</h3></div>
        {erro ? <ErroCarregamento erro={erro} onTentar={recarregar} compacto />
          : !data ? <Esqueleto linhas={3} />
          : data.length === 0 ? <EmptyState compacto icone={CalendarOff} titulo="Nenhuma indisponibilidade" descricao={`${proprio ? 'Você' : 'A pessoa'} pode ser escalado(a) em qualquer data.`} />
          : (
            <ul className="lista-simples">
              {data.map(i => (
                <li key={i.id}>
                  <div className="lista-simples-principal">
                    <span className="cell-main">{i.inicio === i.fim ? formatarData(i.inicio) : `${formatarData(i.inicio)} a ${formatarData(i.fim)}`}</span>
                    <span className="cell-sub">{i.motivo || 'Sem motivo informado'}</span>
                  </div>
                  {i.fim < hoje ? <Badge>Passado</Badge> : i.inicio <= hoje ? <Badge tom="gold">Agora</Badge> : <Badge tom="brand">Futuro</Badge>}
                  {podeEditar && (
                    <button type="button" className="btn btn-danger-ghost btn-icon btn-sm" onClick={() => remover(i.id)} aria-label="Remover período">
                      <Trash2 size={16} />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
      </section>
    </div>
  );
}
