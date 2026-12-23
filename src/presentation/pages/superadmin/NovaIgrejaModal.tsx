import { useState, type FormEvent } from 'react';
import { useErrosCampo } from '../../../application/hooks/useErrosCampo';
import type { CriarIgrejaResponse } from '../../../domain/models/igreja';
import { igrejaService } from '../../../infrastructure/api/igrejaService';
import { mascaraCnpj, mascaraTelefone } from '../../../utils/masks';
import { Botao } from '../../components/comum/Botao';
import { Campo } from '../../components/comum/Campo';
import { CamposEndereco } from '../../components/comum/CamposEndereco';
import { ENDERECO_VAZIO, enderecoParaApi, validarEndereco, type EnderecoForm } from '../../../utils/endereco';
import { Modal } from '../../components/comum/Modal';

interface Props {
  aberto: boolean;
  onFechar: () => void;
  onCriada: (resultado: CriarIgrejaResponse) => void;
}

const VAZIO = { nome: '', nomeCurto: '', cnpj: '', email: '', telefone: '', nomeSede: '', adminNome: '', adminEmail: '', adminSenha: '' };

export function NovaIgrejaModal({ aberto, onFechar, onCriada }: Props) {
  const [form, setForm] = useState(VAZIO);
  const [endereco, setEndereco] = useState<EnderecoForm>(ENDERECO_VAZIO);
  const [salvando, setSalvando] = useState(false);
  const { erros, setErros, limpar, tratar } = useErrosCampo();

  const set = (campo: keyof typeof VAZIO, valor: string) => {
    setForm(f => ({ ...f, [campo]: valor }));
    limpar(campo);
  };

  const fechar = () => {
    if (salvando) return;
    setForm(VAZIO);
    setEndereco(ENDERECO_VAZIO);
    setErros({});
    onFechar();
  };

  const salvar = async (e: FormEvent) => {
    e.preventDefault();
    const novos: Record<string, string> = { ...validarEndereco(endereco) };
    if (!form.nome.trim()) novos.nome = 'Informe o nome da igreja.';
    if (!form.adminNome.trim()) novos['administrador.nome'] = 'Informe o nome do administrador.';
    if (!form.adminEmail.trim()) novos['administrador.email'] = 'Informe o e-mail do administrador.';
    if (form.adminSenha && form.adminSenha.length < 8) novos['administrador.senha'] = 'Use pelo menos 8 caracteres, ou deixe em branco para enviar convite.';
    setErros(novos);
    if (Object.keys(novos).length) return;

    setSalvando(true);
    const ou = (v: string) => v.trim() || null;
    try {
      const resultado = await igrejaService.criar({
        nome: form.nome.trim(),
        nomeCurto: ou(form.nomeCurto),
        cnpj: ou(form.cnpj),
        email: ou(form.email),
        telefone: ou(form.telefone),
        endereco: enderecoParaApi(endereco),
        logoUrl: null,
        nomeSede: ou(form.nomeSede),
        administrador: { nome: form.adminNome.trim(), email: form.adminEmail.trim(), senha: form.adminSenha || null },
      });
      setForm(VAZIO);
      setEndereco(ENDERECO_VAZIO);
      onCriada(resultado);
    } catch (err) {
      tratar(err, 'Não foi possível cadastrar a igreja.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <Modal
      aberto={aberto}
      onFechar={fechar}
      bloqueado={salvando}
      tamanho="lg"
      titulo="Nova igreja"
      descricao="Cadastra a igreja com a congregação sede e o primeiro administrador."
      rodape={<>
        <Botao variante="secondary" onClick={fechar} disabled={salvando}>Cancelar</Botao>
        <Botao type="submit" form="form-nova-igreja" carregando={salvando}>Cadastrar igreja</Botao>
      </>}
    >
      <form id="form-nova-igreja" onSubmit={salvar} noValidate>
        <section className="form-section">
          <h3>Dados da igreja</h3>
          <p className="muted">O nome curto aparece no topo do sistema e nos e-mails, se informado.</p>
          <div className="form-grid">
            <Campo rotulo="Nome" obrigatorio className="col-8" erro={erros.nome}>
              {p => <input {...p} className="input" value={form.nome} onChange={e => set('nome', e.target.value)} />}
            </Campo>
            <Campo rotulo="Nome curto" opcional className="col-4" erro={erros.nomeCurto}>
              {p => <input {...p} className="input" value={form.nomeCurto} onChange={e => set('nomeCurto', e.target.value)} />}
            </Campo>
            <Campo rotulo="CNPJ" opcional className="col-4" erro={erros.cnpj}>
              {p => <input {...p} className="input" inputMode="numeric" value={form.cnpj} onChange={e => set('cnpj', mascaraCnpj(e.target.value))} />}
            </Campo>
            <Campo rotulo="E-mail" opcional className="col-4" erro={erros.email}>
              {p => <input {...p} className="input" type="email" value={form.email} onChange={e => set('email', e.target.value)} />}
            </Campo>
            <Campo rotulo="Telefone" opcional className="col-4" erro={erros.telefone}>
              {p => <input {...p} className="input" inputMode="tel" value={form.telefone} onChange={e => set('telefone', mascaraTelefone(e.target.value))} />}
            </Campo>
          </div>
        </section>
        <section className="form-section">
          <h3>Endereço</h3>
          <p className="muted">Opcional. Se começar a preencher, informe ao menos rua, cidade e UF.</p>
          <CamposEndereco valor={endereco} onChange={v => { setEndereco(v); setErros({}); }} erros={erros} />
        </section>
        <section className="form-section">
          <h3>Sede e administrador</h3>
          <p className="muted">Sem senha, o administrador recebe um convite por e-mail para criar a própria senha.</p>
          <div className="form-grid">
            <Campo rotulo="Nome da congregação sede" opcional className="col-12" erro={erros.nomeSede} dica={"Em branco, fica \"Sede\"."}>
              {p => <input {...p} className="input" value={form.nomeSede} onChange={e => set('nomeSede', e.target.value)} />}
            </Campo>
            <Campo rotulo="Nome do administrador" obrigatorio className="col-6" erro={erros['administrador.nome']}>
              {p => <input {...p} className="input" value={form.adminNome} onChange={e => set('adminNome', e.target.value)} />}
            </Campo>
            <Campo rotulo="E-mail do administrador" obrigatorio className="col-6" erro={erros['administrador.email']}>
              {p => <input {...p} className="input" type="email" value={form.adminEmail} onChange={e => set('adminEmail', e.target.value)} />}
            </Campo>
            <Campo rotulo="Senha inicial" opcional className="col-6" erro={erros['administrador.senha']}>
              {p => <input {...p} className="input" type="password" autoComplete="new-password" value={form.adminSenha} onChange={e => set('adminSenha', e.target.value)} />}
            </Campo>
          </div>
        </section>
      </form>
    </Modal>
  );
}
