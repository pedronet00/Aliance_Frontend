import { CheckCircle2, KeyRound } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { authService } from '../../../infrastructure/api/authService';
import { errorMessage } from '../../../utils/apiErrors';
import { Botao } from '../../components/comum/Botao';
import { Campo } from '../../components/comum/Campo';
import { AcessoLayout } from './AcessoLayout';
import { CampoSenha } from './CampoSenha';

const TAMANHO_MINIMO = 8;

/**
 * Link que chega por e-mail: `/redefinir-senha?email=...&token=...` (esqueci a senha)
 * ou `/definir-senha?email=...&token=...` (convite). O token é repassado como veio.
 */
export function DefinirSenha({ modo }: { modo: 'redefinir' | 'convite' }) {
  const [params] = useSearchParams();
  const email = params.get('email') ?? '';
  const token = params.get('token') ?? '';
  const [senha, setSenha] = useState('');
  const [confirmacao, setConfirmacao] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [concluido, setConcluido] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [errosCampo, setErrosCampo] = useState<{ senha?: string; confirmacao?: string }>({});

  const convite = modo === 'convite';
  const titulo = convite ? 'Crie sua senha' : 'Nova senha';

  if (!email || !token) {
    return (
      <AcessoLayout titulo="Link incompleto">
        <div className="alert alert-danger" role="alert">
          <span>Este link não está completo. Abra novamente o link recebido por e-mail{convite ? '' : ' ou peça um novo em "Esqueci minha senha"'}.</span>
        </div>
        <p className="acesso-rodape"><Link to={convite ? '/entrar' : '/esqueci-senha'}>{convite ? 'Ir para entrar' : 'Pedir novo link'}</Link></p>
      </AcessoLayout>
    );
  }

  if (concluido) {
    return (
      <AcessoLayout titulo={convite ? 'Senha criada' : 'Senha alterada'}>
        <div className="alert alert-success" role="status">
          <CheckCircle2 size={18} />
          <span>{convite ? 'Tudo pronto! Sua senha foi criada.' : 'Sua senha foi alterada. Por segurança, as sessões abertas em outros aparelhos foram encerradas.'}</span>
        </div>
        <Link to="/entrar" className="btn btn-primary btn-lg btn-block" style={{ marginTop: 16 }}>Entrar</Link>
      </AcessoLayout>
    );
  }

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    setErro(null);
    const novos: typeof errosCampo = {};
    if (senha.length < TAMANHO_MINIMO) novos.senha = `Use pelo menos ${TAMANHO_MINIMO} caracteres.`;
    if (confirmacao !== senha) novos.confirmacao = 'As senhas não conferem.';
    setErrosCampo(novos);
    if (Object.keys(novos).length) return;

    setEnviando(true);
    try {
      const dados = { email, token, novaSenha: senha };
      await (convite ? authService.definirSenha(dados) : authService.redefinirSenha(dados));
      setConcluido(true);
    } catch (err) {
      setErro(errorMessage(err, 'Não foi possível salvar a senha. Tente novamente.'));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <AcessoLayout
      titulo={titulo}
      descricao={<>{convite ? 'Bem-vindo(a)! Crie a senha de acesso para' : 'Crie uma nova senha para'} <strong>{email}</strong>.</>}
    >
      <form className="acesso-form" onSubmit={enviar} noValidate>
        {erro && <div className="alert alert-danger" role="alert">{erro}</div>}
        <Campo rotulo="Nova senha" erro={errosCampo.senha} dica={`Mínimo de ${TAMANHO_MINIMO} caracteres.`}>
          {p => <CampoSenha {...p} autoComplete="new-password" value={senha} onChange={e => setSenha(e.target.value)} autoFocus />}
        </Campo>
        <Campo rotulo="Repita a nova senha" erro={errosCampo.confirmacao}>
          {p => <CampoSenha {...p} autoComplete="new-password" value={confirmacao} onChange={e => setConfirmacao(e.target.value)} />}
        </Campo>
        <Botao type="submit" tamanho="lg" bloco carregando={enviando} icone={<KeyRound size={17} />}>
          {convite ? 'Criar senha' : 'Salvar nova senha'}
        </Botao>
      </form>
      <p className="acesso-rodape"><Link to="/entrar">Voltar para entrar</Link></p>
    </AcessoLayout>
  );
}
