import { UFS, type EnderecoForm } from '../../../utils/endereco';
import { mascaraCep } from '../../../utils/masks';
import { Campo } from './Campo';

interface Props {
  valor: EnderecoForm;
  onChange: (valor: EnderecoForm) => void;
  erros?: Record<string, string>;
  prefixo?: string;
}

export function CamposEndereco({ valor, onChange, erros = {}, prefixo = 'endereco' }: Props) {
  const set = (campo: keyof EnderecoForm, v: string) => onChange({ ...valor, [campo]: v });
  const erro = (campo: string) => erros[`${prefixo}.${campo}`];
  return (
    <div className="form-grid">
      <Campo rotulo="CEP" className="col-3" erro={erro('cep')}>
        {p => <input {...p} className="input" inputMode="numeric" autoComplete="postal-code" placeholder="00000-000" value={valor.cep} onChange={e => set('cep', mascaraCep(e.target.value))} />}
      </Campo>
      <Campo rotulo="Rua / logradouro" className="col-6" erro={erro('logradouro')}>
        {p => <input {...p} className="input" autoComplete="address-line1" value={valor.logradouro} onChange={e => set('logradouro', e.target.value)} />}
      </Campo>
      <Campo rotulo="Número" className="col-3" erro={erro('numero')}>
        {p => <input {...p} className="input" value={valor.numero} onChange={e => set('numero', e.target.value)} />}
      </Campo>
      <Campo rotulo="Complemento" className="col-4" erro={erro('complemento')}>
        {p => <input {...p} className="input" autoComplete="address-line2" value={valor.complemento} onChange={e => set('complemento', e.target.value)} />}
      </Campo>
      <Campo rotulo="Bairro" className="col-3" erro={erro('bairro')}>
        {p => <input {...p} className="input" value={valor.bairro} onChange={e => set('bairro', e.target.value)} />}
      </Campo>
      <Campo rotulo="Cidade" className="col-3" erro={erro('cidade')}>
        {p => <input {...p} className="input" autoComplete="address-level2" value={valor.cidade} onChange={e => set('cidade', e.target.value)} />}
      </Campo>
      <Campo rotulo="UF" className="col-2" erro={erro('estado')}>
        {p => (
          <select {...p} className="select" value={valor.estado} onChange={e => set('estado', e.target.value)}>
            <option value="">—</option>
            {UFS.map(uf => <option key={uf} value={uf}>{uf}</option>)}
          </select>
        )}
      </Campo>
    </div>
  );
}
