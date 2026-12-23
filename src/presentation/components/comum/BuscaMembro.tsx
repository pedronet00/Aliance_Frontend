import { Search, X } from 'lucide-react';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useDebounce } from '../../../application/hooks/useDebounce';
import { useFetch } from '../../../application/hooks/useFetch';
import type { Id } from '../../../domain/models/common';
import type { SituacaoMembro } from '../../../domain/models/enums';
import type { MembroResumoResponse } from '../../../domain/models/membro';
import { ROTULO_SITUACAO } from '../../../domain/models/rotulos';
import { membroService } from '../../../infrastructure/api/membroService';
import './BuscaMembro.css';

export interface MembroSelecionado {
  id: Id;
  nome: string;
  detalhe?: string;
}

interface Props {
  valor: MembroSelecionado | null;
  onChange: (membro: MembroSelecionado | null, resumo?: MembroResumoResponse) => void;
  placeholder?: string;
  /** Ids que não devem aparecer (ex.: o próprio membro, quem já está na lista). */
  excluir?: Id[];
  situacao?: SituacaoMembro;
  congregacaoId?: Id;
  /** Por padrão, só cadastros ativos. */
  incluirInativos?: boolean;
  id?: string;
  autoFocus?: boolean;
  'aria-invalid'?: boolean;
  'aria-describedby'?: string;
}

/** Campo de busca de membro por nome (combobox acessível). */
export function BuscaMembro({
  valor, onChange, placeholder = 'Digite o nome…', excluir = [], situacao, congregacaoId, incluirInativos, id, autoFocus, ...aria
}: Props) {
  const idLista = useId();
  const [texto, setTexto] = useState('');
  const [aberto, setAberto] = useState(false);
  const [ativo, setAtivo] = useState(0);
  const busca = useDebounce(texto.trim(), 250);
  const raiz = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  const carregar = useCallback(
    () => membroService.listar({ busca, tamanhoPagina: 12, situacao, congregacaoId, status: incluirInativos ? undefined : 'Ativo' }),
    [busca, situacao, congregacaoId, incluirInativos],
  );
  const { data, carregando } = useFetch(aberto && busca.length >= 2 ? carregar : null);
  const opcoes = (data?.itens ?? []).filter(m => !excluir.includes(m.id));

  useEffect(() => {
    if (!aberto) return;
    const fora = (e: MouseEvent) => { if (!raiz.current?.contains(e.target as Node)) setAberto(false); };
    document.addEventListener('mousedown', fora);
    return () => document.removeEventListener('mousedown', fora);
  }, [aberto]);

  const escolher = (m: MembroResumoResponse) => {
    onChange({ id: m.id, nome: m.nome, detalhe: m.congregacaoNome }, m);
    setTexto('');
    setAberto(false);
  };

  const aoTeclar = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setAberto(true); setAtivo(a => Math.min(a + 1, opcoes.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setAtivo(a => Math.max(a - 1, 0)); }
    else if (e.key === 'Enter' && aberto && opcoes[ativo]) { e.preventDefault(); escolher(opcoes[ativo]); }
    else if (e.key === 'Escape' && aberto) { e.stopPropagation(); setAberto(false); }
  };

  if (valor) {
    return (
      <div className="busca-membro-escolhido" id={id}>
        <span className="busca-membro-nome">{valor.nome}{valor.detalhe && <span className="muted"> · {valor.detalhe}</span>}</span>
        <button
          type="button" className="btn btn-ghost btn-icon btn-sm" aria-label={`Remover ${valor.nome}`}
          onClick={() => { onChange(null); window.setTimeout(() => input.current?.focus(), 0); }}
        >
          <X size={16} />
        </button>
      </div>
    );
  }

  const mostrarLista = aberto && busca.length >= 2;
  return (
    <div className="busca-membro" ref={raiz}>
      <div className="input-group">
        <Search size={16} aria-hidden="true" />
        <input
          ref={input}
          id={id}
          className="input"
          type="text"
          role="combobox"
          aria-expanded={mostrarLista}
          aria-controls={idLista}
          aria-autocomplete="list"
          aria-activedescendant={mostrarLista && opcoes[ativo] ? `${idLista}-${opcoes[ativo].id}` : undefined}
          autoComplete="off"
          autoFocus={autoFocus}
          placeholder={placeholder}
          value={texto}
          onChange={e => { setTexto(e.target.value); setAberto(true); setAtivo(0); }}
          onFocus={() => setAberto(true)}
          onKeyDown={aoTeclar}
          {...aria}
        />
      </div>
      {mostrarLista && (
        <ul className="busca-membro-lista" id={idLista} role="listbox">
          {carregando && !data ? <li className="busca-membro-vazio">Buscando…</li>
            : opcoes.length === 0 ? <li className="busca-membro-vazio">Ninguém encontrado com “{busca}”.</li>
            : opcoes.map((m, i) => (
              <li
                key={m.id}
                id={`${idLista}-${m.id}`}
                role="option"
                aria-selected={i === ativo}
                className={i === ativo ? 'ativo' : ''}
                onMouseDown={e => { e.preventDefault(); escolher(m); }}
                onMouseEnter={() => setAtivo(i)}
              >
                <span className="busca-membro-opcao-nome">{m.nome}</span>
                <span className="busca-membro-opcao-sub">{ROTULO_SITUACAO[m.situacao]} · {m.congregacaoNome}{m.idade != null ? ` · ${m.idade} anos` : ''}</span>
              </li>
            ))}
        </ul>
      )}
    </div>
  );
}
