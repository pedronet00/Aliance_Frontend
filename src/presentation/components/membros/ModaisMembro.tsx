import { useCallback, useState, type FormEvent, type ReactNode } from 'react';
import toast from 'react-hot-toast';
import { useFetch } from '../../../application/hooks/useFetch';
import type { SituacaoMembro, StatusMembro } from '../../../domain/models/enums';
import type { MembroResponse } from '../../../domain/models/membro';
import { opcoes, ROTULO_SITUACAO, ROTULO_STATUS_MEMBRO } from '../../../domain/models/rotulos';
import { cargoService, membroService } from '../../../infrastructure/api/membroService';
import { tratarErro } from '../../../utils/apiErrors';
import { hojeIso } from '../../../utils/formatters';
import { lerMoeda, mascaraMoeda, moedaParaCampo } from '../../../utils/masks';
import { Botao } from '../comum/Botao';
import { Campo } from '../comum/Campo';
import { Modal } from '../comum/Modal';
import { SeletorCongregacao } from '../comum/SeletorCongregacao';

export type AcaoMembro = 'situacao' | 'status' | 'congregacao' | 'cargo' | 'dizimista';

interface Props {
  acao: AcaoMembro | null;
  membro: MembroResponse;
  onFechar: () => void;
  onSalvo: (membro: MembroResponse) => void;
}

/** Ações que mudam dados controlados da ficha (cada uma gera registro no histórico). */
export function ModaisMembro({ acao, membro, onFechar, onSalvo }: Props) {
  if (!acao) return null;
  const props = { membro, onFechar, onSalvo };
  switch (acao) {
    case 'situacao': return <ModalSituacao {...props} />;
    case 'status': return <ModalStatus {...props} />;
    case 'congregacao': return <ModalCongregacao {...props} />;
    case 'cargo': return <ModalCargo {...props} />;
    case 'dizimista': return <ModalDizimista {...props} />;
  }
}

type PropsModal = Omit<Props, 'acao'>;

function ModalBase({ titulo, descricao, onFechar, salvando, onSalvar, children, textoSalvar = 'Salvar' }: {
  titulo: string; descricao?: string; onFechar: () => void; salvando: boolean; onSalvar: () => void; children: ReactNode; textoSalvar?: string;
}) {
  const enviar = (e: FormEvent) => { e.preventDefault(); onSalvar(); };
  return (
    <Modal
      aberto titulo={titulo} descricao={descricao} onFechar={onFechar} bloqueado={salvando} tamanho="sm"
      rodape={<>
        <Botao variante="secondary" onClick={onFechar} disabled={salvando}>Cancelar</Botao>
        <Botao type="submit" form="form-acao-membro" carregando={salvando}>{textoSalvar}</Botao>
      </>}
    >
      <form id="form-acao-membro" className="stack" onSubmit={enviar} noValidate>{children}</form>
    </Modal>
  );
}

function useSalvar(onSalvo: (m: MembroResponse) => void, mensagem: string) {
  const [salvando, setSalvando] = useState(false);
  const executar = async (acao: () => Promise<MembroResponse>) => {
    setSalvando(true);
    try {
      const m = await acao();
      toast.success(mensagem);
      onSalvo(m);
    } catch (err) {
      tratarErro(err, 'Não foi possível salvar.');
      setSalvando(false);
    }
  };
  return { salvando, executar };
}

function ModalSituacao({ membro, onFechar, onSalvo }: PropsModal) {
  const [situacao, setSituacao] = useState<SituacaoMembro>(membro.situacao);
  const { salvando, executar } = useSalvar(onSalvo, 'Situação alterada.');
  return (
    <ModalBase titulo="Alterar situação" descricao="Relação da pessoa com a igreja (membro, congregado ou visitante)." onFechar={onFechar} salvando={salvando}
      onSalvar={() => executar(() => membroService.alterarSituacao(membro.id, situacao))}>
      <Campo rotulo="Situação">
        {p => (
          <select {...p} className="select" value={situacao} onChange={e => setSituacao(e.target.value as SituacaoMembro)} data-autofocus>
            {opcoes(ROTULO_SITUACAO).map(([v, r]) => <option key={v} value={v}>{r}</option>)}
          </select>
        )}
      </Campo>
    </ModalBase>
  );
}

