import { MapPin, Pencil, Plus, Power } from 'lucide-react';
import { useCallback, useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../../../application/contexts/AuthContext';
import { useErrosCampo } from '../../../application/hooks/useErrosCampo';
import { useFetch } from '../../../application/hooks/useFetch';
import type { Id } from '../../../domain/models/common';
import type { LocalResponse } from '../../../domain/models/culto';
import type { TipoLocal } from '../../../domain/models/enums';
import { opcoes, ROTULO_TIPO_LOCAL } from '../../../domain/models/rotulos';
import { localService } from '../../../infrastructure/api/cultoService';
import { confirmAction } from '../../../utils/alerts';
import { tratarErro } from '../../../utils/apiErrors';
import { enderecoParaApi, enderecoParaForm, validarEndereco, type EnderecoForm } from '../../../utils/endereco';
import { Badge } from '../comum/Badge';
import { Botao } from '../comum/Botao';
import { Campo } from '../comum/Campo';
import { CamposEndereco } from '../comum/CamposEndereco';
import { Esqueleto } from '../comum/Carregando';
import { EmptyState } from '../comum/EmptyState';
import { ErroCarregamento } from '../comum/ErroCarregamento';
import { Modal } from '../comum/Modal';
import { SeletorCongregacao } from '../comum/SeletorCongregacao';

export function AbaLocais() {
  const { congregacaoFixa } = useAuth();
  const [inativos, setInativos] = useState(false);
  const carregar = useCallback(() => localService.listar({ incluirInativos: inativos }), [inativos]);
  const { data, erro, recarregar } = useFetch(carregar);
  const [editando, setEditando] = useState<LocalResponse | 'novo' | null>(null);

  const alternar = async (l: LocalResponse) => {
    if (l.ativo && !await confirmAction({ title: `Desativar "${l.nome}"?`, text: 'Ele deixa de aparecer para novos cultos. Programações ativas neste local precisam ser alteradas antes.', confirmText: 'Desativar', danger: true })) return;
    try { await localService.alterarStatus(l.id, !l.ativo); toast.success(l.ativo ? 'Local desativado.' : 'Local reativado.'); recarregar(); } catch (err) { tratarErro(err, 'Não foi possível alterar.'); }
  };

  const lista = [...(data ?? [])].sort((a, b) => a.congregacaoNome.localeCompare(b.congregacaoNome) || a.nome.localeCompare(b.nome));
  return (
    <section className="card">
      <div className="card-header">
        <label className="check small"><input type="checkbox" checked={inativos} onChange={e => setInativos(e.target.checked)} /> Mostrar desativados</label>
        <Botao tamanho="sm" icone={<Plus size={15} />} onClick={() => setEditando('novo')}>Novo local</Botao>
      </div>
      {erro ? <ErroCarregamento erro={erro} onTentar={recarregar} />
        : !data ? <Esqueleto linhas={3} />
        : lista.length === 0 ? <EmptyState icone={MapPin} titulo="Nenhum local cadastrado" descricao="Templo, salão, salas da EBD, locais externos ou transmissão on-line." />
        : (
          <ul className="lista-simples">
            {lista.map(l => (
              <li key={l.id}>
                <div className="lista-simples-principal">
                  <span className="cell-main">{l.nome}</span>
                  <span className="cell-sub">{ROTULO_TIPO_LOCAL[l.tipo]}{l.capacidade ? ` · ${l.capacidade} lugares` : ''}{congregacaoFixa ? '' : ` · ${l.congregacaoNome}`}{l.endereco ? ` · ${l.endereco.logradouro}${l.endereco.numero ? `, ${l.endereco.numero}` : ''} – ${l.endereco.cidade}/${l.endereco.estado}` : ''}</span>
                </div>
                {!l.ativo && <Badge>Desativado</Badge>}
                <Botao variante="ghost" tamanho="sm" icone={<Pencil size={14} />} onClick={() => setEditando(l)}>Editar</Botao>
                <Botao variante={l.ativo ? 'danger-ghost' : 'ghost'} tamanho="sm" icone={<Power size={14} />} onClick={() => alternar(l)}>{l.ativo ? 'Desativar' : 'Reativar'}</Botao>
              </li>
            ))}
          </ul>
        )}
      {editando && <ModalLocal local={editando === 'novo' ? null : editando} onFechar={() => setEditando(null)} onSalvo={() => { setEditando(null); recarregar(); }} />}
    </section>
  );
}

function ModalLocal({ local: l, onFechar, onSalvo }: { local: LocalResponse | null; onFechar: () => void; onSalvo: () => void }) {
  const { congregacaoFixa } = useAuth();
  const [form, setForm] = useState({
    congregacaoId: (l?.congregacaoId ?? '') as Id | '', nome: l?.nome ?? '', tipo: (l?.tipo ?? 'Templo') as TipoLocal,
    capacidade: l?.capacidade?.toString() ?? '', observacoes: l?.observacoes ?? '',
  });
  const [endereco, setEndereco] = useState<EnderecoForm>(enderecoParaForm(l?.endereco));
  const [salvando, setSalvando] = useState(false);
  const { erros, setErros, limpar, tratar } = useErrosCampo();
  const set = (k: keyof typeof form, v: string) => { setForm(f => ({ ...f, [k]: v })); limpar(k); };

  const salvar = async (e: FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = { ...validarEndereco(endereco) };
    if (!congregacaoFixa && !form.congregacaoId) er.congregacaoId = 'Escolha a congregação.';
    if (!form.nome.trim()) er.nome = 'Informe o nome.';
    const end = enderecoParaApi(endereco);
    if (form.tipo === 'Externo' && !end) er['endereco.logradouro'] = 'Local externo precisa de endereço.';
    setErros(er);
    if (Object.keys(er).length) return;
    setSalvando(true);
    try {
      const dados = {
        congregacaoId: congregacaoFixa ? null : form.congregacaoId || null, nome: form.nome.trim(), tipo: form.tipo,
        capacidade: form.capacidade ? Number(form.capacidade) : null, endereco: end, observacoes: form.observacoes.trim() || null,
      };
      if (l) await localService.atualizar(l.id, dados); else await localService.criar(dados);
      toast.success(l ? 'Local atualizado.' : 'Local cadastrado.');
      onSalvo();
    } catch (err) { tratar(err, 'Não foi possível salvar.'); setSalvando(false); }
  };

  return (
    <Modal aberto titulo={l ? 'Editar local' : 'Novo local'} onFechar={onFechar} bloqueado={salvando} tamanho="lg"
      rodape={<><Botao variante="secondary" onClick={onFechar} disabled={salvando}>Cancelar</Botao><Botao type="submit" form="form-local" carregando={salvando}>Salvar</Botao></>}>
      <form id="form-local" className="form-grid" onSubmit={salvar} noValidate>
        {!congregacaoFixa && (
          <Campo rotulo="Congregação" obrigatorio className="col-12" erro={erros.congregacaoId}>
            {p => <SeletorCongregacao {...p} valor={form.congregacaoId} rotuloTodas="" onChange={v => set('congregacaoId', v)} />}
          </Campo>
        )}
        <Campo rotulo="Nome" obrigatorio className="col-6" erro={erros.nome}>{p => <input {...p} className="input" maxLength={120} placeholder="Ex.: Templo principal" value={form.nome} onChange={e => set('nome', e.target.value)} data-autofocus />}</Campo>
        <Campo rotulo="Tipo" obrigatorio className="col-3" erro={erros.tipo}>
          {p => <select {...p} className="select" value={form.tipo} onChange={e => set('tipo', e.target.value)}>{opcoes(ROTULO_TIPO_LOCAL).map(([v, r]) => <option key={v} value={v}>{r}</option>)}</select>}
        </Campo>
        <Campo rotulo="Capacidade" opcional className="col-3" erro={erros.capacidade}>{p => <input {...p} className="input" inputMode="numeric" value={form.capacidade} onChange={e => set('capacidade', e.target.value.replace(/\D/g, '').slice(0, 6))} />}</Campo>
        <div className="col-12 form-section-titulo">
          <span className="field-label">Endereço</span> <span className="muted small">{form.tipo === 'Externo' ? '(obrigatório para local externo)' : '(opcional; em branco usa o da congregação)'}</span>
        </div>
        <div className="col-12"><CamposEndereco valor={endereco} onChange={v => { setEndereco(v); limpar('endereco.logradouro'); }} erros={erros} /></div>
        <Campo rotulo="Observações" opcional className="col-12" erro={erros.observacoes}>{p => <textarea {...p} className="textarea" rows={2} maxLength={500} value={form.observacoes} onChange={e => set('observacoes', e.target.value)} />}</Campo>
      </form>
    </Modal>
  );
}
