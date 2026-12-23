import { AlertTriangle, RotateCw } from 'lucide-react';
import { errorCode, errorMessage } from '../../../utils/apiErrors';
import { EmptyState } from './EmptyState';

/** Estado de erro ao carregar dados, com opção de tentar de novo. */
export function ErroCarregamento({ erro, onTentar, compacto }: { erro: unknown; onTentar?: () => void; compacto?: boolean }) {
  const semPermissao = errorCode(erro) === 'FORBIDDEN';
  return (
    <EmptyState
      icone={AlertTriangle}
      compacto={compacto}
      titulo={semPermissao ? 'Sem permissão para ver estes dados' : 'Não foi possível carregar'}
      descricao={errorMessage(erro, 'Tente novamente em instantes.')}
      acao={onTentar && !semPermissao && (
        <button type="button" className="btn btn-secondary btn-sm" onClick={onTentar}>
          <RotateCw size={15} /> Tentar de novo
        </button>
      )}
    />
  );
}
