import { X } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import type { ClasseResponse } from '../../../domain/models/ebd';
import { ebdService } from '../../../infrastructure/api/ebdService';
import { tratarErro } from '../../../utils/apiErrors';
import { Botao } from '../comum/Botao';
import { BuscaMembro } from '../comum/BuscaMembro';
import { Campo } from '../comum/Campo';
import { Modal } from '../comum/Modal';

export function ProfessoresModal({ classe, onFechar, onSalvo }: { classe: ClasseResponse; onFechar: () => void; onSalvo: (c: ClasseResponse) => void }) {
  const [lista, setLista] = useState(classe.professores);
  const [salvando, setSalvando] = useState(false);
  const salvar = async () => {
    setSalvando(true);
    try {
      const salva = await ebdService.definirProfessores(classe.id, lista.map(p => p.id));
      toast.success('Professores atualizados.');
      onSalvo(salva);
    } catch (err) { tratarErro(err, 'Não foi possível salvar os professores.'); setSalvando(false); }
  };
  return (
    <Modal aberto titulo="Professores da classe" onFechar={onFechar} bloqueado={salvando}
      descricao="Quem tem usuário no sistema ligado ao cadastro de membro registra a chamada da própria classe."
      rodape={<><Botao variante="secondary" onClick={onFechar} disabled={salvando}>Cancelar</Botao><Botao onClick={salvar} carregando={salvando}>Salvar</Botao></>}>
      <div className="stack">
        <Campo rotulo="Incluir professor(a)">
          {p => <BuscaMembro {...p} valor={null} excluir={lista.map(x => x.id)} onChange={m => m && setLista(l => [...l, { id: m.id, nome: m.nome }])} />}
        </Campo>
        {lista.length === 0 ? <p className="muted small">Nenhum professor. Só a secretaria registrará a chamada.</p> : (
          <ul className="lista-simples">
            {lista.map(p => (
              <li key={p.id} style={{ padding: '8px 0' }}>
                <span className="lista-simples-principal cell-main">{p.nome}</span>
                <button type="button" className="btn btn-danger-ghost btn-icon btn-sm" aria-label={`Tirar ${p.nome}`} onClick={() => setLista(l => l.filter(x => x.id !== p.id))}><X size={16} /></button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Modal>
  );
}
