import { BookOpen, Check, ClipboardCheck, Newspaper, Trash2, UserCheck } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useParams } from 'react-router-dom';
import { useAuth } from '../../../application/contexts/AuthContext';
import { useFetch } from '../../../application/hooks/useFetch';
import { useFiltrosUrl } from '../../../application/hooks/useFiltrosUrl';
import { useSaidaProtegida } from '../../../application/hooks/useSaidaProtegida';
import type { DataIso, Id } from '../../../domain/models/common';
import type { AulaResponse, ClasseResponse, PeriodoResponse } from '../../../domain/models/ebd';
import { ebdService } from '../../../infrastructure/api/ebdService';
import { confirmAction } from '../../../utils/alerts';
import { tratarErro } from '../../../utils/apiErrors';
import { ultimoDomingo } from '../../../utils/ebd';
import { formatarDataExtenso, hojeIso } from '../../../utils/formatters';
import { lerMoeda, mascaraMoeda, moedaParaCampo } from '../../../utils/masks';
import { ajudaChamada } from '../../ajuda/ebd';
import { Badge } from '../../components/comum/Badge';
import { Botao } from '../../components/comum/Botao';
import { BuscaMembro, type MembroSelecionado } from '../../components/comum/BuscaMembro';
import { Campo } from '../../components/comum/Campo';
import { Esqueleto } from '../../components/comum/Carregando';
import { EmptyState } from '../../components/comum/EmptyState';
import { ErroCarregamento } from '../../components/comum/ErroCarregamento';
import { PageHeader } from '../../components/comum/PageHeader';
import '../../components/ebd/Ebd.css';

interface Marca { presente: boolean; biblia: boolean; revista: boolean; }
interface Form { marcas: Record<Id, Marca>; licaoId: Id | ''; professor: MembroSelecionado | null; visitantes: string; oferta: string; observacoes: string; }
interface Dados { classe: ClasseResponse; aula: AulaResponse | null; periodos: PeriodoResponse[]; data: DataIso; }

/** Quem aparece na chamada. `saiu`: não está mais na classe, mas esteve nesta aula. `depois`: matriculado depois dela. */
interface AlunoDaAula { id: Id; nome: string; saiu: boolean; depois: boolean; }

function alunosDaAula({ classe, aula, data }: Dados): AlunoDaAula[] {
  const chamada = aula?.chamada ?? [];
  const registrados = new Set(chamada.map(c => c.membroId));
  const atuais = new Set(classe.alunos.map(a => a.membroId));
  return [
    ...classe.alunos.map(a => ({ id: a.membroId, nome: a.nome, saiu: false, depois: a.dataMatricula > data && !registrados.has(a.membroId) })),
    ...chamada.filter(c => !atuais.has(c.membroId)).map(c => ({ id: c.membroId, nome: c.nome, saiu: true, depois: false })),
  ];
}

const AUSENTE: Marca = { presente: false, biblia: false, revista: false };

async function carregarDados(classeId: Id, data: DataIso): Promise<Dados> {
  const [classe, aulas, periodos] = await Promise.all([ebdService.classe(classeId), ebdService.aulas({ classeId, de: data, ate: data }), ebdService.periodos()]);
  return { classe, periodos, data, aula: aulas.length ? await ebdService.aula(aulas[0].id) : null };
}

function formInicial(dados: Dados, membroId?: Id | null): Form {
  const { classe, aula, periodos, data } = dados;
  const registro = new Map((aula?.chamada ?? []).map(c => [c.membroId, c]));
  const marcas = Object.fromEntries(alunosDaAula(dados).map(a => {
    const r = registro.get(a.id);
    return [a.id, r ? { presente: r.presente, biblia: r.trouxeBiblia, revista: r.trouxeRevista } : AUSENTE];
  }));
  if (aula) return {
    marcas, licaoId: aula.licaoId ?? '', professor: aula.professorId ? { id: aula.professorId, nome: aula.professor ?? '' } : null,
    visitantes: aula.visitantes ? String(aula.visitantes) : '', oferta: aula.oferta ? moedaParaCampo(aula.oferta) : '', observacoes: aula.observacoes ?? '',
  };
  const professor = classe.professores.find(p => p.id === membroId) ?? (classe.professores.length === 1 ? classe.professores[0] : null);
  return { marcas, licaoId: periodos.flatMap(p => p.licoes).find(l => l.data === data)?.id ?? '', professor, visitantes: '', oferta: '', observacoes: '' };
}

