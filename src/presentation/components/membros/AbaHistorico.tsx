import { History, MessageSquarePlus } from 'lucide-react';
import { useCallback, useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { useFetch } from '../../../application/hooks/useFetch';
import type { Id } from '../../../domain/models/common';
import { ROTULO_EVENTO_MEMBRO } from '../../../domain/models/rotulos';
import { membroService } from '../../../infrastructure/api/membroService';
import { tratarErro } from '../../../utils/apiErrors';
import { formatarData, formatarDataHoraUtc, hojeIso } from '../../../utils/formatters';
import { Botao } from '../comum/Botao';
import { Campo } from '../comum/Campo';
import { Esqueleto } from '../comum/Carregando';
import { EmptyState } from '../comum/EmptyState';
import { ErroCarregamento } from '../comum/ErroCarregamento';

/** Linha do tempo do membro. Eventos automáticos (status, cargo...) e observações manuais. */
export function AbaHistorico({ membroId, versao }: { membroId: Id; versao: number }) {
  // `versao` muda quando a ficha registra uma ação, para recarregar a linha do tempo.
  const carregar = useCallback(() => { void versao; return membroService.historico(membroId); }, [membroId, versao]);
  const { data, erro, recarregar, definirData } = useFetch(carregar);
  const [descricao, setDescricao] = useState('');
  const [data_, setData] = useState(hojeIso());
  const [erroCampo, setErroCampo] = useState<string>();
  const [salvando, setSalvando] = useState(false);

  const registrar = async (e: FormEvent) => {
    e.preventDefault();
    if (!descricao.trim()) return setErroCampo('Escreva a observação.');
    setSalvando(true);
    try {
      const evento = await membroService.registrarObservacao(membroId, { descricao: descricao.trim(), data: data_ || null });
      definirData(lista => [evento, ...(lista ?? [])].sort((a, b) => b.data.localeCompare(a.data) || b.registradoEm.localeCompare(a.registradoEm)));
      setDescricao('');
      toast.success('Observação registrada.');
    } catch (err) {
      tratarErro(err, 'Não foi possível registrar.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="stack">
      <form className="card card-body stack" onSubmit={registrar} noValidate>
        <h3 className="titulo-bloco">Registrar observação</h3>
        <div className="form-grid">
          <Campo rotulo="Observação" className="col-8" erro={erroCampo} dica="Ex.: visita pastoral, aconselhamento, pedido de oração.">
            {p => <textarea {...p} className="textarea" rows={2} value={descricao} onChange={e => { setDescricao(e.target.value); setErroCampo(undefined); }} />}
          </Campo>
          <Campo rotulo="Data" className="col-4">
            {p => <input {...p} type="date" className="input" value={data_} max={hojeIso()} onChange={e => setData(e.target.value)} />}
          </Campo>
        </div>
        <div className="form-actions"><Botao type="submit" variante="soft" carregando={salvando} icone={<MessageSquarePlus size={16} />}>Registrar</Botao></div>
      </form>

      <section className="card">
        <div className="card-header"><h3>Linha do tempo</h3></div>
        {erro ? <ErroCarregamento erro={erro} onTentar={recarregar} compacto />
          : !data ? <Esqueleto linhas={4} />
          : data.length === 0 ? <EmptyState compacto icone={History} titulo="Nada registrado ainda" />
          : (
            <ol className="linha-tempo">
              {data.map(ev => (
                <li key={ev.id} className={`evento evento-${ev.tipo}`}>
                  <span className="evento-marcador" aria-hidden="true" />
                  <div className="evento-conteudo">
                    <div className="evento-topo">
                      <span className="evento-tipo">{ROTULO_EVENTO_MEMBRO[ev.tipo]}</span>
                      <time className="evento-data" dateTime={ev.data}>{formatarData(ev.data)}</time>
                    </div>
                    <p className="texto-livre">{ev.descricao}</p>
                    <span className="cell-sub">Registrado em {formatarDataHoraUtc(ev.registradoEm)}</span>
                  </div>
                </li>
              ))}
            </ol>
          )}
      </section>
    </div>
  );
}
