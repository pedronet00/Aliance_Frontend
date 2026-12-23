import { MailCheck, Send } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { authService } from '../../../infrastructure/api/authService';
import { errorMessage } from '../../../utils/apiErrors';
import { Botao } from '../../components/comum/Botao';
import { Campo } from '../../components/comum/Campo';
import { AcessoLayout } from './AcessoLayout';

export function EsqueciSenha() {
  const [email, setEmail] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    setErro(null);
    if (!email.trim()) {
      setErro('Informe o e-mail da sua conta.');
      return;
    }
    setEnviando(true);
    try {
      await authService.esqueciSenha(email.trim());
      setEnviado(true);
    } catch (err) {
      setErro(errorMessage(err, 'Não foi possível enviar agora. Tente novamente.'));
    } finally {
      setEnviando(false);
    }
  };

  if (enviado) {
    return (
      <AcessoLayout titulo="Confira seu e-mail">
        <div className="alert alert-success" role="status">
          <MailCheck size={18} />
          <span>Se houver uma conta ativa com <strong>{email.trim()}</strong>, enviamos um link para criar uma nova senha. O link vale por pouco tempo; confira também a caixa de spam.</span>
        </div>
        <p className="acesso-rodape"><Link to="/entrar">Voltar para entrar</Link></p>
      </AcessoLayout>
    );
  }

  return (
    <AcessoLayout titulo="Esqueci minha senha" descricao="Informe seu e-mail e enviaremos um link para você criar uma nova senha.">
      <form className="acesso-form" onSubmit={enviar} noValidate>
        {erro && <div className="alert alert-danger" role="alert">{erro}</div>}
        <Campo rotulo="E-mail">
          {p => <input {...p} className="input" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} autoFocus />}
        </Campo>
        <Botao type="submit" tamanho="lg" bloco carregando={enviando} icone={<Send size={17} />}>Enviar link</Botao>
      </form>
      <p className="acesso-rodape"><Link to="/entrar">Voltar para entrar</Link></p>
    </AcessoLayout>
  );
}
