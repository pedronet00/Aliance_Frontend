import { CircleQuestionMark } from 'lucide-react';
import { useState } from 'react';
import type { AjudaTela } from '../../ajuda/tipos';
import { Botao } from './Botao';
import { Modal } from './Modal';
import './BotaoAjuda.css';

/** O "?" ao lado do título: explica como usar a tela. */
export function BotaoAjuda({ ajuda }: { ajuda: AjudaTela }) {
  const [aberto, setAberto] = useState(false);
  const fechar = () => setAberto(false);
  return (
    <>
      <button type="button" className="btn btn-ghost btn-icon btn-sm" onClick={() => setAberto(true)} aria-haspopup="dialog" aria-label="Como usar esta tela" title="Como usar esta tela">
        <CircleQuestionMark size={19} aria-hidden="true" />
      </button>
      <Modal aberto={aberto} titulo={ajuda.titulo} descricao={ajuda.resumo} onFechar={fechar} rodape={<Botao onClick={fechar}>Entendi</Botao>}>
        <div className="ajuda-secoes">
          {ajuda.secoes.map(s => (
            <section key={s.titulo}>
              <h3>{s.titulo}</h3>
              <ul>{s.itens.map((item, i) => <li key={i}>{item}</li>)}</ul>
            </section>
          ))}
        </div>
      </Modal>
    </>
  );
}
