import { LogIn } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../../application/contexts/AuthContext';
import { authService } from '../../../infrastructure/api/authService';
import { errorMessage } from '../../../utils/apiErrors';
import { Botao } from '../../components/comum/Botao';
import { Campo } from '../../components/comum/Campo';
import { AcessoLayout } from './AcessoLayout';
import { CampoSenha } from './CampoSenha';

export function Entrar() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const entrar = async (e: FormEvent) => {
    e.preventDefault();
    setErro(null);
    if (!email.trim() || !senha) {
      setErro('Informe seu e-mail e sua senha.');
      return;
    }
    setEnviando(true);
    try {
      const dados = await authService.login({ email: email.trim(), senha });
      login(dados);
      const voltar = params.get('voltar');
      const ehSuperAdminSemIgreja = dados.usuario.perfis.includes('SuperAdmin') && !dados.usuario.igrejaId;
      navigate(voltar && voltar.startsWith('/') && !ehSuperAdminSemIgreja ? voltar : '/', { replace: true });
    } catch (err) {
      setErro(errorMessage(err, 'Não foi possível entrar. Tente novamente.'));
      setEnviando(false);
    }
  };

  return (
    <AcessoLayout titulo="Entrar" descricao="Acesse com o e-mail e a senha cadastrados pela sua igreja.">
      <form className="acesso-form" onSubmit={entrar} noValidate>
        {erro && <div className="alert alert-danger" role="alert">{erro}</div>}
        <Campo rotulo="E-mail">
          {p => <input {...p} className="input" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} autoFocus />}
        </Campo>
        <Campo rotulo="Senha">
          {p => <CampoSenha {...p} autoComplete="current-password" value={senha} onChange={e => setSenha(e.target.value)} />}
        </Campo>
        <div className="acesso-linha"><Link to="/esqueci-senha">Esqueci minha senha</Link></div>
        <Botao type="submit" tamanho="lg" bloco carregando={enviando} icone={<LogIn size={18} />}>Entrar</Botao>
      </form>
      <p className="acesso-rodape">Ainda não tem acesso? Peça um convite ao administrador da sua igreja.</p>
      <p className="acesso-rodape">Sua igreja ainda não usa o Aliance? <Link to="/cadastro">Cadastre sua igreja</Link></p>
    </AcessoLayout>
  );
}
