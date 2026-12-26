import { AlertTriangle, CheckCircle2, Eye, Send } from 'lucide-react';
import { useCallback, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../application/contexts/AuthContext';
import { useErrosCampo } from '../../../application/hooks/useErrosCampo';
import { useFetch } from '../../../application/hooks/useFetch';
import { useSaidaProtegida } from '../../../application/hooks/useSaidaProtegida';
import type { Id } from '../../../domain/models/common';
import type { ComunicadoResponse, EnviarComunicadoRequest, PreviaComunicadoResponse } from '../../../domain/models/comunicacao';
import type { DestinoComunicado } from '../../../domain/models/enums';
import { opcoes, ROTULO_DESTINO_COMUNICADO } from '../../../domain/models/rotulos';
import { comunicacaoService } from '../../../infrastructure/api/comunicacaoService';
import { ebdService } from '../../../infrastructure/api/ebdService';
import { congregacaoService, igrejaService } from '../../../infrastructure/api/igrejaService';
import { ministerioService } from '../../../infrastructure/api/ministerioService';
import { errorMessage } from '../../../utils/apiErrors';
import { formatarNumero } from '../../../utils/formatters';
import { linkSeguro } from '../../../utils/louvor';
import { ajudaComunicado } from '../../ajuda/administracao';
import { Botao } from '../../components/comum/Botao';
import { Campo } from '../../components/comum/Campo';
import { Modal } from '../../components/comum/Modal';
import { PageHeader } from '../../components/comum/PageHeader';
import '../../components/admin/Admin.css';

const MAX_MENSAGEM = 10000;

interface Alvo { id: Id; nome: string; }

/** Opções do segundo campo, conforme o destino. */
async function carregarAlvos(destino: DestinoComunicado): Promise<Alvo[]> {
  if (destino === 'Congregacao') return (await congregacaoService.listar()).map(c => ({ id: c.id, nome: c.nome }));
  if (destino === 'Ministerio') return (await ministerioService.listar()).map(m => ({ id: m.id, nome: m.congregacaoNome ? `${m.nome} · ${m.congregacaoNome}` : m.nome }));
  return (await ebdService.classes()).map(c => ({ id: c.id, nome: `${c.nome} · ${c.congregacao}` }));
}

function descreverAlcance(p: PreviaComunicadoResponse) {
  if (p.destinatarios === 0) return 'Ninguém se encaixa nesse destino.';
  if (p.mensagens === 0) return p.destinatarios === 1 ? 'A única pessoa desse destino não tem e-mail no cadastro.' : `Nenhuma das ${formatarNumero(p.destinatarios)} pessoas tem e-mail no cadastro.`;
  return [
    `${formatarNumero(p.destinatarios)} ${p.destinatarios === 1 ? 'pessoa' : 'pessoas'}, ${formatarNumero(p.mensagens)} ${p.mensagens === 1 ? 'e-mail' : 'e-mails'}.`,
    p.semEmail > 0 && `${formatarNumero(p.semEmail)} sem e-mail no cadastro não ${p.semEmail === 1 ? 'recebe' : 'recebem'}.`,
    p.emailsRepetidos > 0 && 'Quem divide o mesmo e-mail recebe uma mensagem só, com os nomes de todos.',
  ].filter(Boolean).join(' ');
}

export function EnviarComunicado() {
  const { pode, congregacaoFixa } = useAuth();
  const inicial = { assunto: '', mensagem: '', destino: (congregacaoFixa ? 'Congregacao' : 'TodaIgreja') as DestinoComunicado, destinoId: congregacaoFixa?.id ?? '', incluirCongregados: true, incluirVisitantes: false };
  const [form, setForm] = useState(inicial);
  const [previa, setPrevia] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [resultado, setResultado] = useState<{ assunto: string; r: ComunicadoResponse } | null>(null);
  const { erros, setErros, limpar, tratar } = useErrosCampo();
  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => { setForm(f => ({ ...f, [k]: v })); limpar(k); };
  useSaidaProtegida(!!(form.assunto.trim() || form.mensagem.trim()), 'O comunicado que você escreveu será perdido.');

  const { destino, destinoId } = form;
  const escolheAlvo = destino !== 'TodaIgreja' && !(destino === 'Congregacao' && congregacaoFixa);
  const buscarAlvos = useCallback(() => carregarAlvos(destino).then(lista => ({ destino, lista })), [destino]);
  const { data: alvos, erro: erroAlvos } = useFetch(escolheAlvo ? buscarAlvos : null);
  const lista = alvos?.destino === destino ? alvos.lista : null;
  const alvo = lista?.find(a => a.id === destinoId);

  const { incluirCongregados, incluirVisitantes } = form;
  const mostraAlcance = destino === 'TodaIgreja' || !!destinoId;
  const contar = useCallback(
    () => comunicacaoService.previa({ destino, destinoId: destinoId || null, incluirCongregados, incluirVisitantes }),
    [destino, destinoId, incluirCongregados, incluirVisitantes],
  );
  const { data: contagem, erro: erroContagem, carregando: contando } = useFetch(mostraAlcance ? contar : null);
  const alcance = contagem && !contando && !erroContagem ? contagem : null;

  const nomeDestino = destino === 'TodaIgreja' ? 'toda a igreja' : destino === 'Congregacao' && congregacaoFixa ? congregacaoFixa.nome : alvo?.nome ?? '';

  const revisar = (e: FormEvent) => {
    e.preventDefault();
    const novos: Record<string, string> = {};
    if (!form.assunto.trim()) novos.assunto = 'Informe o assunto.';
    if (!form.mensagem.trim()) novos.mensagem = 'Escreva a mensagem.';
    if (destino !== 'TodaIgreja' && !destinoId) novos.destinoId = 'Escolha para quem enviar.';
    setErros(novos);
    if (!Object.keys(novos).length) setPrevia(true);
  };

  const enviar = async () => {
    setEnviando(true);
    try {
      const dados: EnviarComunicadoRequest = { ...form, assunto: form.assunto.trim(), mensagem: form.mensagem.trim(), destinoId: destino === 'TodaIgreja' ? null : destinoId };
      const r = await comunicacaoService.enviarComunicado(dados);
      setResultado({ assunto: dados.assunto, r });
      // Limpa o texto: evita mandar o mesmo comunicado duas vezes.
      setForm(f => ({ ...f, assunto: '', mensagem: '' }));
      window.scrollTo({ top: 0 });
    } catch (err) { tratar(err, 'Não foi possível enviar o comunicado. Confira em E-mails enviados antes de tentar de novo.'); } finally { setEnviando(false); setPrevia(false); }
  };

  return (
    <div className="page">
      <PageHeader ajuda={ajudaComunicado()} titulo="Enviar comunicado" descricao="Um e-mail da igreja para todos ou para um grupo. Cada pessoa recebe o seu, com o próprio nome."
        acoes={pode('Administracao') && <Link to="/emails?categoria=Comunicado" className="btn btn-secondary">Comunicados enviados</Link>} />
      {resultado && <Resultado {...resultado} verLog={pode('Administracao')} />}
      <form className="comunicado-grade" onSubmit={revisar} noValidate>
        <section className="card card-body stack">
          <Campo rotulo="Assunto" obrigatorio erro={erros.assunto}>{p => <input {...p} className="input" maxLength={150} value={form.assunto} onChange={e => set('assunto', e.target.value)} />}</Campo>
          <Campo rotulo={<>Mensagem<span className="sr-only"> (texto do e-mail)</span></>} obrigatorio erro={erros.mensagem} dica={`Só texto. Deixe uma linha em branco para separar parágrafos. ${formatarNumero(form.mensagem.length)} de ${formatarNumero(MAX_MENSAGEM)} caracteres.`}>
            {p => <textarea {...p} className="textarea" rows={14} maxLength={MAX_MENSAGEM} value={form.mensagem} onChange={e => set('mensagem', e.target.value)} />}
          </Campo>
        </section>
        <section className="card card-body stack">
          <fieldset className="destinos">
            <legend className="field-label">Para quem</legend>
            {opcoes(ROTULO_DESTINO_COMUNICADO).filter(([v]) => !(congregacaoFixa && v === 'TodaIgreja')).map(([v, r]) => (
              <label key={v} className="destino"><input type="radio" name="destino" checked={destino === v} onChange={() => { setForm(f => ({ ...f, destino: v, destinoId: v === 'Congregacao' && congregacaoFixa ? congregacaoFixa.id : '' })); limpar('destinoId'); }} />{v === 'Congregacao' && congregacaoFixa ? congregacaoFixa.nome : r}</label>
            ))}
          </fieldset>
          {escolheAlvo && (
            <Campo rotulo={destino === 'Congregacao' ? 'Congregação' : destino === 'Ministerio' ? 'Ministério' : 'Classe'} obrigatorio erro={erros.destinoId ?? (erroAlvos ? 'Não foi possível carregar as opções.' : undefined)}>
              {p => (
                <select {...p} className="select" value={destinoId} disabled={!lista} onChange={e => set('destinoId', e.target.value)}>
                  <option value="" disabled>{!lista ? 'Carregando…' : lista.length ? 'Selecione…' : 'Nenhuma opção cadastrada'}</option>
                  {lista?.map(a => <option key={a.id} value={a.id}>{a.nome}</option>)}
                </select>
              )}
            </Campo>
          )}
          <div className="stack" style={{ gap: 10 }}>
            <span className="field-label">Quais situações</span>
            <label className="check small"><input type="checkbox" checked disabled /> Membros (sempre)</label>
            <label className="check small"><input type="checkbox" checked={form.incluirCongregados} onChange={e => set('incluirCongregados', e.target.checked)} /> Congregados</label>
            <label className="check small"><input type="checkbox" checked={form.incluirVisitantes} onChange={e => set('incluirVisitantes', e.target.checked)} /> Visitantes</label>
          </div>
          {mostraAlcance && <p className="small" aria-live="polite">{alcance ? descreverAlcance(alcance) : erroContagem ? errorMessage(erroContagem, 'Não foi possível contar os destinatários.') : 'Contando…'}</p>}
          <Botao type="submit" bloco icone={<Eye size={17} />} disabled={mostraAlcance && alcance?.mensagens === 0}>Ver prévia</Botao>
        </section>
      </form>
      {previa && (
        <Modal aberto tamanho="lg" titulo="Confira antes de enviar" descricao={`Para ${nomeDestino}. ${alcance ? descreverAlcance(alcance) : ''}`} onFechar={() => setPrevia(false)} bloqueado={enviando}
          rodape={<><Botao variante="secondary" onClick={() => setPrevia(false)} disabled={enviando}>Voltar e editar</Botao><Botao icone={<Send size={16} />} onClick={enviar} carregando={enviando}>{enviando ? 'Enviando…' : 'Enviar agora'}</Botao></>}>
          <PreviaEmail assunto={form.assunto.trim()} mensagem={form.mensagem.trim()} />
          <p className="muted small" style={{ marginTop: 12 }}>Depois de enviado, não dá para cancelar.</p>
        </Modal>
      )}
    </div>
  );
}

function Resultado({ assunto, r, verLog }: { assunto: string; r: ComunicadoResponse; verLog: boolean }) {
  const ok = r.falhas === 0 && r.enviados > 0;
  return (
    <div className={`alert ${ok ? 'alert-success' : r.falhas ? 'alert-danger' : 'alert-gold'}`} role="status">
      {ok ? <CheckCircle2 size={18} aria-hidden="true" /> : <AlertTriangle size={18} aria-hidden="true" />}
      <div className="stack" style={{ gap: 10 }}>
        <strong>{ok ? `“${assunto}” foi enviado.` : r.enviados > 0 ? `“${assunto}” foi enviado em parte.` : `“${assunto}” não foi enviado a ninguém.`}</strong>
        <dl className="envio-numeros">
          <div><dt>Enviados</dt><dd>{formatarNumero(r.enviados)}</dd></div>
          <div><dt>Falhas</dt><dd>{formatarNumero(r.falhas)}</dd></div>
          <div><dt>Sem e-mail</dt><dd>{formatarNumero(r.semEmail)}</dd></div>
          {r.emailsRepetidos > 0 && <div><dt>Mesmo e-mail de outra pessoa</dt><dd>{formatarNumero(r.emailsRepetidos)}</dd></div>}
        </dl>
        {r.falhas > 0 && <span>{verLog ? <Link to="/emails?categoria=Comunicado&situacao=falha">Ver quem não recebeu e o motivo</Link> : 'O administrador vê quem não recebeu em E-mails enviados.'}</span>}
      </div>
    </div>
  );
}

function PreviaEmail({ assunto, mensagem }: { assunto: string; mensagem: string }) {
  const carregar = useCallback(() => igrejaService.atual(), []);
  const { data: igreja } = useFetch(carregar);
  const nome = igreja?.nomeCurto ?? igreja?.nome ?? '';
  const logo = linkSeguro(igreja?.logoUrl);
  return (
    <div className="previa-email" aria-label="Prévia do e-mail">
      <div className="previa-email-topo">{logo ? <img src={logo} alt={nome} /> : nome || '…'}</div>
      <div className="previa-email-corpo">
        <h3>{assunto}</h3>
        <p>Olá, [primeiro nome]!</p>
        {mensagem.split('\n\n').filter(Boolean).map((t, i) => <p key={i}>{t.trim()}</p>)}
      </div>
      <div className="previa-email-rodape">{igreja?.email && <>Fale com a igreja: <strong>{igreja.email}</strong><br /></>}Você recebeu este e-mail porque tem cadastro em {nome}.</div>
    </div>
  );
}
