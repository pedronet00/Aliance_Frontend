import { Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../../components/comum/EmptyState';
import './Sistema.css';

export function NaoEncontrado() {
  return (
    <div className="pagina-sistema">
      <EmptyState
        icone={Compass}
        titulo="Página não encontrada"
        descricao="O endereço pode ter mudado ou estar incompleto. Use o menu ou volte para o início."
        acao={<Link to="/" className="btn btn-primary">Ir para o início</Link>}
      />
    </div>
  );
}
