import { Eye, EyeOff } from 'lucide-react';
import { useState, type InputHTMLAttributes } from 'react';

/** Input de senha com botão de mostrar/ocultar. */
export function CampoSenha(props: InputHTMLAttributes<HTMLInputElement>) {
  const [visivel, setVisivel] = useState(false);
  return (
    <div className="senha-campo">
      <input {...props} type={visivel ? 'text' : 'password'} className="input" />
      <button type="button" className="btn btn-ghost btn-icon btn-sm" onClick={() => setVisivel(v => !v)} aria-label={visivel ? 'Ocultar senha' : 'Mostrar senha'}>
        {visivel ? <EyeOff size={17} /> : <Eye size={17} />}
      </button>
    </div>
  );
}
