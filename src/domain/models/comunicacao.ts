import type { DataHoraIso, DataIso, Id, Paginacao } from './common';
import type { CategoriaEmail, DestinoComunicado } from './enums';

export interface EnviarComunicadoRequest {
  assunto: string; mensagem: string; destino: DestinoComunicado; destinoId: Id | null; incluirCongregados?: boolean; incluirVisitantes?: boolean;
}
export type PreviaComunicadoRequest = Omit<EnviarComunicadoRequest, 'assunto' | 'mensagem'>;
/** `mensagens`: e-mails que serão enviados. Quem divide o endereço recebe um só (`emailsRepetidos`). */
export interface PreviaComunicadoResponse { destinatarios: number; mensagens: number; semEmail: number; emailsRepetidos: number; }
export interface ComunicadoResponse { destinatarios: number; enviados: number; falhas: number; semEmail: number; emailsRepetidos: number; }
export interface FiltroEmails extends Paginacao { categoria?: CategoriaEmail; sucesso?: boolean; de?: DataIso; ate?: DataIso; busca?: string; }
export interface EmailEnvioResponse {
  id: Id; categoria: CategoriaEmail; para: string; assunto: string; sucesso: boolean; erro: string | null; /** UTC. */ enviadoEm: DataHoraIso;
}
