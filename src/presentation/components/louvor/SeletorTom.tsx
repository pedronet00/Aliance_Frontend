import { TONS } from '../../../utils/louvor';

interface Props {
  valor: string;
  onChange: (tom: string) => void;
  rotuloVazio: string;
  id?: string;
  'aria-label'?: string;
  'aria-invalid'?: boolean;
  'aria-describedby'?: string;
}

export function SeletorTom({ valor, onChange, rotuloVazio, ...aria }: Props) {
  const conhecido = !valor || TONS.maiores.includes(valor) || TONS.menores.includes(valor);
  return (
    <select className="select" value={valor} onChange={e => onChange(e.target.value)} {...aria}>
      <option value="">{rotuloVazio}</option>
      {!conhecido && <option value={valor}>{valor}</option>}
      <optgroup label="Maiores">{TONS.maiores.map(t => <option key={t} value={t}>{t}</option>)}</optgroup>
      <optgroup label="Menores">{TONS.menores.map(t => <option key={t} value={t}>{t}</option>)}</optgroup>
    </select>
  );
}
