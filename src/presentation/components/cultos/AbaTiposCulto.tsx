import { Palette, Pencil, Plus, Power } from 'lucide-react';
import { useCallback, useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { useErrosCampo } from '../../../application/hooks/useErrosCampo';
import { useFetch } from '../../../application/hooks/useFetch';
import type { TipoCultoResponse } from '../../../domain/models/culto';
import { tipoCultoService } from '../../../infrastructure/api/cultoService';
import { confirmAction } from '../../../utils/alerts';
import { tratarErro } from '../../../utils/apiErrors';
import { Badge } from '../comum/Badge';
import { Botao } from '../comum/Botao';
import { Campo } from '../comum/Campo';
import { Esqueleto } from '../comum/Carregando';
import { EmptyState } from '../comum/EmptyState';
import { ErroCarregamento } from '../comum/ErroCarregamento';
import { Modal } from '../comum/Modal';
import { CorTipo } from './BadgeStatusCulto';

/** Cores sugeridas: distinguíveis entre si e legíveis como marca ao lado do texto. */
const CORES = ['#6A3FB5', '#C08A2B', '#1F6B3A', '#2563A8', '#A3302A', '#0F7C80', '#B4487F', '#6E6578'];

export function AbaTiposCulto() {
  const [inativos, setInativos] = useState(false);
  const carregar = useCallback(() => tipoCultoService.listar(inativos), [inativos]);
  const { data, erro, recarregar } = useFetch(carregar);
  const [editando, setEditando] = useState<TipoCultoResponse | 'novo' | null>(null);

  const alternar = async (t: TipoCultoResponse) => {
    if (t.ativo && !await confirmAction({ title: `Desativar "${t.nome}"?`, text: 'Cultos já agendados continuam como estão; o tipo só deixa de aparecer para novos cultos.', confirmText: 'Desativar', danger: true })) return;
    try { await tipoCultoService.alterarStatus(t.id, !t.ativo); toast.success(t.ativo ? 'Tipo desativado.' : 'Tipo reativado.'); recarregar(); } catch (err) { tratarErro(err, 'Não foi possível alterar.'); }
  };

  return (
    <section className="card">
      <div className="card-header">
        <label className="check small"><input type="checkbox" checked={inativos} onChange={e => setInativos(e.target.checked)} /> Mostrar desativados</label>
        <Botao tamanho="sm" icone={<Plus size={15} />} onClick={() => setEditando('novo')}>Novo tipo</Botao>
      </div>
      {erro ? <ErroCarregamento erro={erro} onTentar={recarregar} />
        : !data ? <Esqueleto linhas={3} />
        : data.length === 0 ? <EmptyState icone={Palette} titulo="Nenhum tipo de culto" descricao="Ex.: Culto de celebração, Culto de oração, Santa Ceia." />
        : (
          <ul className="lista-simples">
            {[...data].sort((a, b) => a.nome.localeCompare(b.nome)).map(t => (
              <li key={t.id}>
                <CorTipo cor={t.cor} tamanho={14} />
                <div className="lista-simples-principal"><span className="cell-main">{t.nome}</span></div>
                {!t.ativo && <Badge>Desativado</Badge>}
                <Botao variante="ghost" tamanho="sm" icone={<Pencil size={14} />} onClick={() => setEditando(t)}>Editar</Botao>
                <Botao variante={t.ativo ? 'danger-ghost' : 'ghost'} tamanho="sm" icone={<Power size={14} />} onClick={() => alternar(t)}>{t.ativo ? 'Desativar' : 'Reativar'}</Botao>
              </li>
            ))}
          </ul>
        )}
      {editando && <ModalTipo tipo={editando === 'novo' ? null : editando} onFechar={() => setEditando(null)} onSalvo={() => { setEditando(null); recarregar(); }} />}
    </section>
  );
}

function ModalTipo({ tipo, onFechar, onSalvo }: { tipo: TipoCultoResponse | null; onFechar: () => void; onSalvo: () => void }) {
  const [nome, setNome] = useState(tipo?.nome ?? '');
  const [cor, setCor] = useState(tipo?.cor ?? CORES[0]);
  const [salvando, setSalvando] = useState(false);
  const { erros, setErros, tratar } = useErrosCampo();
  const salvar = async (e: FormEvent) => {
    e.preventDefault();
    if (!nome.trim()) { setErros({ nome: 'Informe o nome.' }); return; }
    setSalvando(true);
    try {
      const dados = { nome: nome.trim(), cor: cor.toUpperCase() };
      if (tipo) await tipoCultoService.atualizar(tipo.id, dados); else await tipoCultoService.criar(dados);
      toast.success(tipo ? 'Tipo atualizado.' : 'Tipo cadastrado.');
      onSalvo();
    } catch (err) { tratar(err, 'Não foi possível salvar.'); setSalvando(false); }
  };
  return (
    <Modal aberto titulo={tipo ? 'Editar tipo de culto' : 'Novo tipo de culto'} onFechar={onFechar} bloqueado={salvando} tamanho="sm"
      rodape={<><Botao variante="secondary" onClick={onFechar} disabled={salvando}>Cancelar</Botao><Botao type="submit" form="form-tipo" carregando={salvando}>Salvar</Botao></>}>
      <form id="form-tipo" className="stack" onSubmit={salvar} noValidate>
        <Campo rotulo="Nome" obrigatorio erro={erros.nome}>{p => <input {...p} className="input" maxLength={80} value={nome} onChange={e => setNome(e.target.value)} data-autofocus />}</Campo>
        <fieldset className="stack" style={{ border: 0, padding: 0, margin: 0, gap: 8 }}>
          <legend className="field-label" style={{ marginBottom: 8 }}>Cor na agenda</legend>
          <div className="paleta-cores">
            {CORES.map(c => (
              <label key={c} className="cor-opcao" title={c}>
                <input type="radio" name="cor" value={c} checked={cor.toUpperCase() === c} onChange={() => setCor(c)} aria-label={`Cor ${c}`} />
                <span style={{ background: c }} />
              </label>
            ))}
            <label className="cor-livre">
              <span className="sr-only">Outra cor</span>
              <input type="color" value={cor} onChange={e => setCor(e.target.value)} />
            </label>
          </div>
          {erros.cor && <span className="field-error">{erros.cor}</span>}
        </fieldset>
      </form>
    </Modal>
  );
}
