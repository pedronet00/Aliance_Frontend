import { ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../../components/comum/EmptyState';
import './Sistema.css';

export function SemPermissao() {
  return (
    <div className="pagina-sistema">
      <EmptyState
        icone={ShieldAlert}
        titulo="Você não tem acesso a esta área"
        descricao="Seu perfil não inclui esta parte do sistema. Se precisar dela, peça ao administrador da igreja para ajustar seus perfis de acesso."
        acao={<Link to="/" className="btn btn-primary">Ir para o início</Link>}
      />
    </div>
  );
}
