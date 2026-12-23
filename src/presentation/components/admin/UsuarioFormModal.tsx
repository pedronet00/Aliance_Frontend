import { useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../../../application/contexts/AuthContext';
import { useErrosCampo } from '../../../application/hooks/useErrosCampo';
import type { Perfil } from '../../../domain/models/enums';
import { ROTULO_PERFIL } from '../../../domain/models/rotulos';
import type { UsuarioResponse } from '../../../domain/models/usuario';
import { usuarioService } from '../../../infrastructure/api/usuarioService';
import { CampoSenha } from '../../pages/acesso/CampoSenha';
import { Botao } from '../comum/Botao';
import { BuscaMembro, type MembroSelecionado } from '../comum/BuscaMembro';
import { Campo } from '../comum/Campo';
import { Modal } from '../comum/Modal';
import { SeletorCongregacao } from '../comum/SeletorCongregacao';
import './Admin.css';

const PERFIS: [Perfil, string][] = [
  ['Administrador', 'Tudo da igreja, inclusive usuários, congregações e financeiro.'],
  ['Secretaria', 'Membros, cultos, ministérios, escalas, EBD e comunicados. Não vê o financeiro.'],
  ['Tesouraria', 'Contribuições, recibos e relatórios financeiros.'],
  ['Lider', 'Escalas e repertório dos ministérios que lidera.'],
];

export function UsuarioFormModal({ usuario, onFechar, onSalvo }: { usuario?: UsuarioResponse; onFechar: () => void; onSalvo: (u: UsuarioResponse) => void }) {
  const { usuario: logado, congregacaoFixa } = useAuth();
  const [form, setForm] = useState({ nome: usuario?.nome ?? '', email: usuario?.email ?? '', congregacaoId: usuario?.congregacaoId ?? congregacaoFixa?.id ?? '', senha: '' });
  const [perfis, setPerfis] = useState<Perfil[]>(usuario?.perfis ?? []);
  const [membro, setMembro] = useState<MembroSelecionado | null>(usuario?.membroId ? { id: usuario.membroId, nome: usuario.membroNome ?? '' } : null);
  const [comSenha, setComSenha] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const { erros, setErros, limpar, tratar } = useErrosCampo();
  const set = (k: keyof typeof form, v: string) => { setForm(f => ({ ...f, [k]: v })); limpar(k); };
  const euMesmo = !!usuario && usuario.id === logado?.id;

  const salvar = async (e: FormEvent) => {
    e.preventDefault();
    const novos: Record<string, string> = {};
    if (!form.nome.trim()) novos.nome = 'Informe o nome.';
    if (!usuario && !/^\S+@\S+\.\S+$/.test(form.email.trim())) novos.email = 'Informe um e-mail válido.';
    if (!perfis.length) novos.perfis = 'Escolha ao menos um perfil.';
    if (comSenha && form.senha.length < 8) novos.senha = 'Use pelo menos 8 caracteres, com letra minúscula e número.';
    setErros(novos);
    if (Object.keys(novos).length) return;
    setSalvando(true);
    try {
      const dados = { nome: form.nome.trim(), perfis, congregacaoId: form.congregacaoId || null, membroId: membro?.id ?? null };
      let salvo: UsuarioResponse;
      if (usuario) {
        salvo = await usuarioService.atualizar(usuario.id, dados);
        toast.success(euMesmo ? 'Dados atualizados. Você precisará entrar de novo em breve.' : 'Usuário atualizado. A pessoa precisará entrar de novo.');
      } else {
        salvo = await usuarioService.convidar({ ...dados, email: form.email.trim(), senha: comSenha ? form.senha : null });
        if (comSenha) toast.success('Usuário criado. Passe a senha para a pessoa com segurança.');
        else if (salvo.conviteEnviado === false) toast.error('Usuário criado, mas o e-mail do convite não saiu. Use “Reenviar convite”.', { duration: 8000 });
        else toast.success(`Convite enviado para ${salvo.email}. Vale por 72 horas.`);
      }
      onSalvo(salvo);
    } catch (err) { tratar(err, 'Não foi possível salvar o usuário.'); setSalvando(false); }
  };

  return (
    <Modal aberto tamanho="lg" titulo={usuario ? 'Editar usuário' : 'Convidar usuário'} descricao={usuario ? usuario.email : 'A pessoa recebe um e-mail para criar a própria senha.'} onFechar={onFechar} bloqueado={salvando}
      rodape={<><Botao variante="secondary" onClick={onFechar} disabled={salvando}>Cancelar</Botao><Botao type="submit" form="form-usuario" carregando={salvando}>{usuario ? 'Salvar' : comSenha ? 'Criar usuário' : 'Enviar convite'}</Botao></>}>
      <form id="form-usuario" className="form-grid" onSubmit={salvar} noValidate>
        <Campo rotulo="Nome" obrigatorio className={usuario ? 'col-12' : 'col-6'} erro={erros.nome}>{p => <input {...p} className="input" maxLength={150} autoComplete="off" value={form.nome} onChange={e => set('nome', e.target.value)} data-autofocus />}</Campo>
        {!usuario && <Campo rotulo="E-mail" obrigatorio className="col-6" erro={erros.email}>{p => <input {...p} type="email" className="input" maxLength={200} autoComplete="off" value={form.email} onChange={e => set('email', e.target.value)} />}</Campo>}
        <fieldset className="perfis-campo col-12" aria-describedby={erros.perfis ? 'erro-perfis' : undefined}>
          <legend className="field-label">O que a pessoa pode fazer</legend>
          {PERFIS.map(([p, texto]) => (
            <label key={p} className="check">
              <input type="checkbox" checked={perfis.includes(p)} disabled={euMesmo && p === 'Administrador' && perfis.includes(p)}
                onChange={e => { setPerfis(l => (e.target.checked ? [...l, p] : l.filter(x => x !== p))); limpar('perfis'); }} />
              <span>{ROTULO_PERFIL[p]}<br /><span className="field-hint">{texto}</span></span>
            </label>
          ))}
          {erros.perfis && <span id="erro-perfis" className="field-error" role="alert">{erros.perfis}</span>}
        </fieldset>
        <Campo rotulo="Acesso a" className="col-6" erro={erros.congregacaoId} dica="Com uma congregação escolhida, a pessoa só vê os dados dela.">
          {p => <SeletorCongregacao {...p} valor={form.congregacaoId} onChange={v => set('congregacaoId', v)} />}
        </Campo>
        <Campo rotulo="Cadastro de membro" opcional className="col-6" erro={erros.membroId}
          dica={perfis.includes('Lider') && !membro ? 'Necessário para o perfil de líder: sem o vínculo, a pessoa não gerencia nenhum ministério.' : 'Libera “Minhas escalas” e a chamada das classes em que ensina.'}>
          {p => <BuscaMembro {...p} valor={membro} onChange={m => { setMembro(m); limpar('membroId'); }} />}
        </Campo>
        {!usuario && (
          <div className="col-12 stack" style={{ gap: 12 }}>
            <label className="check small"><input type="checkbox" checked={comSenha} onChange={e => { setComSenha(e.target.checked); set('senha', ''); }} /> Definir a senha agora, sem mandar convite por e-mail</label>
            {comSenha && <Campo rotulo="Senha inicial" obrigatorio erro={erros.senha} dica="Pelo menos 8 caracteres, com letra minúscula e número.">{p => <CampoSenha {...p} autoComplete="new-password" value={form.senha} onChange={e => set('senha', e.target.value)} />}</Campo>}
          </div>
        )}
      </form>
    </Modal>
  );
}
