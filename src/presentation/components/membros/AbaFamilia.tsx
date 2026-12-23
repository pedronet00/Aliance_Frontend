import { Plus, Trash2, UsersRound } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import type { Parentesco } from '../../../domain/models/enums';
import type { FamiliarResponse, MembroResponse } from '../../../domain/models/membro';
import { opcoes, ROTULO_PARENTESCO } from '../../../domain/models/rotulos';
import { membroService } from '../../../infrastructure/api/membroService';
import { confirmAction } from '../../../utils/alerts';
import { tratarErro } from '../../../utils/apiErrors';
import { Botao } from '../comum/Botao';
import { BuscaMembro, type MembroSelecionado } from '../comum/BuscaMembro';
import { Campo } from '../comum/Campo';
import { EmptyState } from '../comum/EmptyState';
import { Modal } from '../comum/Modal';
import { BadgeSituacao } from './BadgesMembro';

interface Props {
  membro: MembroResponse;
  podeEditar: boolean;
  onAlterada: (familia: FamiliarResponse[]) => void;
}

/** Vínculos familiares. A API grava o vínculo recíproco (se Maria é mãe de Lucas, Lucas aparece como filho de Maria). */
export function AbaFamilia({ membro, podeEditar, onAlterada }: Props) {
  const [aberto, setAberto] = useState(false);
  const [parente, setParente] = useState<MembroSelecionado | null>(null);
  const [parentesco, setParentesco] = useState<Parentesco | ''>('');
  const [erros, setErros] = useState<{ parente?: string; parentesco?: string }>({});
  const [salvando, setSalvando] = useState(false);
  const primeiro = membro.nome.split(' ')[0];

  const fechar = () => { setAberto(false); setParente(null); setParentesco(''); setErros({}); };

  const adicionar = async (e: FormEvent) => {
    e.preventDefault();
    const novos = { parente: parente ? undefined : 'Escolha a pessoa.', parentesco: parentesco ? undefined : 'Escolha o parentesco.' };
    setErros(novos);
    if (!parente || !parentesco) return;
    setSalvando(true);
    try {
      onAlterada(await membroService.adicionarFamiliar(membro.id, { parenteId: parente.id, parentesco }));
      toast.success('Vínculo familiar adicionado.');
      fechar();
    } catch (err) {
      tratarErro(err, 'Não foi possível adicionar o vínculo.');
    } finally {
      setSalvando(false);
    }
  };

  const remover = async (f: FamiliarResponse) => {
    const ok = await confirmAction({ title: `Remover ${f.nome} da família?`, text: 'O vínculo é removido dos dois cadastros.', confirmText: 'Remover', danger: true });
    if (!ok) return;
    try {
      onAlterada(await membroService.removerFamiliar(membro.id, f.membroId));
      toast.success('Vínculo removido.');
    } catch (err) {
      tratarErro(err, 'Não foi possível remover o vínculo.');
    }
  };

  return (
    <section className="card">
      <div className="card-header">
        <h3>Família</h3>
        {podeEditar && <Botao variante="soft" tamanho="sm" icone={<Plus size={15} />} onClick={() => setAberto(true)}>Adicionar familiar</Botao>}
      </div>
      {membro.familia.length === 0 ? (
        <EmptyState compacto icone={UsersRound} titulo="Nenhum familiar vinculado"
          descricao={podeEditar ? 'Vincule cônjuge, filhos e responsáveis que também estão cadastrados. O vínculo aparece nos dois cadastros.' : undefined} />
      ) : (
        <ul className="lista-simples">
          {membro.familia.map(f => (
            <li key={f.membroId}>
              <div className="lista-simples-principal">
                <Link to={`/membros/${f.membroId}`} className="cell-main">{f.nome}</Link>
                <span className="cell-sub">{ROTULO_PARENTESCO[f.parentesco]}{f.idade != null ? ` · ${f.idade} anos` : ''}</span>
              </div>
              <BadgeSituacao situacao={f.situacao} />
              {podeEditar && (
                <button type="button" className="btn btn-danger-ghost btn-icon btn-sm" onClick={() => remover(f)} aria-label={`Remover vínculo com ${f.nome}`}>
                  <Trash2 size={16} />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      <Modal
        aberto={aberto} onFechar={fechar} bloqueado={salvando} tamanho="sm" titulo="Adicionar familiar"
        descricao={`A pessoa precisa estar cadastrada. Diga o que ela é de ${primeiro}.`}
        rodape={<>
          <Botao variante="secondary" onClick={fechar} disabled={salvando}>Cancelar</Botao>
          <Botao type="submit" form="form-familia" carregando={salvando}>Adicionar</Botao>
        </>}
      >
        <form id="form-familia" className="stack" onSubmit={adicionar} noValidate>
          <Campo rotulo="Pessoa" erro={erros.parente}>
            {p => <BuscaMembro {...p} valor={parente} onChange={m => { setParente(m); setErros(x => ({ ...x, parente: undefined })); }} excluir={[membro.id, ...membro.familia.map(f => f.membroId)]} incluirInativos autoFocus />}
          </Campo>
          <Campo rotulo={`O que ${parente ? parente.nome.split(' ')[0] : 'a pessoa'} é de ${primeiro}?`} erro={erros.parentesco}>
            {p => (
              <select {...p} className="select" value={parentesco} onChange={e => { setParentesco(e.target.value as Parentesco); setErros(x => ({ ...x, parentesco: undefined })); }}>
                <option value="" disabled>Selecione…</option>
                {opcoes(ROTULO_PARENTESCO).map(([v, r]) => <option key={v} value={v}>{r}</option>)}
              </select>
            )}
          </Campo>
        </form>
      </Modal>
    </section>
  );
}
