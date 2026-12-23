import { addMonths, endOfMonth, format, startOfMonth } from 'date-fns';
import { CheckCircle2 } from 'lucide-react';
import { useCallback, useState, type FormEvent } from 'react';
import { useErrosCampo } from '../../../application/hooks/useErrosCampo';
import { useFetch } from '../../../application/hooks/useFetch';
import type { GerarCultosResponse } from '../../../domain/models/culto';
import { ROTULO_DIA_SEMANA } from '../../../domain/models/rotulos';
import { programacaoService } from '../../../infrastructure/api/cultoService';
import { formatarHoraSimples, paraDataIso } from '../../../utils/formatters';
import { Botao } from '../comum/Botao';
import { Campo } from '../comum/Campo';
import { Modal } from '../comum/Modal';

/** Gera os cultos de um período a partir das programações semanais (a API não duplica os que já existem). */
export function GerarCultosModal({ onFechar, onGerado }: { onFechar: () => void; onGerado: () => void }) {
  const proximo = addMonths(new Date(), 1);
  const [de, setDe] = useState(paraDataIso(startOfMonth(proximo)));
  const [ate, setAte] = useState(paraDataIso(endOfMonth(proximo)));
  const [programacaoId, setProgramacaoId] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [resultado, setResultado] = useState<GerarCultosResponse | null>(null);
  const { erros, setErros, tratar } = useErrosCampo();
  const carregar = useCallback(() => programacaoService.listar(), []);
  const { data: programacoes } = useFetch(carregar);

  const gerar = async (e: FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!de) er.de = 'Informe o início.';
    if (!ate) er.ate = 'Informe o fim.';
    else if (de && ate < de) er.ate = 'O fim deve ser depois do início.';
    else if (de && ate > format(addMonths(new Date(`${de}T00:00:00`), 6), 'yyyy-MM-dd')) er.ate = 'Gere no máximo 6 meses por vez.';
    setErros(er);
    if (Object.keys(er).length) return;
    setSalvando(true);
    try {
      setResultado(await programacaoService.gerarCultos({ de, ate, programacaoId: programacaoId || null }));
      onGerado();
    } catch (err) {
      tratar(err, 'Não foi possível gerar os cultos.');
    } finally {
      setSalvando(false);
    }
  };

  if (resultado) {
    return (
      <Modal aberto titulo="Agenda gerada" onFechar={onFechar} tamanho="sm" rodape={<Botao onClick={onFechar}>Concluir</Botao>}>
        <div className="stack">
          <div className="alert alert-success"><CheckCircle2 size={18} aria-hidden="true" /><div><strong>{resultado.gerados} {resultado.gerados === 1 ? 'culto criado' : 'cultos criados'}.</strong>{resultado.jaExistentes > 0 && ` ${resultado.jaExistentes} já existiam e foram mantidos.`}</div></div>
          {resultado.conflitos.length > 0 && (
            <div>
              <p className="small" style={{ fontWeight: 600, marginBottom: 6 }}>Não foi possível criar ({resultado.conflitos.length}):</p>
              <ul className="small muted" style={{ paddingLeft: 18, margin: 0 }}>{resultado.conflitos.map((c, i) => <li key={i}>{c}</li>)}</ul>
            </div>
          )}
        </div>
      </Modal>
    );
  }

  const ativas = programacoes ?? [];
  return (
    <Modal aberto titulo="Gerar agenda de cultos" onFechar={onFechar} bloqueado={salvando} tamanho="sm"
      descricao="Cria os cultos do período conforme as programações semanais. Cultos que já existem não são duplicados."
      rodape={<><Botao variante="secondary" onClick={onFechar} disabled={salvando}>Cancelar</Botao><Botao type="submit" form="form-gerar" carregando={salvando} disabled={programacoes?.length === 0}>Gerar</Botao></>}>
      <form id="form-gerar" className="form-grid" onSubmit={gerar} noValidate>
        <Campo rotulo="De" className="col-6" erro={erros.de}>{p => <input {...p} type="date" className="input" value={de} onChange={e => setDe(e.target.value)} />}</Campo>
        <Campo rotulo="Até" className="col-6" erro={erros.ate}>{p => <input {...p} type="date" className="input" value={ate} min={de} onChange={e => setAte(e.target.value)} />}</Campo>
        <Campo rotulo="Programação" className="col-12" erro={erros.programacaoId}
          dica={programacoes?.length === 0 ? 'Nenhuma programação ativa. Cadastre em Configurações → Programações.' : undefined}>
          {p => (
            <select {...p} className="select" value={programacaoId} onChange={e => setProgramacaoId(e.target.value)}>
              <option value="">Todas as programações ativas ({ativas.length})</option>
              {ativas.map(pr => <option key={pr.id} value={pr.id}>{ROTULO_DIA_SEMANA[pr.diaSemana]} {formatarHoraSimples(pr.horaInicio)} · {pr.titulo || pr.tipoCulto} · {pr.congregacaoNome}</option>)}
            </select>
          )}
        </Campo>
      </form>
    </Modal>
  );
}
