import simboloEscuro from '../../../assets/brand/simbolo-escuro.png';
import simboloClaro from '../../../assets/brand/simbolo-claro.png';
import './Carregando.css';

/** Tela cheia com o símbolo da marca (abertura do app). */
export function TelaCarregando({ mensagem = 'Carregando…' }: { mensagem?: string }) {
  return (
    <div className="tela-carregando" role="status" aria-live="polite">
      <img src={simboloEscuro} alt="" className="tela-carregando-simbolo so-claro" />
      <img src={simboloClaro} alt="" className="tela-carregando-simbolo so-escuro" />
      <span className="sr-only">{mensagem}</span>
    </div>
  );
}

/** Indicador de carregamento dentro de uma área da página. */
export function Carregando({ mensagem = 'Carregando…', compacto = false }: { mensagem?: string; compacto?: boolean }) {
  return (
    <div className={`carregando ${compacto ? 'compacto' : ''}`} role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <span>{mensagem}</span>
    </div>
  );
}

/** Linhas de esqueleto para listas e tabelas. */
export function Esqueleto({ linhas = 5, altura = 44 }: { linhas?: number; altura?: number }) {
  return (
    <div className="esqueleto" aria-hidden="true">
      {Array.from({ length: linhas }, (_, i) => <div key={i} className="skeleton" style={{ height: altura }} />)}
    </div>
  );
}
