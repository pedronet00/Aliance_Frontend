import { iniciais } from '../../../utils/formatters';
import './Avatar.css';

export function Avatar({ nome, tamanho = 36 }: { nome: string | null | undefined; tamanho?: number }) {
  return (
    <span className="avatar" style={{ width: tamanho, height: tamanho, fontSize: tamanho * 0.38 }} aria-hidden="true">
      {iniciais(nome)}
    </span>
  );
}
