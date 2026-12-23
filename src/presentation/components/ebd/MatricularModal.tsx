import { Search } from 'lucide-react';
import { useCallback, useState } from 'react';
import toast from 'react-hot-toast';
import { useFetch } from '../../../application/hooks/useFetch';
import type { Id } from '../../../domain/models/common';
import type { ClasseResponse } from '../../../domain/models/ebd';
import type { MembroResumoResponse } from '../../../domain/models/membro';
import { ROTULO_SITUACAO } from '../../../domain/models/rotulos';
import { ebdService } from '../../../infrastructure/api/ebdService';
import { membroService } from '../../../infrastructure/api/membroService';
import { tratarErro } from '../../../utils/apiErrors';
import { hojeIso } from '../../../utils/formatters';
import { descreverFaixa } from '../../../utils/ebd';
import { Botao } from '../comum/Botao';
import { Campo } from '../comum/Campo';
import { Esqueleto } from '../comum/Carregando';
import { ErroCarregamento } from '../comum/ErroCarregamento';
import { Modal } from '../comum/Modal';

/** Todos os cadastros ativos da congregação (a API pagina): o filtro por idade precisa da lista inteira. */
async function ativosDaCongregacao(congregacaoId: Id) {
  const todos: MembroResumoResponse[] = [];
  for (let pagina = 1, total = 1; pagina <= total; pagina++) {
    const r = await membroService.listar({ congregacaoId, status: 'Ativo', pagina, tamanhoPagina: 100 });
    todos.push(...r.itens);
    total = r.totalPaginas;
  }
  return todos;
}

const normalizar = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

export function MatricularModal({ classe: c, onFechar, onSalvo }: { classe: ClasseResponse; onFechar: () => void; onSalvo: (c: ClasseResponse) => void }) {
  const temFaixa = c.idadeMinima != null || c.idadeMaxima != null;
  const [busca, setBusca] = useState('');
  const [soFaixa, setSoFaixa] = useState(temFaixa);
  const [marcados, setMarcados] = useState<Set<Id>>(new Set());
  const [data, setData] = useState(hojeIso);
  const [salvando, setSalvando] = useState(false);
  const erroData = !data ? 'Informe a data.' : data > hojeIso() ? 'A data não pode ser futura.' : undefined;
  const carregar = useCallback(() => ativosDaCongregacao(c.congregacaoId), [c.congregacaoId]);
  const { data: cadastros, erro, recarregar } = useFetch(carregar);

  const matriculados = new Set(c.alunos.map(a => a.membroId));
  const naFaixa = (idade: number | null) => idade == null || (idade >= (c.idadeMinima ?? 0) && idade <= (c.idadeMaxima ?? 999));
  const visiveis = (cadastros ?? []).filter(m => !matriculados.has(m.id) && (!soFaixa || naFaixa(m.idade)) && normalizar(m.nome).includes(normalizar(busca.trim())));
  const todosMarcados = visiveis.length > 0 && visiveis.every(m => marcados.has(m.id));
  const marcar = (ids: Id[], sim: boolean) => setMarcados(s => { const n = new Set(s); ids.forEach(i => (sim ? n.add(i) : n.delete(i))); return n; });

  const salvar = async () => {
    setSalvando(true);
    try {
      const salva = await ebdService.matricular(c.id, [...marcados], data);
      toast.success(marcados.size === 1 ? 'Aluno(a) matriculado(a).' : `${marcados.size} alunos matriculados.`);
      onSalvo(salva);
    } catch (err) { tratarErro(err, 'Não foi possível matricular.'); setSalvando(false); }
  };

  return (
    <Modal aberto titulo="Matricular alunos" descricao={`${c.nome} · cadastros ativos de ${c.congregacao}`} onFechar={onFechar} bloqueado={salvando}
      rodape={<><Botao variante="secondary" onClick={onFechar} disabled={salvando}>Cancelar</Botao><Botao onClick={salvar} carregando={salvando} disabled={!marcados.size || !!erroData}>Matricular{marcados.size ? ` (${marcados.size})` : ''}</Botao></>}>
      <div className="stack" style={{ gap: 12 }}>
        <Campo rotulo="Matriculados desde" erro={erroData} dica="As aulas a partir desta data contam na frequência.">{p => <input {...p} type="date" className="input" max={hojeIso()} value={data} onChange={e => setData(e.target.value)} />}</Campo>
        <div className="input-group"><Search size={16} aria-hidden="true" /><input type="search" className="input" aria-label="Buscar pelo nome" placeholder="Buscar pelo nome" value={busca} onChange={e => setBusca(e.target.value)} data-autofocus /></div>
        {temFaixa && <label className="check small"><input type="checkbox" checked={soFaixa} onChange={e => setSoFaixa(e.target.checked)} /> Só a faixa da classe ({descreverFaixa(c.idadeMinima, c.idadeMaxima).toLowerCase()}) e quem não tem data de nascimento</label>}
        {erro ? <ErroCarregamento erro={erro} onTentar={recarregar} compacto />
          : !cadastros ? <Esqueleto linhas={5} />
          : visiveis.length === 0 ? <p className="muted">Ninguém para matricular com esses filtros.</p>
          : (
            <>
              <label className="check small"><input type="checkbox" checked={todosMarcados} onChange={e => marcar(visiveis.map(m => m.id), e.target.checked)} /> Marcar todos da lista ({visiveis.length})</label>
              <ul className="matricula-lista">
                {visiveis.map(m => (
                  <li key={m.id}>
                    <label className="check"><input type="checkbox" checked={marcados.has(m.id)} onChange={e => marcar([m.id], e.target.checked)} />
                      <span>{m.nome}<br /><span className="cell-sub">{ROTULO_SITUACAO[m.situacao]} · {m.idade != null ? `${m.idade} anos` : 'idade não informada'}</span></span>
                    </label>
                  </li>
                ))}
              </ul>
            </>
          )}
      </div>
    </Modal>
  );
}
