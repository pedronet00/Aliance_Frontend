import { addDays, addMonths, endOfQuarter, getQuarter, startOfQuarter } from 'date-fns';
import { useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { useErrosCampo } from '../../../application/hooks/useErrosCampo';
import type { LicaoResponse, PeriodoResponse } from '../../../domain/models/ebd';
import { ebdService } from '../../../infrastructure/api/ebdService';
import { formatarData, lerDataLocal, paraDataIso } from '../../../utils/formatters';
import { Botao } from '../comum/Botao';
import { Campo } from '../comum/Campo';
import { Modal } from '../comum/Modal';

/** Sugere o trimestre seguinte ao último cadastrado (ou o atual, se não houver um recente). */
function sugerirPeriodo(periodos: PeriodoResponse[]) {
  const hoje = startOfQuarter(new Date());
  const ultimo = lerDataLocal(periodos.map(p => p.fim).sort().at(-1));
  const base = ultimo && ultimo >= hoje ? startOfQuarter(addMonths(startOfQuarter(ultimo), 3)) : hoje;
  return { titulo: `${getQuarter(base)}º trimestre ${base.getFullYear()}`, inicio: paraDataIso(base), fim: paraDataIso(endOfQuarter(base)) };
}

export function PeriodoFormModal({ periodo, periodos, onFechar, onSalvo }: { periodo?: PeriodoResponse; periodos: PeriodoResponse[]; onFechar: () => void; onSalvo: () => void }) {
  const [form, setForm] = useState(() => periodo
    ? { titulo: periodo.titulo, revista: periodo.revista ?? '', tema: periodo.tema ?? '', inicio: periodo.inicio, fim: periodo.fim }
    : { revista: '', tema: '', ...sugerirPeriodo(periodos) });
  const [salvando, setSalvando] = useState(false);
  const { erros, setErros, limpar, tratar } = useErrosCampo();
  const set = (k: keyof typeof form, v: string) => { setForm(f => ({ ...f, [k]: v })); limpar(k); };
  const salvar = async (e: FormEvent) => {
    e.preventDefault();
    const novos: Record<string, string> = {};
    if (!form.titulo.trim()) novos.titulo = 'Informe o título.';
    if (!form.inicio) novos.inicio = 'Informe o início.';
    if (!form.fim) novos.fim = 'Informe o fim.';
    else if (form.inicio && form.fim <= form.inicio) novos.fim = 'O fim deve ser depois do início.';
    setErros(novos);
    if (Object.keys(novos).length) return;
    setSalvando(true);
    try {
      const dados = { titulo: form.titulo.trim(), revista: form.revista.trim() || null, tema: form.tema.trim() || null, inicio: form.inicio, fim: form.fim };
      if (periodo) await ebdService.atualizarPeriodo(periodo.id, dados); else await ebdService.criarPeriodo(dados);
      toast.success(periodo ? 'Período atualizado.' : 'Período criado. Agora cadastre as lições.');
      onSalvo();
    } catch (err) { tratar(err, 'Não foi possível salvar o período.'); setSalvando(false); }
  };
  return (
    <Modal aberto titulo={periodo ? 'Editar período' : 'Novo período'} onFechar={onFechar} bloqueado={salvando}
      rodape={<><Botao variante="secondary" onClick={onFechar} disabled={salvando}>Cancelar</Botao><Botao type="submit" form="form-periodo" carregando={salvando}>Salvar</Botao></>}>
      <form id="form-periodo" className="form-grid" onSubmit={salvar} noValidate>
        <Campo rotulo="Título" obrigatorio className="col-12" erro={erros.titulo}>{p => <input {...p} className="input" maxLength={120} value={form.titulo} onChange={e => set('titulo', e.target.value)} data-autofocus />}</Campo>
        <Campo rotulo="Início" obrigatorio className="col-6" erro={erros.inicio}>{p => <input {...p} type="date" className="input" value={form.inicio} onChange={e => set('inicio', e.target.value)} />}</Campo>
        <Campo rotulo="Fim" obrigatorio className="col-6" erro={erros.fim}>{p => <input {...p} type="date" className="input" value={form.fim} onChange={e => set('fim', e.target.value)} />}</Campo>
        <Campo rotulo="Tema" opcional className="col-12" erro={erros.tema}>{p => <input {...p} className="input" maxLength={200} value={form.tema} onChange={e => set('tema', e.target.value)} />}</Campo>
        <Campo rotulo="Revista" opcional className="col-12" erro={erros.revista}>{p => <input {...p} className="input" maxLength={150} value={form.revista} onChange={e => set('revista', e.target.value)} />}</Campo>
      </form>
    </Modal>
  );
}

/** Próxima lição: número seguinte e, se couber no período, uma semana depois da última. */
function proximaLicao(p: PeriodoResponse) {
  const numero = Math.max(0, ...p.licoes.map(l => l.numero)) + 1;
  const ultima = lerDataLocal(p.licoes.map(l => l.data).filter(d => d != null).sort().at(-1));
  const inicio = lerDataLocal(p.inicio)!;
  const data = paraDataIso(ultima ? addDays(ultima, 7) : addDays(inicio, (7 - inicio.getDay()) % 7));
  return { numero: String(numero), titulo: '', data: data <= p.fim ? data : '', textoAureo: '' };
}

export function LicaoFormModal({ periodo, licao, onFechar, onSalvo }: { periodo: PeriodoResponse; licao?: LicaoResponse; onFechar: () => void; onSalvo: () => void }) {
  const [form, setForm] = useState(() => licao
    ? { numero: String(licao.numero), titulo: licao.titulo, data: licao.data ?? '', textoAureo: licao.textoAureo ?? '' } : proximaLicao(periodo));
  const [salvando, setSalvando] = useState(false);
  const { erros, setErros, limpar, tratar } = useErrosCampo();
  const set = (k: keyof typeof form, v: string) => { setForm(f => ({ ...f, [k]: v })); limpar(k); };
  const salvar = async (e: FormEvent) => {
    e.preventDefault();
    const outra = (e.nativeEvent as SubmitEvent).submitter?.id === 'licao-outra';
    const novos: Record<string, string> = {};
    if (!Number(form.numero)) novos.numero = 'Informe o número.';
    if (!form.titulo.trim()) novos.titulo = 'Informe o título.';
    if (form.data && (form.data < periodo.inicio || form.data > periodo.fim)) novos.data = 'Fora do período.';
    setErros(novos);
    if (Object.keys(novos).length) return;
    setSalvando(true);
    try {
      const dados = { numero: Number(form.numero), titulo: form.titulo.trim(), data: form.data || null, textoAureo: form.textoAureo.trim() || null };
      const atualizado = licao ? await ebdService.atualizarLicao(periodo.id, licao.id, dados) : await ebdService.adicionarLicao(periodo.id, dados);
      toast.success(licao ? 'Lição atualizada.' : `Lição ${dados.numero} adicionada.`);
      onSalvo();
      if (outra) { setForm(proximaLicao(atualizado)); setSalvando(false); document.querySelector<HTMLInputElement>('#form-licao [data-autofocus]')?.focus(); } else onFechar();
    } catch (err) { tratar(err, 'Não foi possível salvar a lição.'); setSalvando(false); }
  };
  return (
    <Modal aberto titulo={licao ? 'Editar lição' : 'Nova lição'} descricao={`${periodo.titulo} · ${formatarData(periodo.inicio)} a ${formatarData(periodo.fim)}`} onFechar={onFechar} bloqueado={salvando}
      rodape={<>
        <Botao variante="secondary" onClick={onFechar} disabled={salvando}>{licao ? 'Cancelar' : 'Fechar'}</Botao>
        {!licao && <Botao id="licao-outra" type="submit" form="form-licao" variante="soft" disabled={salvando}>Salvar e incluir outra</Botao>}
        <Botao type="submit" form="form-licao" carregando={salvando}>Salvar</Botao>
      </>}>
      <form id="form-licao" className="form-grid" onSubmit={salvar} noValidate>
        <Campo rotulo="Número" obrigatorio className="col-4" erro={erros.numero}>{p => <input {...p} className="input" inputMode="numeric" value={form.numero} onChange={e => set('numero', e.target.value.replace(/\D/g, '').slice(0, 3))} />}</Campo>
        <Campo rotulo="Data" opcional className="col-8" erro={erros.data} dica="A chamada desse dia já sugere esta lição.">{p => <input {...p} type="date" className="input" min={periodo.inicio} max={periodo.fim} value={form.data} onChange={e => set('data', e.target.value)} />}</Campo>
        <Campo rotulo="Título" obrigatorio className="col-12" erro={erros.titulo}>{p => <input {...p} className="input" maxLength={200} value={form.titulo} onChange={e => set('titulo', e.target.value)} data-autofocus />}</Campo>
        <Campo rotulo="Texto áureo" opcional className="col-12" erro={erros.textoAureo}>{p => <input {...p} className="input" maxLength={300} placeholder="Ex.: Mateus 5:3" value={form.textoAureo} onChange={e => set('textoAureo', e.target.value)} />}</Campo>
      </form>
    </Modal>
  );
}
