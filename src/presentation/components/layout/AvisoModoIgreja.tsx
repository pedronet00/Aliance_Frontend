import { Eye, LogOut, Repeat } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../application/contexts/AuthContext';
import { errorMessage } from '../../../utils/apiErrors';

/** Faixa fixa no topo quando o SuperAdmin está dentro de uma igreja. */
export function AvisoModoIgreja() {
  const { modoIgreja, usuario, selecionarIgreja } = useAuth();
  const navigate = useNavigate();
  const [saindo, setSaindo] = useState(false);
  if (!modoIgreja) return null;

  const sair = async () => {
    setSaindo(true);
    try {
      await selecionarIgreja(null);
      navigate('/admin/igrejas', { replace: true });
      toast.success('Você saiu da igreja.');
    } catch (err) {
      toast.error(errorMessage(err, 'Não foi possível sair da igreja.'));
      setSaindo(false);
    }
  };

  return (
    <div className="aviso-modo-igreja" role="status">
      <Eye size={16} aria-hidden="true" />
      <span>Você está acessando <strong>{usuario?.igrejaNome}</strong> como equipe Aliance. Tudo o que fizer vale para esta igreja.</span>
      <div className="aviso-modo-igreja-acoes">
        <Link to="/admin/igrejas" className="aviso-link"><Repeat size={14} /> Trocar</Link>
        <button type="button" className="aviso-link" onClick={sair} disabled={saindo}><LogOut size={14} /> Sair da igreja</button>
      </div>
    </div>
  );
}
