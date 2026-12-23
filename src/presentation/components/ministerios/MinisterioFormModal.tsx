import { useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { useErrosCampo } from '../../../application/hooks/useErrosCampo';
import type { MinisterioResponse } from '../../../domain/models/ministerio';
import { ministerioService } from '../../../infrastructure/api/ministerioService';
import { Botao } from '../comum/Botao';
import { Campo } from '../comum/Campo';
import { Modal } from '../comum/Modal';
import { SeletorCongregacao } from '../comum/SeletorCongregacao';

export function MinisterioFormModal({ ministerio, onFechar, onSalvo }: { ministerio?: MinisterioResponse; onFechar: () => void; onSalvo: (m: MinisterioResponse) => void }) {
  const [form, setForm] = useState({
    nome: ministerio?.nome ?? '', descricao: ministerio?.descricao ?? '', congregacaoId: ministerio?.congregacaoId ?? '', ehLouvor: ministerio?.ehLouvor ?? false,
  });
  const [salvando, setSalvando] = useState(false);
  const { erros, setErros, limpar, tratar } = useErrosCampo();
  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => { setForm(f => ({ ...f, [k]: v })); limpar(k); };

  const salvar = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.nome.trim()) { setErros({ nome: 'Informe o nome do ministério.' }); return; }
    setSalvando(true);
    try {
      const dados = { nome: form.nome.trim(), descricao: form.descricao.trim() || null, congregacaoId: form.congregacaoId || null, ehLouvor: form.ehLouvor };
      const salvo = ministerio ? await ministerioService.atualizar(ministerio.id, dados) : await ministerioService.criar(dados);
      toast.success(ministerio ? 'Ministério atualizado.' : 'Ministério criado. Agora cadastre as funções e os integrantes.');
      onSalvo(salvo);
    } catch (err) {
      tratar(err, 'Não foi possível salvar o ministério.');
      setSalvando(false);
    }
  };

  return (
    <Modal aberto titulo={ministerio ? 'Editar ministério' : 'Novo ministério'} onFechar={onFechar} bloqueado={salvando}
      rodape={<><Botao variante="secondary" onClick={onFechar} disabled={salvando}>Cancelar</Botao><Botao type="submit" form="form-ministerio" carregando={salvando}>Salvar</Botao></>}>
      <form id="form-ministerio" className="stack" onSubmit={salvar} noValidate>
        <Campo rotulo="Nome" obrigatorio erro={erros.nome}>
          {p => <input {...p} className="input" maxLength={100} placeholder="Ex.: Recepção, Mídia, Infantil" value={form.nome} onChange={e => set('nome', e.target.value)} data-autofocus />}
        </Campo>
        <Campo rotulo="Descrição" opcional erro={erros.descricao}>
          {p => <textarea {...p} className="textarea" rows={2} maxLength={500} value={form.descricao} onChange={e => set('descricao', e.target.value)} />}
        </Campo>
        <Campo rotulo="Atende" erro={erros.congregacaoId} dica="Um ministério de uma congregação só aceita integrantes e cultos dela.">
          {p => <SeletorCongregacao {...p} valor={form.congregacaoId} onChange={v => set('congregacaoId', v)} rotuloTodas="A igreja toda" />}
        </Campo>
        <label className="check">
          <input type="checkbox" checked={form.ehLouvor} onChange={e => set('ehLouvor', e.target.checked)} />
          <span>É um ministério de louvor<br /><span className="field-hint">Os líderes dele podem montar o repertório dos cultos.</span></span>
        </label>
      </form>
    </Modal>
  );
}
