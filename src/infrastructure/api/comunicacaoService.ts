import ApiClient, { type Query } from './apiClient';
import type { PagedResult } from '../../domain/models/common';
import type { ComunicadoResponse, EmailEnvioResponse, EnviarComunicadoRequest, FiltroEmails, PreviaComunicadoRequest, PreviaComunicadoResponse } from '../../domain/models/comunicacao';

export const comunicacaoService = {
  /** Conta os destinatários sem enviar nada. */
  previa: (dados: PreviaComunicadoRequest) => ApiClient.post<PreviaComunicadoResponse>('/comunicados/previa', dados),
  enviarComunicado: (dados: EnviarComunicadoRequest) => ApiClient.post<ComunicadoResponse>('/comunicados', dados),
  emails: (filtro: FiltroEmails) => ApiClient.get<PagedResult<EmailEnvioResponse>>('/emails', { query: filtro as Query }),
};
