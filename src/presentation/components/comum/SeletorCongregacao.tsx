import { Building } from 'lucide-react';
import { useCallback } from 'react';
import { useAuth } from '../../../application/contexts/AuthContext';
import { useFetch } from '../../../application/hooks/useFetch';
import type { Id } from '../../../domain/models/common';
import { congregacaoService } from '../../../infrastructure/api/igrejaService';

interface Props {
  valor: Id | '';
  onChange: (id: Id | '') => void;
  /** Rótulo da opção vazia. Sem ele, a escolha é obrigatória. */
  rotuloTodas?: string;
  id?: string;
  className?: string;
  'aria-label'?: string;
  'aria-invalid'?: boolean;
  'aria-describedby'?: string;
}

/**
 * Seletor de congregação. Para quem é restrito a uma congregação, mostra a dele fixa
 * (a API já filtra pelo token; o front não envia nada).
 */
export function SeletorCongregacao({ valor, onChange, rotuloTodas = 'Todas as congregações', className = '', ...aria }: Props) {
  const { congregacaoFixa } = useAuth();
  const carregar = useCallback(() => congregacaoService.listar(), []);
  const { data: congregacoes } = useFetch(congregacaoFixa ? null : carregar);

  if (congregacaoFixa) {
    return (
      <div className={`input congregacao-fixa ${className}`} id={aria.id} aria-label={aria['aria-label']} title="Seu acesso é restrito a esta congregação">
        <Building size={15} aria-hidden="true" /> {congregacaoFixa.nome}
      </div>
    );
  }

  return (
    <select className={`select ${className}`} value={valor} onChange={e => onChange(e.target.value)} {...aria}>
      {rotuloTodas !== '' ? <option value="">{rotuloTodas}</option> : <option value="" disabled>Selecione…</option>}
      {(congregacoes ?? []).map(c => <option key={c.id} value={c.id}>{c.nome}{c.ehSede ? ' (sede)' : ''}</option>)}
    </select>
  );
}
