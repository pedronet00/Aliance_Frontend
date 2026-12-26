import { CalendarRange, MapPin, Palette } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { ajudaConfiguracoesCultos } from '../../ajuda/cultos';
import { PageHeader } from '../../components/comum/PageHeader';
import { Tabs, type Aba } from '../../components/comum/Tabs';
import { AbaLocais } from '../../components/cultos/AbaLocais';
import { AbaProgramacoes } from '../../components/cultos/AbaProgramacoes';
import { AbaTiposCulto } from '../../components/cultos/AbaTiposCulto';

type IdAba = 'programacoes' | 'tipos' | 'locais';
const ABAS: Aba<IdAba>[] = [
  { id: 'programacoes', rotulo: 'Programações semanais', icone: <CalendarRange size={16} /> },
  { id: 'tipos', rotulo: 'Tipos de culto', icone: <Palette size={16} /> },
  { id: 'locais', rotulo: 'Locais', icone: <MapPin size={16} /> },
];

export function ConfiguracoesCultos() {
  const [params, setParams] = useSearchParams();
  const pedida = params.get('aba') as IdAba | null;
  const ativa: IdAba = ABAS.some(a => a.id === pedida) ? pedida! : 'programacoes';
  return (
    <div className="page">
      <PageHeader ajuda={ajudaConfiguracoesCultos()} titulo="Configurações de cultos" descricao="O que se repete toda semana, os tipos de culto e onde eles acontecem." voltar={{ para: '/cultos', rotulo: 'Agenda' }} />
      <Tabs abas={ABAS} ativa={ativa} onMudar={a => setParams(a === 'programacoes' ? {} : { aba: a }, { replace: true })} rotulo="Configurações" idBase="config-cultos" />
      <div role="tabpanel" id={`config-cultos-painel-${ativa}`} aria-labelledby={`config-cultos-aba-${ativa}`} key={ativa}>
        {ativa === 'programacoes' && <AbaProgramacoes />}
        {ativa === 'tipos' && <AbaTiposCulto />}
        {ativa === 'locais' && <AbaLocais />}
      </div>
    </div>
  );
}