/** Rascunho da aba: no celular o navegador pode recarregar a página ou alguém apertar "voltar" no meio da chamada. */
function lerRascunho(chave: string, inicial: Form): Form | null {
  try {
    const r = JSON.parse(sessionStorage.getItem(chave) ?? 'null') as Form | null;
    // Só vale para quem ainda aparece nesta chamada.
    return r && { ...inicial, ...r, marcas: Object.fromEntries(Object.entries(inicial.marcas).map(([id, m]) => [id, r.marcas?.[id] ?? m])) };
  } catch { return null; }
}

export function Chamada() {
  const { id } = useParams();
  const { usuario } = useAuth();
  const { params, definir } = useFiltrosUrl();
  const hoje = hojeIso();
  const pedida = params.get('data') ?? '';
  const data = /^\d{4}-\d{2}-\d{2}$/.test(pedida) && pedida <= hoje ? pedida : ultimoDomingo();
  const carregar = useCallback(() => carregarDados(id!, data), [id, data]);
  const { data: dados, erro, recarregar, definirData, carregando } = useFetch(carregar);

  if (erro) return <div className="page"><div className="card"><ErroCarregamento erro={erro} onTentar={recarregar} /></div></div>;
  if (!dados || dados.classe.id !== id) return <div className="page page-narrow"><div className="card"><Esqueleto linhas={8} /></div></div>;
  const { classe } = dados;
  const pronto = !carregando && dados.data === data;
  return (
    <div className="page page-narrow">
      <PageHeader ajuda={ajudaChamada()} voltar={{ para: `/ebd/classes/${classe.id}`, rotulo: classe.nome }} titulo="Chamada" descricao={`${classe.nome} · ${formatarDataExtenso(data)}`} />
      {pronto ? <Editor key={data} dados={dados} chaveRascunho={`@Aliance:chamada:${usuario?.id}:${classe.id}:${data}`} hoje={hoje} onData={d => definir({ data: d })} onSalva={aula => definirData({ ...dados, aula })} onExcluida={recarregar} />
        : <div className="card"><Esqueleto linhas={6} /></div>}
    </div>
  );
}

