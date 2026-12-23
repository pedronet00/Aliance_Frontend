import { MailWarning, Send, X } from 'lucide-react';
import type { AvisoEscala as Aviso } from '../../../domain/models/ministerio';

/** A mesma pessoa pode vir de duas escalas do culto. */
const nomes = (lista: string[]) => [...new Set(lista)].join(', ');

/** Quem recebeu (ou não) o e-mail que uma ação na escala disparou. Sem nada a dizer, não aparece. */
export function AvisoEscala({ titulo, aviso: a, podeReenviar = false, onFechar }: { titulo: string; aviso: Aviso; podeReenviar?: boolean; onFechar: () => void }) {
  const problema = a.semEmail.length > 0 || a.falhasEnvio > 0;
  if (!problema && a.notificados === 0) return null;
  return (
    <div className={`alert ${problema ? 'alert-gold' : 'alert-success'}`} role="status">
      {problema ? <MailWarning size={18} aria-hidden="true" /> : <Send size={18} aria-hidden="true" />}
      <div style={{ flex: 1 }}>
        <strong>{titulo} {a.notificados === 0 ? 'Nenhum e-mail enviado.' : `E-mail enviado para ${a.notificados} ${a.notificados === 1 ? 'pessoa' : 'pessoas'}.`}</strong>
        {problema && (
          <ul>
            {a.semEmail.length > 0 && <li>Sem e-mail cadastrado, avise pessoalmente: {nomes(a.semEmail)}.</li>}
            {a.falhasEnvio > 0 && <li>O envio falhou para {nomes(a.falhas)}. {podeReenviar ? 'Tente reenviar ou avise por outro meio.' : 'Avise por outro meio.'}</li>}
          </ul>
        )}
      </div>
      <button type="button" className="btn btn-ghost btn-icon btn-sm" onClick={onFechar} aria-label="Fechar aviso"><X size={16} /></button>
    </div>
  );
}
