import { useCallback, useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../../../application/contexts/AuthContext';
import { useErrosCampo } from '../../../application/hooks/useErrosCampo';
import { useFetch } from '../../../application/hooks/useFetch';
import type { ClasseResponse } from '../../../domain/models/ebd';
import { localService } from '../../../infrastructure/api/cultoService';
import { ebdService } from '../../../infrastructure/api/ebdService';
import { Botao } from '../comum/Botao';
import { Campo } from '../comum/Campo';
import { Modal } from '../comum/Modal';
import { SeletorCongregacao } from '../comum/SeletorCongregacao';

export function ClasseFormModal({ classe, onFechar, onSalvo }: { classe?: ClasseResponse; onFechar: () => void; onSalvo: (c: ClasseResponse) => void }) {
  const { congregacaoFixa } = useAuth();
  const [form, setForm] = useState({
    nome: classe?.nome ?? '', congregacaoId: classe?.congregacaoId ?? congregacaoFixa?.id ?? '', localId: classe?.localId ?? '',
    idadeMinima: classe?.idadeMinima?.toString() ?? '', idadeMaxima: classe?.idadeMaxima?.toString() ?? '',
  });
  const [salvando, setSalvando] = useState(false);
  const { erros, setErros, limpar, tratar } = useErrosCampo();
  const set = (k: keyof typeof form, v: string) => { setForm(f => ({ ...f, [k]: v })); limpar(k); };

  const carregarLocais = useCallback(() => localService.listar({ congregacaoId: form.congregacaoId }), [form.congregacaoId]);
  const { data } = useFetch(form.congregacaoId ? carregarLocais : null);
  const locais = (data ?? []).filter(l => l.congregacaoId === form.congregacaoId).map(l => ({ id: l.id, nome: l.nome }));
  // Ao editar, o local atual pode estar inativo: mantém na lista.
  if (classe?.localId && !locais.some(l => l.id === classe.localId)) locais.push({ id: classe.localId, nome: classe.local ?? '' });

  const salvar = async (e: FormEvent) => {
    e.preventDefault();
    const novos: Record<string, string> = {};
    const min = form.idadeMinima ? Number(form.idadeMinima) : null, max = form.idadeMaxima ? Number(form.idadeMaxima) : null;
    if (!form.nome.trim()) novos.nome = 'Informe o nome da classe.';
    if (!form.congregacaoId) novos.congregacaoId = 'Escolha a congregação.';
    if (min != null && max != null && min > max) novos.idadeMaxima = 'Deve ser maior ou igual à idade mínima.';
    setErros(novos);
    if (Object.keys(novos).length) return;
    setSalvando(true);
    try {
      const dados = { nome: form.nome.trim(), congregacaoId: congregacaoFixa ? null : form.congregacaoId, idadeMinima: min, idadeMaxima: max, localId: form.localId || null };
      const salva = classe ? await ebdService.atualizarClasse(classe.id, dados) : await ebdService.criarClasse(dados);
      toast.success(classe ? 'Classe atualizada.' : 'Classe criada. Agora defina os professores e matricule os alunos.');
      onSalvo(salva);
    } catch (err) {
      tratar(err, 'Não foi possível salvar a classe.');
      setSalvando(false);
    }
  };
  const idade = (k: 'idadeMinima' | 'idadeMaxima', rotulo: string) => (
    <Campo rotulo={rotulo} opcional className="col-6" erro={erros[k]}>
      {p => <input {...p} className="input" inputMode="numeric" value={form[k]} onChange={e => set(k, e.target.value.replace(/\D/g, '').slice(0, 3))} />}
    </Campo>
  );

  return (
    <Modal aberto titulo={classe ? 'Editar classe' : 'Nova classe'} onFechar={onFechar} bloqueado={salvando}
      rodape={<><Botao variante="secondary" onClick={onFechar} disabled={salvando}>Cancelar</Botao><Botao type="submit" form="form-classe" carregando={salvando}>Salvar</Botao></>}>
      <form id="form-classe" className="form-grid" onSubmit={salvar} noValidate>
        <Campo rotulo="Nome" obrigatorio className="col-12" erro={erros.nome}>
          {p => <input {...p} className="input" maxLength={100} placeholder="Ex.: Adultos, Jovens, Primários" value={form.nome} onChange={e => set('nome', e.target.value)} data-autofocus />}
        </Campo>
        <Campo rotulo="Congregação" obrigatorio className="col-6" erro={erros.congregacaoId} dica={classe ? 'Não muda depois de criada.' : undefined}>
          {p => classe ? <input {...p} className="input" value={classe.congregacao} disabled />
            : <SeletorCongregacao {...p} valor={form.congregacaoId} rotuloTodas="" onChange={v => { setForm(f => ({ ...f, congregacaoId: v, localId: '' })); limpar('congregacaoId'); }} />}
        </Campo>
        <Campo rotulo="Sala ou local" opcional className="col-6" erro={erros.localId}>
          {p => (
            <select {...p} className="select" value={form.localId} onChange={e => set('localId', e.target.value)}>
              <option value="">Não definido</option>
              {locais.map(l => <option key={l.id} value={l.id}>{l.nome}</option>)}
            </select>
          )}
        </Campo>
        {idade('idadeMinima', 'Idade mínima')}
        {idade('idadeMaxima', 'Idade máxima')}
      </form>
    </Modal>
  );
}
