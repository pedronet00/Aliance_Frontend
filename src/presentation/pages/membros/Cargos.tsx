import { Award, Pencil, Plus, Power } from 'lucide-react';
import { useCallback, useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { useErrosCampo } from '../../../application/hooks/useErrosCampo';
import { useFetch } from '../../../application/hooks/useFetch';
import type { CargoResponse } from '../../../domain/models/membro';
import { cargoService } from '../../../infrastructure/api/membroService';
import { confirmAction } from '../../../utils/alerts';
import { tratarErro } from '../../../utils/apiErrors';
import { ajudaCargos } from '../../ajuda/membros';
import { Badge } from '../../components/comum/Badge';
import { Botao } from '../../components/comum/Botao';
import { Campo } from '../../components/comum/Campo';
import { Esqueleto } from '../../components/comum/Carregando';
import { EmptyState } from '../../components/comum/EmptyState';
import { ErroCarregamento } from '../../components/comum/ErroCarregamento';
import { Modal } from '../../components/comum/Modal';
import { PageHeader } from '../../components/comum/PageHeader';

export function Cargos() {
  const [incluirInativos, setIncluirInativos] = useState(false);
  const carregar = useCallback(() => cargoService.listar(incluirInativos), [incluirInativos]);
  const { data, erro, recarregar } = useFetch(carregar);
  const [editando, setEditando] = useState<CargoResponse | 'novo' | null>(null);

  const alternar = async (c: CargoResponse) => {
    if (c.ativo && !await confirmAction({
      title: `Desativar o cargo ${c.nome}?`,
      text: c.membrosAtivos ? `${c.membrosAtivos} pessoa(s) têm este cargo hoje. Elas mantêm o cargo, mas ele deixa de aparecer para novos cadastros.` : 'Ele deixa de aparecer para novos cadastros.',
      confirmText: 'Desativar', danger: true,
    })) return;
    try {
      await cargoService.alterarStatus(c.id, !c.ativo);
      toast.success(c.ativo ? 'Cargo desativado.' : 'Cargo reativado.');
      recarregar();
    } catch (err) {
      tratarErro(err, 'Não foi possível alterar o cargo.');
    }
  };

  const lista = [...(data ?? [])].sort((a, b) => a.ordem - b.ordem || a.nome.localeCompare(b.nome));

  return (
    <div className="page page-narrow">
      <PageHeader
        ajuda={ajudaCargos()}
        titulo="Cargos eclesiásticos"
        descricao="Pastor, presbítero, diácono... A ordem define como aparecem nas listas."
        voltar={{ para: '/membros', rotulo: 'Membros' }}
        acoes={<Botao icone={<Plus size={17} />} onClick={() => setEditando('novo')}>Novo cargo</Botao>}
      />
      <div className="card">
        <div className="card-header">
          <label className="check small"><input type="checkbox" checked={incluirInativos} onChange={e => setIncluirInativos(e.target.checked)} /> Mostrar desativados</label>
        </div>
        {erro ? <ErroCarregamento erro={erro} onTentar={recarregar} />
          : !data ? <Esqueleto linhas={4} />
          : lista.length === 0 ? <EmptyState icone={Award} titulo="Nenhum cargo cadastrado" descricao="Cadastre os cargos usados na igreja para atribuí-los aos membros." acao={<Botao icone={<Plus size={17} />} onClick={() => setEditando('novo')}>Novo cargo</Botao>} />
          : (
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th style={{ width: 70 }}>Ordem</th><th>Cargo</th><th className="text-right">Pessoas ativas</th><th>Situação</th><th className="acoes-col"><span className="sr-only">Ações</span></th></tr></thead>
                <tbody>
                  {lista.map(c => (
                    <tr key={c.id}>
                      <td className="num">{c.ordem}</td>
                      <td className="cell-main">{c.nome}</td>
                      <td className="text-right num">{c.membrosAtivos}</td>
                      <td>{c.ativo ? <Badge tom="success" ponto>Ativo</Badge> : <Badge ponto>Desativado</Badge>}</td>
                      <td className="acoes-col">
                        <Botao variante="ghost" tamanho="sm" icone={<Pencil size={15} />} onClick={() => setEditando(c)}>Editar</Botao>
                        <Botao variante={c.ativo ? 'danger-ghost' : 'ghost'} tamanho="sm" icone={<Power size={15} />} onClick={() => alternar(c)}>{c.ativo ? 'Desativar' : 'Reativar'}</Botao>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
      </div>
      {editando && <ModalCargo cargo={editando === 'novo' ? null : editando} proximaOrdem={(lista.at(-1)?.ordem ?? 0) + 1} onFechar={() => setEditando(null)} onSalvo={() => { setEditando(null); recarregar(); }} />}
    </div>
  );
}

function ModalCargo({ cargo, proximaOrdem, onFechar, onSalvo }: { cargo: CargoResponse | null; proximaOrdem: number; onFechar: () => void; onSalvo: () => void }) {
  const [nome, setNome] = useState(cargo?.nome ?? '');
  const [ordem, setOrdem] = useState(String(cargo?.ordem ?? proximaOrdem));
  const [salvando, setSalvando] = useState(false);
  const { erros, setErros, tratar } = useErrosCampo();

  const salvar = async (e: FormEvent) => {
    e.preventDefault();
    const novos: Record<string, string> = {};
    if (!nome.trim()) novos.nome = 'Informe o nome do cargo.';
    if (!/^\d+$/.test(ordem)) novos.ordem = 'Use um número inteiro.';
    setErros(novos);
    if (Object.keys(novos).length) return;
    setSalvando(true);
    try {
      const dados = { nome: nome.trim(), ordem: Number(ordem) };
      if (cargo) await cargoService.atualizar(cargo.id, dados); else await cargoService.criar(dados);
      toast.success(cargo ? 'Cargo atualizado.' : 'Cargo cadastrado.');
      onSalvo();
    } catch (err) {
      tratar(err, 'Não foi possível salvar o cargo.');
      setSalvando(false);
    }
  };

  return (
    <Modal aberto titulo={cargo ? 'Editar cargo' : 'Novo cargo'} onFechar={onFechar} bloqueado={salvando} tamanho="sm"
      rodape={<><Botao variante="secondary" onClick={onFechar} disabled={salvando}>Cancelar</Botao><Botao type="submit" form="form-cargo" carregando={salvando}>Salvar</Botao></>}>
      <form id="form-cargo" className="form-grid" onSubmit={salvar} noValidate>
        <Campo rotulo="Nome" obrigatorio className="col-8" erro={erros.nome}>
          {p => <input {...p} className="input" value={nome} onChange={e => setNome(e.target.value)} data-autofocus />}
        </Campo>
        <Campo rotulo="Ordem" className="col-4" erro={erros.ordem}>
          {p => <input {...p} className="input" inputMode="numeric" value={ordem} onChange={e => setOrdem(e.target.value.replace(/\D/g, ''))} />}
        </Campo>
      </form>
    </Modal>
  );
}
