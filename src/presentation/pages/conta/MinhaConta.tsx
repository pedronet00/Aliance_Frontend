import { KeyRound } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../../../application/contexts/AuthContext';
import { useErrosCampo } from '../../../application/hooks/useErrosCampo';
import { ROTULO_PERFIL } from '../../../domain/models/rotulos';
import { authService } from '../../../infrastructure/api/authService';
import { ajudaMinhaConta } from '../../ajuda/geral';
import { Botao } from '../../components/comum/Botao';
import { Campo } from '../../components/comum/Campo';
import { PageHeader } from '../../components/comum/PageHeader';
import { CampoSenha } from '../acesso/CampoSenha';

const VAZIO = { senhaAtual: '', novaSenha: '', confirmacao: '' };

export function MinhaConta() {
  const { usuario, perfis, congregacaoFixa, login } = useAuth();
  const [form, setForm] = useState(VAZIO);
  const [salvando, setSalvando] = useState(false);
  const { erros, setErros, limpar, tratar } = useErrosCampo();

  const set = (campo: keyof typeof VAZIO, valor: string) => { setForm(f => ({ ...f, [campo]: valor })); limpar(campo); };

  const salvar = async (e: FormEvent) => {
    e.preventDefault();
    const novos: Record<string, string> = {};
    if (!form.senhaAtual) novos.senhaAtual = 'Informe a senha atual.';
    if (form.novaSenha.length < 8) novos.novaSenha = 'Use pelo menos 8 caracteres.';
    if (form.confirmacao !== form.novaSenha) novos.confirmacao = 'As senhas não conferem.';
    setErros(novos);
    if (Object.keys(novos).length) return;
    setSalvando(true);
    try {
      login(await authService.alterarSenha({ senhaAtual: form.senhaAtual, novaSenha: form.novaSenha }));
      setForm(VAZIO);
      toast.success('Senha alterada. Os outros aparelhos precisarão entrar de novo.');
    } catch (err) {
      tratar(err, 'Não foi possível alterar a senha.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="page page-narrow">
      <PageHeader ajuda={ajudaMinhaConta()} titulo="Minha conta" descricao="Seus dados de acesso ao Aliance." />

      <div className="card card-body">
        <dl className="lista-dados">
          <div><dt>Nome</dt><dd>{usuario?.nome}</dd></div>
          <div><dt>E-mail</dt><dd>{usuario?.email}</dd></div>
          <div><dt>Perfis de acesso</dt><dd>{perfis.map(p => ROTULO_PERFIL[p]).join(', ')}</dd></div>
          <div><dt>Congregação</dt><dd>{congregacaoFixa?.nome ?? 'Todas'}</dd></div>
        </dl>
        <p className="muted small" style={{ marginTop: 12 }}>Para mudar nome, e-mail ou perfis, fale com o administrador da igreja.</p>
      </div>

      <form className="card" onSubmit={salvar} noValidate>
        <div className="card-header"><h2>Alterar senha</h2></div>
        <div className="card-body form-grid">
          <Campo rotulo="Senha atual" className="col-12" erro={erros.senhaAtual}>
            {p => <CampoSenha {...p} autoComplete="current-password" value={form.senhaAtual} onChange={e => set('senhaAtual', e.target.value)} />}
          </Campo>
          <Campo rotulo="Nova senha" className="col-6" erro={erros.novaSenha} dica="Mínimo de 8 caracteres, com letra minúscula e número.">
            {p => <CampoSenha {...p} autoComplete="new-password" value={form.novaSenha} onChange={e => set('novaSenha', e.target.value)} />}
          </Campo>
          <Campo rotulo="Repita a nova senha" className="col-6" erro={erros.confirmacao}>
            {p => <CampoSenha {...p} autoComplete="new-password" value={form.confirmacao} onChange={e => set('confirmacao', e.target.value)} />}
          </Campo>
        </div>
        <div className="card-footer form-actions">
          <Botao type="submit" carregando={salvando} icone={<KeyRound size={16} />}>Alterar senha</Botao>
        </div>
      </form>
    </div>
  );
}
