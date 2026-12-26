import type { ReactNode } from 'react';
import logoClara from '../../../assets/brand/logo-horizontal-clara.png';
import logoEscura from '../../../assets/brand/logo-horizontal-escura.png';
import { RodapeAgnus } from '../../components/comum/RodapeAgnus';
import './Acesso.css';

/** Moldura das telas públicas (entrar, esqueci a senha, definir senha). */
export function AcessoLayout({ titulo, descricao, children }: { titulo: string; descricao?: ReactNode; children: ReactNode }) {
  return (
    <div className="acesso">
      <aside className="acesso-marca" aria-hidden="true">
        <img src={logoClara} alt="" className="acesso-marca-logo" />
        <div className="acesso-marca-texto">
          <p className="acesso-marca-frase">Membresia, cultos, escalas e finanças da sua igreja, organizados num só lugar.</p>
          <p className="acesso-marca-sub">Feito para secretarias, tesourarias e voluntários.</p>
        </div>
      </aside>
      <main className="acesso-conteudo">
        <div className="acesso-cartao animate-in">
          <img src={logoEscura} alt="Aliance" className="acesso-logo-mobile so-claro" />
          <img src={logoClara} alt="Aliance" className="acesso-logo-mobile so-escuro" />
          <h1>{titulo}</h1>
          {descricao && <p className="acesso-descricao">{descricao}</p>}
          {children}
        </div>
        <RodapeAgnus />
      </main>
    </div>
  );
}
