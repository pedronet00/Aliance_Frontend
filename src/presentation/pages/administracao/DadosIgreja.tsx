import { useCallback, useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../../../application/contexts/AuthContext';
import { useErrosCampo } from '../../../application/hooks/useErrosCampo';
import { useFetch } from '../../../application/hooks/useFetch';
import { useSaidaProtegida } from '../../../application/hooks/useSaidaProtegida';
import type { IgrejaResponse } from '../../../domain/models/igreja';
import { igrejaService } from '../../../infrastructure/api/igrejaService';
import { enderecoParaApi, enderecoParaForm, validarEndereco } from '../../../utils/endereco';
import { linkSeguro } from '../../../utils/louvor';
import { mascaraCnpj, mascaraTelefone } from '../../../utils/masks';
import { ajudaDadosIgreja } from '../../ajuda/administracao';
import { Botao } from '../../components/comum/Botao';
import { Campo } from '../../components/comum/Campo';
import { CamposEndereco } from '../../components/comum/CamposEndereco';
import { Esqueleto } from '../../components/comum/Carregando';
import { ErroCarregamento } from '../../components/comum/ErroCarregamento';
import { PageHeader } from '../../components/comum/PageHeader';
import '../../components/admin/Admin.css';

const paraForm = (i: IgrejaResponse) => ({
  nome: i.nome, nomeCurto: i.nomeCurto ?? '', cnpj: mascaraCnpj(i.cnpj ?? ''), email: i.email ?? '', telefone: mascaraTelefone(i.telefone ?? ''),
  logoUrl: i.logoUrl ?? '', endereco: enderecoParaForm(i.endereco),
});

export function DadosIgreja() {
  const carregar = useCallback(() => igrejaService.atual(), []);
  const { data, erro, recarregar } = useFetch(carregar);
  return (
    <div className="page page-narrow">
      <PageHeader ajuda={ajudaDadosIgreja()} titulo="Dados da igreja" descricao="Aparecem no topo do sistema, nos recibos e nos e-mails enviados." />
      {erro ? <div className="card"><ErroCarregamento erro={erro} onTentar={recarregar} /></div> : !data ? <div className="card"><Esqueleto linhas={8} /></div> : <Formulario igreja={data} />}
    </div>
  );
}

function Formulario({ igreja }: { igreja: IgrejaResponse }) {
  const { recarregarUsuario } = useAuth();
  const [form, setForm] = useState(() => paraForm(igreja));
  const [base, setBase] = useState(form);
  const [salvando, setSalvando] = useState(false);
  const [logoRuim, setLogoRuim] = useState('');
  const { erros, setErros, limpar, tratar } = useErrosCampo();
  const set = (k: Exclude<keyof typeof form, 'endereco'>, v: string) => { setForm(f => ({ ...f, [k]: v })); limpar(k); };
  const alterado = JSON.stringify(form) !== JSON.stringify(base);
  useSaidaProtegida(alterado, 'As mudanças nos dados da igreja serão perdidas.');
  const logo = linkSeguro(form.logoUrl);

  const salvar = async (e: FormEvent) => {
    e.preventDefault();
    const novos: Record<string, string> = validarEndereco(form.endereco);
    if (!form.nome.trim()) novos.nome = 'Informe o nome da igreja.';
    if (form.logoUrl.trim() && !logo) novos.logoUrl = 'Cole o endereço completo da imagem, começando com https://';
    setErros(novos);
    if (Object.keys(novos).length) return;
    const ou = (v: string) => v.trim() || null;
    setSalvando(true);
    try {
      const nova = paraForm(await igrejaService.atualizarAtual({
        nome: form.nome.trim(), nomeCurto: ou(form.nomeCurto), cnpj: ou(form.cnpj), email: ou(form.email), telefone: ou(form.telefone), logoUrl: ou(form.logoUrl), endereco: enderecoParaApi(form.endereco),
      }));
      setForm(nova);
      setBase(nova);
      toast.success('Dados da igreja atualizados.');
      // Atualiza o nome no topo; se falhar, muda no próximo acesso.
      void recarregarUsuario().catch(() => undefined);
    } catch (err) { tratar(err, 'Não foi possível salvar.'); } finally { setSalvando(false); }
  };

  return (
    <form className="card" onSubmit={salvar} noValidate>
      <div className="card-body">
        <section className="form-section">
          <div className="form-grid">
            <Campo rotulo="Nome" obrigatorio className="col-8" erro={erros.nome}>{p => <input {...p} className="input" maxLength={200} value={form.nome} onChange={e => set('nome', e.target.value)} />}</Campo>
            <Campo rotulo="Nome curto" opcional className="col-4" erro={erros.nomeCurto} dica="Usado no topo e nos e-mails.">{p => <input {...p} className="input" maxLength={80} value={form.nomeCurto} onChange={e => set('nomeCurto', e.target.value)} />}</Campo>
            <Campo rotulo="CNPJ" opcional className="col-4" erro={erros.cnpj}>{p => <input {...p} className="input" inputMode="numeric" value={form.cnpj} onChange={e => set('cnpj', mascaraCnpj(e.target.value))} />}</Campo>
            <Campo rotulo="E-mail de contato" opcional className="col-4" erro={erros.email} dica="Vai no rodapé dos e-mails.">{p => <input {...p} type="email" className="input" maxLength={200} value={form.email} onChange={e => set('email', e.target.value)} />}</Campo>
            <Campo rotulo="Telefone" opcional className="col-4" erro={erros.telefone}>{p => <input {...p} className="input" inputMode="tel" value={form.telefone} onChange={e => set('telefone', mascaraTelefone(e.target.value))} />}</Campo>
          </div>
        </section>
        <section className="form-section">
          <h3>Logo dos e-mails</h3>
          <p className="muted">Endereço público de uma imagem que combine com fundo escuro. Sem logo, aparece o nome.</p>
          <div className="stack">
            <Campo rotulo="Endereço da imagem" opcional erro={erros.logoUrl}>{p => <input {...p} type="url" className="input" maxLength={500} placeholder="https://…" value={form.logoUrl} onChange={e => set('logoUrl', e.target.value)} />}</Campo>
            {logo && <div className="logo-previa">{logoRuim === logo ? 'Não foi possível abrir esta imagem.' : <img src={logo} alt="Prévia da logo" onError={() => setLogoRuim(logo)} />}</div>}
          </div>
        </section>
        <section className="form-section">
          <h3>Endereço</h3>
          <p className="muted">Opcional. Se começar a preencher, informe ao menos rua, cidade e UF.</p>
          <CamposEndereco valor={form.endereco} onChange={v => { setForm(f => ({ ...f, endereco: v })); setErros({}); }} erros={erros} />
        </section>
      </div>
      <div className="card-footer form-actions"><Botao type="submit" carregando={salvando} disabled={!alterado}>Salvar</Botao></div>
    </form>
  );
}