function ModalStatus({ membro, onFechar, onSalvo }: PropsModal) {
  const [status, setStatus] = useState<StatusMembro>(membro.status);
  const [motivo, setMotivo] = useState('');
  const [data, setData] = useState(hojeIso());
  const { salvando, executar } = useSalvar(onSalvo, 'Status alterado.');
  return (
    <ModalBase titulo="Alterar status" descricao="Inativar, disciplinar, registrar transferência ou falecimento. Fica registrado no histórico." onFechar={onFechar} salvando={salvando}
      onSalvar={() => executar(() => membroService.alterarStatus(membro.id, { status, motivo: motivo.trim() || null, data: data || null }))}>
      <Campo rotulo="Novo status">
        {p => (
          <select {...p} className="select" value={status} onChange={e => setStatus(e.target.value as StatusMembro)} data-autofocus>
            {opcoes(ROTULO_STATUS_MEMBRO).map(([v, r]) => <option key={v} value={v}>{r}</option>)}
          </select>
        )}
      </Campo>
      <Campo rotulo="Data" dica="Quando a mudança aconteceu.">
        {p => <input {...p} type="date" className="input" value={data} onChange={e => setData(e.target.value)} />}
      </Campo>
      <Campo rotulo="Motivo" opcional>
        {p => <textarea {...p} className="textarea" rows={3} value={motivo} onChange={e => setMotivo(e.target.value)} />}
      </Campo>
    </ModalBase>
  );
}

function ModalCongregacao({ membro, onFechar, onSalvo }: PropsModal) {
  const [congregacaoId, setCongregacaoId] = useState('');
  const [erro, setErro] = useState<string>();
  const { salvando, executar } = useSalvar(onSalvo, 'Membro transferido de congregação.');
  return (
    <ModalBase titulo="Transferir de congregação" descricao={`Hoje em: ${membro.congregacaoNome}.`} onFechar={onFechar} salvando={salvando} textoSalvar="Transferir"
      onSalvar={() => {
        if (!congregacaoId) return setErro('Selecione a congregação de destino.');
        if (congregacaoId === membro.congregacaoId) return setErro('A pessoa já está nesta congregação.');
        executar(() => membroService.transferirCongregacao(membro.id, congregacaoId));
      }}>
      <Campo rotulo="Nova congregação" erro={erro}>
        {p => <SeletorCongregacao {...p} rotuloTodas="" valor={congregacaoId} onChange={v => { setCongregacaoId(v); setErro(undefined); }} />}
      </Campo>
    </ModalBase>
  );
}

function ModalCargo({ membro, onFechar, onSalvo }: PropsModal) {
  const [cargoId, setCargoId] = useState(membro.cargoEclesiasticoId ?? '');
  const carregar = useCallback(() => cargoService.listar(), []);
  const { data: cargos } = useFetch(carregar);
  const { salvando, executar } = useSalvar(onSalvo, 'Cargo atualizado.');
  return (
    <ModalBase titulo="Cargo eclesiástico" onFechar={onFechar} salvando={salvando}
      onSalvar={() => executar(() => membroService.definirCargo(membro.id, cargoId || null))}>
      <Campo rotulo="Cargo" dica="Os cargos são cadastrados em Membros › Cargos.">
        {p => (
          <select {...p} className="select" value={cargoId} onChange={e => setCargoId(e.target.value)} data-autofocus>
            <option value="">Sem cargo</option>
            {(cargos ?? []).map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
          </select>
        )}
      </Campo>
    </ModalBase>
  );
}

function ModalDizimista({ membro, onFechar, onSalvo }: PropsModal) {
  const [dizimista, setDizimista] = useState(membro.dizimista);
  const [valor, setValor] = useState(moedaParaCampo(membro.valorReferenciaDizimo));
  const { salvando, executar } = useSalvar(onSalvo, 'Dados de dízimo atualizados.');
  return (
    <ModalBase titulo="Dizimista" descricao="Marca quem é dizimista para acompanhar a regularidade do dízimo." onFechar={onFechar} salvando={salvando}
      onSalvar={() => executar(() => membroService.definirDizimista(membro.id, { dizimista, valorReferencia: dizimista ? lerMoeda(valor) : null }))}>
      <label className="check"><input type="checkbox" checked={dizimista} onChange={e => setDizimista(e.target.checked)} data-autofocus /> É dizimista</label>
      {dizimista && (
        <Campo rotulo="Valor de referência" opcional dica="Valor que a pessoa costuma entregar. Ajuda a acompanhar, não é cobrança.">
          {p => (
            <div className="input-group">
              <span className="input-prefix">R$</span>
              <input {...p} className="input com-prefixo" inputMode="numeric" value={valor} onChange={e => setValor(mascaraMoeda(e.target.value))} />
            </div>
          )}
        </Campo>
      )}
    </ModalBase>
  );
}
