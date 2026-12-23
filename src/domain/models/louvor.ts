import type { DataHoraIso, DataIso, Id, Paginacao } from './common';
import type { MusicaDoCultoResponse } from './culto';
import type { OrdenacaoMusicas } from './enums';

export interface MusicaRequest {
  titulo: string; artista: string | null; tomOriginal: string | null; bpm: number | null;
  linkVideo: string | null; linkAudio: string | null; linkCifra: string | null; letra: string | null; cifra: string | null; tags: string[] | null;
}
export interface FiltroMusicas extends Paginacao {
  busca?: string; tag?: string; tom?: string; incluirInativas?: boolean; ordenacao?: OrdenacaoMusicas;
}
export interface MusicaResumoResponse {
  id: Id; titulo: string; artista: string | null; tomOriginal: string | null; bpm: number | null; tags: string[]; ativa: boolean;
  vezesTocada: number; ultimaVez: DataIso | null;
}
export interface ExecucaoMusicaResponse { cultoId: Id; data: DataHoraIso; evento: string; tom: string | null; ministrante: string | null; }
export interface MusicaResponse extends Omit<MusicaRequest, 'tags'> {
  id: Id; tags: string[]; ativa: boolean; vezesTocada: number; ultimaVez: DataIso | null; ultimasExecucoes: ExecucaoMusicaResponse[];
}
export interface RepertorioItemRequest { musicaId: Id; tom: string | null; ministranteId: Id | null; observacao: string | null; }
export interface RepertorioResponse { cultoId: Id; musicas: MusicaDoCultoResponse[]; alertas: string[]; }
export interface MaisTocadaResponse { musicaId: Id; titulo: string; artista: string | null; vezes: number; ultimaVez: DataIso; }
