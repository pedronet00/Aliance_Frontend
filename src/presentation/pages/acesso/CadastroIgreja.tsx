import { Church, MailCheck, MailWarning, Send } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useErrosCampo } from '../../../application/hooks/useErrosCampo';
import type { CadastroIgrejaRequest } from '../../../domain/models/igreja';
import { ApiError } from '../../../infrastructure/api/apiClient';
import { igrejaService } from '../../../infrastructure/api/igrejaService';
import { separarErros } from '../../../utils/apiErrors';
import { mascaraTelefone } from '../../../utils/masks';
import { Botao } from '../../components/comum/Botao';
import { Campo } from '../../components/comum/Campo';
import { AcessoLayout } from './AcessoLayout';

const VAZIO = { nomeIgreja: '', telefone: '', nomeResponsavel: '', email: '' };

/** Cadastro público e gratuito. O responsável recebe por e-mail o link para criar a senha. */
export function CadastroIgreja() {
  const [form, setForm] = useState(VAZIO);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  /** O que foi gravado: "Enviar de novo" repete exatamente este pedido. */
  const [cadastro, setCadastro] = useState<{ dados: CadastroIgrejaRequest; emailEnviado: boolean } | null>(null);
  const { erros, setErros, limpar } = useErrosCampo();
  const set = (k: keyof typeof VAZIO, v: string) => { setForm(f => ({ ...f, [k]: v })); limpar(k); };

  const cadastrar = async (dados: CadastroIgrejaRequest) => {
    setErro(null);
    setEnviando(true);
    try {
      const { emailEnviado } = await igrejaService.cadastrar(dados);
      setCadastro({ dados, emailEnviado });
    } catch (err) {
      if (err instanceof ApiError && err.status === 429) {
        // A API limita por rede e responde sem mensagem.
        setErro('Muitas tentativas em pouco tempo. Espere uns 10 minutos e tente de novo.');
      } else {
        const { campos, gerais } = separarErros(err);
        const doFormulario = Object.keys(campos).some(c => c in VAZIO);
        setErros(campos);
        setErro(gerais[0] ?? (doFormulario ? null : Object.values(campos)[0] ?? 'Não foi possível cadastrar. Tente novamente.'));
      }
    } finally {
      setEnviando(false);
    }
  };

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    setErro(null);
    const novos: Record<string, string> = {};
    if (!form.nomeIgreja.trim()) novos.nomeIgreja = 'Informe o nome da igreja.';
    if (!form.nomeResponsavel.trim()) novos.nomeResponsavel = 'Informe o seu nome.';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) novos.email = 'Informe um e-mail válido.';
    const digitos = form.telefone.replace(/\D/g, '').length;
    if (digitos > 0 && digitos < 10) novos.telefone = 'Informe o telefone com DDD.';
    setErros(novos);
    if (Object.keys(novos).length) return;
    void cadastrar({ nomeIgreja: form.nomeIgreja.trim(), telefone: form.telefone || null, nomeResponsavel: form.nomeResponsavel.trim(), email: form.email.trim() });
  };

  if (cadastro) {
    const { dados, emailEnviado } = cadastro;
    return (
      <AcessoLayout titulo={emailEnviado ? 'Confira seu e-mail' : 'O e-mail não saiu'}>
        {emailEnviado ? (
          <div className="alert alert-success" role="status">
            <MailCheck size={18} aria-hidden="true" />
            <span>Enviamos um link para <strong>{dados.email}</strong>. Abra-o para criar a sua senha. Se não achar, confira a caixa de spam.</span>
          </div>
        ) : (
          <>
            <div className="alert alert-gold" role="status">
              <MailWarning size={18} aria-hidden="true" />
              <span>Recebemos o cadastro, mas não conseguimos enviar o link para <strong>{dados.email}</strong>. Você não precisa preencher tudo de novo.</span>
            </div>
            {erro && <div className="alert alert-danger" role="alert" style={{ marginTop: 12 }}>{erro}</div>}
            <Botao tamanho="lg" bloco carregando={enviando} icone={<Send size={17} />} onClick={() => cadastrar(dados)} style={{ marginTop: 16 }}>Enviar de novo</Botao>
          </>
        )}
        <p className="acesso-rodape">
          E-mail errado? <button type="button" className="btn-link" disabled={enviando} onClick={() => { setErro(null); setCadastro(null); }}>Corrigir e cadastrar de novo</button>
        </p>
        <p className="acesso-rodape"><Link to="/entrar">Voltar para entrar</Link></p>
      </AcessoLayout>
    );
  }

  return (
    <AcessoLayout titulo="Cadastre sua igreja" descricao="É gratuito. Você será o administrador e poderá convidar as outras pessoas depois.">
      <form className="acesso-form" onSubmit={enviar} noValidate>
        {erro && <div className="alert alert-danger" role="alert">{erro}</div>}
        <Campo rotulo="Nome da igreja" obrigatorio erro={erros.nomeIgreja}>
          {p => <input {...p} className="input" autoComplete="organization" maxLength={120} value={form.nomeIgreja} onChange={e => set('nomeIgreja', e.target.value)} autoFocus />}
        </Campo>
        <Campo rotulo="Telefone da igreja" opcional erro={erros.telefone}>
          {p => <input {...p} className="input" type="tel" autoComplete="tel-national" value={form.telefone} onChange={e => set('telefone', mascaraTelefone(e.target.value))} />}
        </Campo>
        <Campo rotulo="Seu nome" obrigatorio erro={erros.nomeResponsavel}>
          {p => <input {...p} className="input" autoComplete="name" maxLength={150} value={form.nomeResponsavel} onChange={e => set('nomeResponsavel', e.target.value)} />}
        </Campo>
        <Campo rotulo="Seu e-mail" obrigatorio erro={erros.email} dica="Você vai entrar com ele. Enviaremos um link para criar a senha.">
          {p => <input {...p} className="input" type="email" autoComplete="email" maxLength={200} value={form.email} onChange={e => set('email', e.target.value)} />}
        </Campo>
        <Botao type="submit" tamanho="lg" bloco carregando={enviando} icone={<Church size={18} />}>Cadastrar igreja</Botao>
      </form>
      <p className="acesso-rodape">Já tem acesso? <Link to="/entrar">Entrar</Link></p>
    </AcessoLayout>
  );
}
