import { CheckCheck } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { formatarHora, paraDataHoraIso } from '../../../utils/formatters';
import './PreviaWhatsApp.css';

const TAGS = { '*': 'strong', _: 'em', '~': 's' } as const;

/** *negrito*, _itálico_ e ~riscado~, só na mesma linha e colados ao texto, como no WhatsApp. */
function formatar(texto: string): ReactNode[] {
  const partes: ReactNode[] = [];
  let fim = 0;
  for (const m of texto.matchAll(/(?<![\p{L}\p{N}])([*_~])(?!\s)([^\n]*?\S)\1(?![\p{L}\p{N}])/gu)) {
    const Tag = TAGS[m[1] as keyof typeof TAGS];
    partes.push(texto.slice(fim, m.index), <Tag key={m.index}>{formatar(m[2])}</Tag>);
    fim = m.index + m[0].length;
  }
  partes.push(texto.slice(fim));
  return partes;
}

/** Como a mensagem vai aparecer na conversa. */
export function PreviaWhatsApp({ texto }: { texto: string }) {
  const [hora] = useState(() => formatarHora(paraDataHoraIso(new Date())));
  const conteudo = texto.trim();
  return (
    <div className="previa-whats" role="region" aria-label="Prévia no WhatsApp" tabIndex={0}>
      {conteudo ? (
        <div className="previa-whats-balao">
          <p className="previa-whats-texto">{formatar(conteudo)}</p>
          <span className="previa-whats-hora" aria-hidden="true">{hora} <CheckCheck size={15} /></span>
        </div>
      ) : <p className="previa-whats-vazia">A prévia da mensagem aparece aqui.</p>}
    </div>
  );
}
