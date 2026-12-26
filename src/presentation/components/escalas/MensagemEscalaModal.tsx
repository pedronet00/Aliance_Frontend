import { Copy } from 'lucide-react';
import { useCallback, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { useFetch } from '../../../application/hooks/useFetch';
import type { Id } from '../../../domain/models/common';
import type { EscalaDoCultoResponse } from '../../../domain/models/culto';
import type { EscalaResponse } from '../../../domain/models/ministerio';
import { escalaService } from '../../../infrastructure/api/ministerioService';
import { escalados, montarMensagemEscala } from '../../../utils/mensagemEscala';
import { Botao } from '../comum/Botao';
import { Campo } from '../comum/Campo';
import { Esqueleto } from '../comum/Carregando';
import { ErroCarregamento } from '../comum/ErroCarregamento';
import { Modal } from '../comum/Modal';
import { PreviaWhatsApp } from './PreviaWhatsApp';
import './Escalas.css';

/** Mensagem de aviso de uma ou mais escalas do mesmo culto ou evento, pronta para copiar. */
export function MensagemEscalaModal({ escalas, onFechar }: { escalas: EscalaResponse[]; onFechar: () => void }) {
  const campo = useRef<HTMLTextAreaElement>(null);
  // Rascunho ainda pode mudar: no culto, só entra se a pessoa marcar.
  const [marcadas, setMarcadas] = useState<Id[]>(() => escalas.filter(e => escalas.length === 1 || (e.status === 'Publicada' && escalados(e).length > 0)).map(e => e.id));
  const [editado, setEditado] = useState<string | null>(null);
  const escolhidas = escalas.filter(e => marcadas.includes(e.id));
  const texto = editado ?? montarMensagemEscala(escolhidas);
  const temRascunho = escolhidas.some(e => e.status === 'Rascunho');

  const alternar = (id: Id) => {
    setMarcadas(m => (m.includes(id) ? m.filter(x => x !== id) : [...m, id]));
    setEditado(null);
  };

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(texto);
      toast.success('Mensagem copiada.');
      onFechar();
    } catch {
      // Sem permissão ou fora de HTTPS: deixa selecionado para copiar à mão.
      campo.current?.focus();
      campo.current?.select();
      toast.error('Não foi possível copiar. O texto está selecionado: copie manualmente.');
    }
  };

  return (
    <Modal aberto tamanho="lg" titulo="Mensagem de aviso" descricao="Copie e cole no grupo da equipe. Nada é enviado por aqui." onFechar={onFechar}
      rodape={<><Botao variante="secondary" onClick={onFechar}>Fechar</Botao><Botao icone={<Copy size={16} />} disabled={!texto.trim()} onClick={copiar}>Copiar mensagem</Botao></>}>
      <div className="stack">
        {escalas.length > 1 && (
          <fieldset className="escala-tipo">
            <legend className="field-label">Escalas na mensagem</legend>
            {escalas.map(e => {
              const vazia = escalados(e).length === 0;
              return (
                <label key={e.id} className="check">
                  <input type="checkbox" checked={marcadas.includes(e.id)} disabled={vazia} onChange={() => alternar(e.id)} />
                  {' '}{e.ministerio}{vazia ? ' (ninguém escalado)' : e.status === 'Rascunho' ? ' (rascunho)' : ''}
                </label>
              );
            })}
          </fieldset>
        )}
        {temRascunho && <div className="alert alert-gold"><div>Há escala em rascunho nesta mensagem: ela ainda pode mudar, e a equipe não recebeu o e-mail para confirmar.</div></div>}
        <div className="mensagem-escala-grade">
          <Campo rotulo="Mensagem" dica="Você pode ajustar o texto antes de copiar. Quem recusou não aparece.">
            {p => <textarea {...p} ref={campo} className="textarea" rows={14} value={texto} placeholder={escalas.length > 1 ? 'Marque ao menos uma escala.' : 'Ninguém escalado.'} onChange={e => setEditado(e.target.value)} />}
          </Campo>
          <div className="mensagem-escala-previa">
            <span className="field-label" aria-hidden="true">Como fica no WhatsApp</span>
            <PreviaWhatsApp texto={texto} />
          </div>
        </div>
      </div>
    </Modal>
  );
}

/** No culto só há o resumo das escalas: busca as pessoas antes de montar a mensagem. */
export function MensagemCultoModal({ escalas, onFechar }: { escalas: EscalaDoCultoResponse[]; onFechar: () => void }) {
  const carregar = useCallback(() => Promise.all(escalas.map(e => escalaService.obter(e.id))), [escalas]);
  const { data, erro, recarregar } = useFetch(carregar);
  if (data) return <MensagemEscalaModal escalas={data} onFechar={onFechar} />;
  return (
    <Modal aberto tamanho="lg" titulo="Mensagem de aviso" onFechar={onFechar}>
      {erro ? <ErroCarregamento erro={erro} onTentar={recarregar} compacto /> : <Esqueleto linhas={6} />}
    </Modal>
  );
}
