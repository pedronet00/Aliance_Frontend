import { useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { useErrosCampo } from '../../../application/hooks/useErrosCampo';
import type { CongregacaoResponse } from '../../../domain/models/igreja';
import { congregacaoService } from '../../../infrastructure/api/igrejaService';
import { errorMessage } from '../../../utils/apiErrors';
import { enderecoParaApi, enderecoParaForm, validarEndereco } from '../../../utils/endereco';
import { hojeIso } from '../../../utils/formatters';
import { mascaraTelefone } from '../../../utils/masks';
import { Botao } from '../comum/Botao';
import { BuscaMembro, type MembroSelecionado } from '../comum/BuscaMembro';
import { Campo } from '../comum/Campo';
import { CamposEndereco } from '../comum/CamposEndereco';
import { Modal } from '../comum/Modal';

export function CongregacaoFormModal({ congregacao: c, onFechar, onSalva }: { congregacao?: CongregacaoResponse; onFechar: () => void; onSalva: () => void }) {
  const [form, setForm] = useState({ nome: c?.nome ?? '', telefone: mascaraTelefone(c?.telefone ?? ''), email: c?.email ?? '', dataFundacao: c?.dataFundacao ?? '' });
  const [endereco, setEndereco] = useState(() => enderecoParaForm(c?.endereco));
  const [dirigente, setDirigente] = useState<MembroSelecionado | null>(c?.dirigenteId ? { id: c.dirigenteId, nome: c.dirigenteNome ?? '' } : null);
  const [salvando, setSalvando] = useState(false);
  const { erros, setErros, limpar, tratar } = useErrosCampo();
  const set = (k: keyof typeof form, v: string) => { setForm(f => ({ ...f, [k]: v })); limpar(k); };

  const salvar = async (e: FormEvent) => {
    e.preventDefault();
    const novos: Record<string, string> = validarEndereco(endereco);
    if (!form.nome.trim()) novos.nome = 'Informe o nome da congregação.';
    setErros(novos);
    if (Object.keys(novos).length) return;
    setSalvando(true);
    try {
      const dados = { nome: form.nome.trim(), telefone: form.telefone.trim() || null, email: form.email.trim() || null, dataFundacao: form.dataFundacao || null, endereco: enderecoParaApi(endereco) };
      const salva = c ? await congregacaoService.atualizar(c.id, dados) : await congregacaoService.criar(dados);
      // O dirigente tem endpoint próprio: se só ele falhar, o resto já está salvo.
      if ((dirigente?.id ?? null) !== salva.dirigenteId) {
        try { await congregacaoService.definirDirigente(salva.id, dirigente?.id ?? null); }
        catch (err) { toast.error(`A congregação foi salva, mas o dirigente não: ${errorMessage(err, 'tente de novo.')}`, { duration: 8000 }); onSalva(); return; }
      }
      toast.success(c ? 'Congregação atualizada.' : 'Congregação cadastrada.');
      onSalva();
    } catch (err) { tratar(err, 'Não foi possível salvar a congregação.'); setSalvando(false); }
  };

  return (
    <Modal aberto tamanho="lg" titulo={c ? `Editar ${c.nome}` : 'Nova congregação'} onFechar={onFechar} bloqueado={salvando}
      rodape={<><Botao variante="secondary" onClick={onFechar} disabled={salvando}>Cancelar</Botao><Botao type="submit" form="form-congregacao" carregando={salvando}>Salvar</Botao></>}>
      <form id="form-congregacao" onSubmit={salvar} noValidate>
        <section className="form-section">
          <div className="form-grid">
            <Campo rotulo="Nome" obrigatorio className="col-6" erro={erros.nome}>{p => <input {...p} className="input" maxLength={150} value={form.nome} onChange={e => set('nome', e.target.value)} data-autofocus />}</Campo>
            <Campo rotulo="Pastor ou dirigente" opcional className="col-6" dica="Um membro ativo da igreja.">{p => <BuscaMembro {...p} valor={dirigente} onChange={setDirigente} />}</Campo>
            <Campo rotulo="Telefone" opcional className="col-4" erro={erros.telefone}>{p => <input {...p} className="input" inputMode="tel" value={form.telefone} onChange={e => set('telefone', mascaraTelefone(e.target.value))} />}</Campo>
            <Campo rotulo="E-mail" opcional className="col-4" erro={erros.email}>{p => <input {...p} type="email" className="input" maxLength={200} value={form.email} onChange={e => set('email', e.target.value)} />}</Campo>
            <Campo rotulo="Data de fundação" opcional className="col-4" erro={erros.dataFundacao}>{p => <input {...p} type="date" className="input" max={hojeIso()} value={form.dataFundacao} onChange={e => set('dataFundacao', e.target.value)} />}</Campo>
          </div>
        </section>
        <section className="form-section">
          <h3>Endereço</h3>
          <p className="muted">Opcional. Se começar a preencher, informe ao menos rua, cidade e UF.</p>
          <CamposEndereco valor={endereco} onChange={v => { setEndereco(v); setErros({}); }} erros={erros} />
        </section>
      </form>
    </Modal>
  );
}
