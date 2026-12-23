import { useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { useErrosCampo } from '../../../application/hooks/useErrosCampo';
import type { Id } from '../../../domain/models/common';
import type { IntegranteResponse, MinisterioResponse } from '../../../domain/models/ministerio';
import { ministerioService } from '../../../infrastructure/api/ministerioService';
import { Botao } from '../comum/Botao';
import { BuscaMembro, type MembroSelecionado } from '../comum/BuscaMembro';
import { Campo } from '../comum/Campo';
import { Modal } from '../comum/Modal';

interface Props {
  ministerio: MinisterioResponse;
  /** Edição. Sem integrante, inclui uma pessoa nova. */
  integrante?: IntegranteResponse;
  /** Só a secretaria e a administração definem os líderes. */
  podeDefinirLider: boolean;
  onFechar: () => void;
  onSalvo: (m: MinisterioResponse) => void;
}

export function IntegranteModal({ ministerio: m, integrante, podeDefinirLider, onFechar, onSalvo }: Props) {
  const [membro, setMembro] = useState<MembroSelecionado | null>(null);
  const [funcaoIds, setFuncaoIds] = useState<Id[]>(integrante?.funcoes.map(f => f.id) ?? (m.funcoes.length === 1 ? [m.funcoes[0].id] : []));
  const [ehLider, setEhLider] = useState(integrante?.ehLider ?? false);
  const [salvando, setSalvando] = useState(false);
  const { erros, setErros, limpar, tratar } = useErrosCampo();

  const alternar = (id: Id) => { setFuncaoIds(l => (l.includes(id) ? l.filter(x => x !== id) : [...l, id])); limpar('funcaoIds'); };

  const salvar = async (e: FormEvent) => {
    e.preventDefault();
    const novos: Record<string, string> = {};
    if (!integrante && !membro) novos.membroId = 'Escolha a pessoa.';
    if (funcaoIds.length === 0) novos.funcaoIds = 'Marque ao menos uma função.';
    setErros(novos);
    if (Object.keys(novos).length) return;
    setSalvando(true);
    try {
      const salvo = integrante
        ? await ministerioService.atualizarIntegrante(m.id, integrante.id, { funcaoIds, ehLider })
        : await ministerioService.adicionarIntegrante(m.id, { membroId: membro!.id, funcaoIds, ehLider });
      toast.success(integrante ? 'Integrante atualizado.' : `${membro!.nome} agora faz parte do ministério.`);
      onSalvo(salvo);
    } catch (err) {
      tratar(err, 'Não foi possível salvar.');
      setSalvando(false);
    }
  };

  return (
    <Modal aberto titulo={integrante ? integrante.nome : 'Incluir integrante'} descricao={m.nome} onFechar={onFechar} bloqueado={salvando} tamanho="sm"
      rodape={<><Botao variante="secondary" onClick={onFechar} disabled={salvando}>Cancelar</Botao><Botao type="submit" form="form-integrante" carregando={salvando}>{integrante ? 'Salvar' : 'Incluir'}</Botao></>}>
      <form id="form-integrante" className="stack" onSubmit={salvar} noValidate>
        {!integrante && (
          <Campo rotulo="Pessoa" obrigatorio erro={erros.membroId} dica={m.congregacaoNome ? `Só pessoas ativas de ${m.congregacaoNome}.` : 'Só cadastros ativos.'}>
            {p => <BuscaMembro {...p} valor={membro} onChange={v => { setMembro(v); limpar('membroId'); }} congregacaoId={m.congregacaoId ?? undefined} excluir={m.integrantes.map(i => i.membroId)} />}
          </Campo>
        )}
        <fieldset className="ministerio-funcoes-campo" aria-describedby={erros.funcaoIds ? 'erro-funcoes' : undefined}>
          <legend className="field-label">Funções que exerce</legend>
          {m.funcoes.map(f => (
            <label key={f.id} className="check"><input type="checkbox" checked={funcaoIds.includes(f.id)} onChange={() => alternar(f.id)} /> {f.nome}</label>
          ))}
          {erros.funcaoIds && <span id="erro-funcoes" className="field-error" role="alert">{erros.funcaoIds}</span>}
        </fieldset>
        <label className="check">
          <input type="checkbox" checked={ehLider} disabled={!podeDefinirLider} onChange={e => setEhLider(e.target.checked)} />
          <span>Lidera este ministério<br />
            <span className="field-hint">{podeDefinirLider ? 'Para gerenciar as escalas, também precisa de um usuário com o perfil Líder.' : 'Só a secretaria ou a administração definem os líderes.'}</span>
          </span>
        </label>
      </form>
    </Modal>
  );
}
