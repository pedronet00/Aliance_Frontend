import { useCallback, useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useErrosCampo } from '../../../application/hooks/useErrosCampo';
import { useFetch } from '../../../application/hooks/useFetch';
import { usePodeLouvor } from '../../../application/hooks/usePodeLouvor';
import type { MusicaResponse } from '../../../domain/models/louvor';
import { musicaService } from '../../../infrastructure/api/musicaService';
import { linkSeguro } from '../../../utils/louvor';
import { ajudaMusicaForm } from '../../ajuda/musicas';
import { Botao } from '../../components/comum/Botao';
import { Campo } from '../../components/comum/Campo';
import { Esqueleto } from '../../components/comum/Carregando';
import { ErroCarregamento } from '../../components/comum/ErroCarregamento';
import { PageHeader } from '../../components/comum/PageHeader';
import { SeletorTom } from '../../components/louvor/SeletorTom';
import { SemPermissao } from '../sistema/SemPermissao';
import '../../components/louvor/Louvor.css';

export function MusicaForm() {
  const { id } = useParams();
  const { podeLouvor, carregando } = usePodeLouvor();
  const carregar = useCallback(() => musicaService.obter(id!), [id]);
  const { data, erro, recarregar } = useFetch(id ? carregar : null);
  if (erro) return <div className="page"><div className="card"><ErroCarregamento erro={erro} onTentar={recarregar} /></div></div>;
  if (!podeLouvor && !carregando) return <SemPermissao />;
  if (!podeLouvor || (id && data?.id !== id)) return <div className="page page-narrow"><div className="card"><Esqueleto linhas={8} /></div></div>;
  return <Formulario key={id ?? 'nova'} musica={id ? data : undefined} />;
}

const LINKS = [['linkVideo', 'Vídeo', 'https://youtube.com/…'], ['linkAudio', 'Áudio', 'https://open.spotify.com/…'], ['linkCifra', 'Cifra', 'https://…']] as const;

function Formulario({ musica }: { musica?: MusicaResponse }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    titulo: musica?.titulo ?? '', artista: musica?.artista ?? '', tomOriginal: musica?.tomOriginal ?? '', bpm: musica?.bpm?.toString() ?? '',
    linkVideo: musica?.linkVideo ?? '', linkAudio: musica?.linkAudio ?? '', linkCifra: musica?.linkCifra ?? '',
    letra: musica?.letra ?? '', cifra: musica?.cifra ?? '', tags: musica?.tags.join(', ') ?? '',
  });
  const [salvando, setSalvando] = useState(false);
  const { erros, setErros, limpar, tratar } = useErrosCampo();
  const set = (k: keyof typeof form, v: string) => { setForm(f => ({ ...f, [k]: v })); limpar(k); };
  const voltar = musica ? `/louvor/musicas/${musica.id}` : '/louvor/musicas';

  const salvar = async (e: FormEvent) => {
    e.preventDefault();
    const novos: Record<string, string> = {};
    if (!form.titulo.trim()) novos.titulo = 'Informe o título.';
    if (form.bpm && (Number(form.bpm) < 20 || Number(form.bpm) > 300)) novos.bpm = 'Use um valor entre 20 e 300.';
    for (const [k] of LINKS) if (form[k].trim() && !linkSeguro(form[k])) novos[k] = 'Cole o endereço completo, começando com https://';
    setErros(novos);
    if (Object.keys(novos).length) { toast.error('Revise os campos destacados.', { id: 'revise-campos' }); return; }
    const opcional = (v: string) => v.trim() || null;
    const dados = {
      titulo: form.titulo.trim(), artista: opcional(form.artista), tomOriginal: form.tomOriginal || null, bpm: form.bpm ? Number(form.bpm) : null,
      linkVideo: opcional(form.linkVideo), linkAudio: opcional(form.linkAudio), linkCifra: opcional(form.linkCifra),
      // Sem trim no começo: na cifra, os espaços da primeira linha posicionam o acorde.
      letra: form.letra.trim() ? form.letra.trimEnd() : null, cifra: form.cifra.trim() ? form.cifra.trimEnd() : null,
      tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
    };
    setSalvando(true);
    try {
      const salva = musica ? await musicaService.atualizar(musica.id, dados) : await musicaService.criar(dados);
      toast.success(musica ? 'Música atualizada.' : 'Música cadastrada.');
      navigate(`/louvor/musicas/${salva.id}`, { replace: true });
    } catch (err) {
      tratar(err, 'Não foi possível salvar a música.');
      setSalvando(false);
    }
  };

  return (
    <div className="page page-narrow">
      <PageHeader ajuda={ajudaMusicaForm()} voltar={{ para: voltar, rotulo: musica ? 'Voltar para a música' : 'Músicas' }} titulo={musica ? `Editar ${musica.titulo}` : 'Nova música'} descricao="Só o título é obrigatório." />
      <form className="card card-body stack" onSubmit={salvar} noValidate>
        <div className="form-grid">
          <Campo rotulo="Título" obrigatorio className="col-6" erro={erros.titulo}>{p => <input {...p} className="input" maxLength={200} autoFocus={!musica} value={form.titulo} onChange={e => set('titulo', e.target.value)} />}</Campo>
          <Campo rotulo="Artista ou autor" className="col-6" erro={erros.artista}>{p => <input {...p} className="input" maxLength={150} value={form.artista} onChange={e => set('artista', e.target.value)} />}</Campo>
          <Campo rotulo="Tom original" className="col-3" erro={erros.tomOriginal}>{p => <SeletorTom {...p} rotuloVazio="Não informado" valor={form.tomOriginal} onChange={v => set('tomOriginal', v)} />}</Campo>
          <Campo rotulo="BPM" className="col-3" erro={erros.bpm}>{p => <input {...p} className="input" inputMode="numeric" value={form.bpm} onChange={e => set('bpm', e.target.value.replace(/\D/g, '').slice(0, 3))} />}</Campo>
          <Campo rotulo="Tags" className="col-6" erro={erros.tags} dica="Separe por vírgula. Ex.: adoração, ceia, rápida">{p => <input {...p} className="input" maxLength={300} value={form.tags} onChange={e => set('tags', e.target.value)} />}</Campo>
          {LINKS.map(([k, rotulo, exemplo]) => (
            <Campo key={k} rotulo={`Link: ${rotulo.toLowerCase()}`} className="col-4" erro={erros[k]}>{p => <input {...p} type="url" className="input" maxLength={500} placeholder={exemplo} value={form[k]} onChange={e => set(k, e.target.value)} />}</Campo>
          ))}
          <Campo rotulo="Letra" className="col-6" erro={erros.letra}>{p => <textarea {...p} className="textarea" rows={16} maxLength={20000} value={form.letra} onChange={e => set('letra', e.target.value)} />}</Campo>
          <Campo rotulo="Cifra" className="col-6" erro={erros.cifra}>{p => <textarea {...p} className="textarea cifra" rows={16} maxLength={30000} wrap="off" spellCheck={false} value={form.cifra} onChange={e => set('cifra', e.target.value)} />}</Campo>
        </div>
        <div className="form-actions"><Link to={voltar} className="btn btn-secondary">Cancelar</Link><Botao type="submit" carregando={salvando}>Salvar</Botao></div>
      </form>
    </div>
  );
}