function Editor({ dados, chaveRascunho, hoje, onData, onSalva, onExcluida }: { dados: Dados; chaveRascunho: string; hoje: DataIso; onData: (d: DataIso) => void; onSalva: (a: AulaResponse) => void; onExcluida: () => void }) {
  const { classe, aula, periodos, data } = dados;
  const { pode, usuario } = useAuth();
  const edita = (pode('Gestao') || classe.professores.some(p => p.id === usuario?.membroId)) && (classe.ativa || !!aula);
  const [base, setBase] = useState(() => formInicial(dados, usuario?.membroId));
  const [rascunho] = useState(() => (edita ? lerRascunho(chaveRascunho, base) : null));
  const [form, setForm] = useState(rascunho ?? base);
  const [avisoRascunho, setAvisoRascunho] = useState(!!rascunho);
  const [outroProfessor, setOutroProfessor] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const alterado = JSON.stringify(form) !== JSON.stringify(base);

  useEffect(() => {
    if (alterado) sessionStorage.setItem(chaveRascunho, JSON.stringify(form)); else sessionStorage.removeItem(chaveRascunho);
  }, [alterado, form, chaveRascunho]);
  const descartar = useCallback(() => sessionStorage.removeItem(chaveRascunho), [chaveRascunho]);
  useSaidaProtegida(alterado, 'As marcações desta chamada serão perdidas.', descartar);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm(f => ({ ...f, [k]: v }));
  const marcar = (id: Id, mudar: (m: Marca) => Marca) => setForm(f => ({ ...f, marcas: { ...f.marcas, [id]: mudar(f.marcas[id]) } }));
  const alunos = alunosDaAula(dados);
  // Matriculado depois da aula só entra na chamada se for marcado presente: senão ganharia uma falta que não teve.
  const contam = alunos.filter(a => !a.depois || form.marcas[a.id].presente);
  const marcas = contam.map(a => form.marcas[a.id]);
  const presentes = marcas.filter(m => m.presente).length;
  const todos = marcas.length > 0 && presentes === marcas.length;
  const marcarTodos = () => setForm(f => ({ ...f, marcas: { ...f.marcas, ...Object.fromEntries(contam.map(a => [a.id, { ...f.marcas[a.id], presente: true }])) } }));
  const licoes = periodos.filter(p => p.inicio <= data && p.fim >= data).flatMap(p => p.licoes);
  const licaoAtualFora = !!form.licaoId && !licoes.some(l => l.id === form.licaoId);
  const professores = form.professor && !classe.professores.some(p => p.id === form.professor!.id) ? [...classe.professores, form.professor] : classe.professores;

  const trocarData = async (nova: DataIso) => {
    if (!nova || nova > hoje || nova === data) return;
    if (alterado && !await confirmAction({ title: 'Trocar a data sem salvar?', text: 'As marcações feitas para este dia serão perdidas.', confirmText: 'Trocar a data', danger: true })) return;
    descartar();
    onData(nova);
  };

  const salvar = async () => {
    if (marcas.length > 0 && presentes === 0 && !await confirmAction({ title: 'Ninguém presente?', text: 'Todos os alunos ficarão com falta neste dia.', confirmText: 'Salvar assim mesmo' })) return;
    setSalvando(true);
    try {
      const salva = await ebdService.registrarAula({
        classeId: classe.id, data, licaoId: form.licaoId || null, professorId: form.professor?.id ?? null,
        visitantes: Number(form.visitantes) || 0, oferta: lerMoeda(form.oferta) ?? 0, observacoes: form.observacoes.trim() || null,
        chamada: contam.map(({ id }) => ({ membroId: id, presente: form.marcas[id].presente, trouxeBiblia: form.marcas[id].biblia, trouxeRevista: form.marcas[id].revista })),
      });
      const nova = formInicial({ ...dados, aula: salva });
      setBase(nova);
      setForm(nova);
      setAvisoRascunho(false);
      setOutroProfessor(false);
      onSalva(salva);
      toast.success(aula ? 'Chamada corrigida.' : 'Chamada registrada.');
    } catch (err) { tratarErro(err, 'Não foi possível salvar a chamada. Suas marcações continuam aqui.'); } finally { setSalvando(false); }
  };

  const excluir = async () => {
    if (!aula || !await confirmAction({ title: 'Excluir esta chamada?', text: `Apaga as presenças, os visitantes e a oferta de ${formatarDataExtenso(data)}. Não dá para desfazer.`, confirmText: 'Excluir', danger: true })) return;
    try {
      await ebdService.excluirAula(aula.id);
      descartar();
      toast.success('Chamada excluída.');
      onExcluida();
    } catch (err) { tratarErro(err, 'Não foi possível excluir a chamada.'); }
  };

  const seletorData = (
    <Campo rotulo="Data da aula" className="col-6">{p => <input {...p} type="date" className="input" max={hoje} value={data} onChange={e => void trocarData(e.target.value)} />}</Campo>
  );
  if (!edita && !aula) return (
    <div className="card"><div className="card-body form-grid">{seletorData}</div>
      <EmptyState icone={ClipboardCheck} titulo="Nenhuma chamada registrada neste dia" descricao={classe.ativa ? 'A secretaria ou os professores da classe registram a chamada.' : 'A classe está desativada e não recebe novas chamadas.'} />
    </div>
  );

  return (
    <>
      {avisoRascunho && (
        <div className="alert alert-gold" role="status">
          <span style={{ flex: 1 }}>Recuperamos marcações que ainda não tinham sido salvas.</span>
          <Botao variante="ghost" tamanho="sm" onClick={() => { setForm(base); setAvisoRascunho(false); }}>Descartar</Botao>
        </div>
      )}
      <div className="card card-body form-grid">
        {seletorData}
        <div className="col-6" style={{ alignSelf: 'center' }}>{aula ? <Badge tom="success" ponto>Chamada registrada</Badge> : <Badge ponto>Ainda não registrada</Badge>}{!edita && <p className="cell-sub">Somente leitura.</p>}
          {aula && pode('Gestao') && <div><Botao variante="danger-ghost" tamanho="sm" icone={<Trash2 size={14} />} disabled={salvando} onClick={excluir}>Excluir chamada</Botao></div>}</div>
      </div>

      <fieldset className="chamada-aula" disabled={!edita || salvando}>
        <legend className="sr-only">Chamada</legend>
        <section className="card">
          <div className="card-header"><h2>Alunos</h2>{edita && marcas.length > 1 && !todos && <Botao variante="soft" tamanho="sm" icone={<UserCheck size={15} />} onClick={marcarTodos}>Todos presentes</Botao>}</div>
          {alunos.length === 0 ? <EmptyState compacto icone={UserCheck} titulo="Nenhum aluno matriculado" descricao="Dá para registrar só visitantes e oferta." /> : (
            <ul className="chamada-lista">
              {alunos.map(a => {
                const m = form.marcas[a.id];
                const item = (k: 'biblia' | 'revista', rotulo: string, icone: React.ReactNode) => (
                  <button type="button" className="chamada-item" aria-pressed={m[k]} aria-label={`${rotulo} de ${a.nome}`}
                    onClick={() => marcar(a.id, x => ({ ...x, [k]: !x[k], presente: x.presente || !x[k] }))}>{icone}{rotulo}</button>
                );
                return (
                  <li key={a.id} className="chamada-aluno">
                    <button type="button" className="chamada-presenca" aria-pressed={m.presente} aria-label={`Presença de ${a.nome}`} onClick={() => marcar(a.id, x => (x.presente ? AUSENTE : { ...x, presente: true }))}>
                      <span className="chamada-marca" aria-hidden="true"><Check size={17} strokeWidth={3} /></span>
                      <span><span className="chamada-nome">{a.nome}</span><span className="chamada-estado">{m.presente ? 'Presente' : a.depois ? 'Entrou na classe depois' : 'Ausente'}{a.saiu && ' · já saiu da classe'}</span></span>
                    </button>
                    {item('biblia', 'Bíblia', <BookOpen size={19} aria-hidden="true" />)}
                    {item('revista', 'Revista', <Newspaper size={19} aria-hidden="true" />)}
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="card card-body form-grid">
          <Campo rotulo="Visitantes" className="col-6">{p => <input {...p} className="input" inputMode="numeric" placeholder="0" value={form.visitantes} onChange={e => set('visitantes', e.target.value.replace(/\D/g, '').slice(0, 4))} />}</Campo>
          <Campo rotulo="Oferta (R$)" className="col-6">{p => <input {...p} className="input" inputMode="numeric" placeholder="0,00" value={form.oferta} onChange={e => set('oferta', mascaraMoeda(e.target.value.slice(0, 13)))} />}</Campo>
          <Campo rotulo="Lição" className="col-6" dica={licoes.length ? undefined : 'Nenhuma lição cadastrada para esta data.'}>
            {p => (
              <select {...p} className="select" value={form.licaoId} onChange={e => set('licaoId', e.target.value)}>
                <option value="">Não informada</option>
                {licaoAtualFora && <option value={form.licaoId}>{aula?.licaoId === form.licaoId ? aula.licao : 'Lição escolhida'}</option>}
                {licoes.map(l => <option key={l.id} value={l.id}>{l.numero} - {l.titulo}</option>)}
              </select>
            )}
          </Campo>
          <Campo rotulo="Quem ensinou" className="col-6">
            {p => outroProfessor ? <BuscaMembro {...p} autoFocus valor={null} onChange={m => { set('professor', m && { id: m.id, nome: m.nome }); setOutroProfessor(false); }} /> : (
              <select {...p} className="select" value={form.professor?.id ?? ''} onChange={e => { if (e.target.value === 'outro') setOutroProfessor(true); else set('professor', professores.find(x => x.id === e.target.value) ?? null); }}>
                <option value="">Não informado</option>
                {professores.map(x => <option key={x.id} value={x.id}>{x.nome}</option>)}
                <option value="outro">Outra pessoa…</option>
              </select>
            )}
          </Campo>
          <Campo rotulo="Observações" opcional className="col-12">{p => <textarea {...p} className="textarea" rows={2} maxLength={1000} value={form.observacoes} onChange={e => set('observacoes', e.target.value)} />}</Campo>
        </section>
      </fieldset>

      {edita && (
        <div className="chamada-salvar">
          <span className="chamada-resumo" aria-live="polite"><strong>{presentes} de {marcas.length} {marcas.length === 1 ? 'presente' : 'presentes'}</strong><span className="cell-sub">{alterado || !aula ? 'Ainda não salvo' : 'Tudo salvo'}</span></span>
          <Botao tamanho="lg" onClick={salvar} carregando={salvando} disabled={!alterado && !!aula}>Salvar chamada</Botao>
        </div>
      )}
    </>
  );
}
