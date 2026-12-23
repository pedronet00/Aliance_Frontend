import { jwtDecode } from 'jwt-decode';
import { API_BASE_URL } from '../config/api';
import type { LoginResponse } from '../../domain/models/auth';
import { EVENTO_SESSAO_EXPIRADA, sessaoStorage } from './sessaoStorage';

export type CodigoErro =
  | 'VALIDATION' | 'DOMAIN_VALIDATION' | 'NOT_FOUND' | 'FORBIDDEN' | 'CONFLICT' | 'UNAUTHORIZED' | 'INTERNAL_ERROR'
  /** Gerado no front: a API não respondeu. */
  | 'NETWORK';

export interface ApiErrorItem {
  code: CodigoErro | string;
  message: string;
  /** Campo a que o erro se refere (ex.: "Valor"), ou null para erros gerais. */
  target: string | null;
}

export interface ApiResponse<T> {
  isSuccess: boolean;
  isFailure: boolean;
  data: T;
  errors: ApiErrorItem[];
}

/** Erro no envelope padrão da API. `message` é a primeira mensagem; `errors` traz todas, com o `target`. */
export class ApiError extends Error {
  readonly errors: ApiErrorItem[];
  readonly status: number;

  constructor(message: string, errors: ApiErrorItem[], status: number) {
    super(message);
    this.name = 'ApiError';
    this.errors = errors;
    this.status = status;
  }

  get code(): string | null {
    return this.errors[0]?.code ?? null;
  }
}

export type QueryValor = string | number | boolean | null | undefined;
export type Query = Record<string, QueryValor | QueryValor[]>;

export interface OpcoesRequisicao extends RequestInit {
  /** Parâmetros de query (valores vazios são ignorados). */
  query?: Query;
  /** Requisição anônima: não envia token nem tenta refresh (login, esqueci a senha...). */
  anonima?: boolean;
}

export interface ArquivoBaixado {
  blob: Blob;
  nomeArquivo: string;
}

const MENSAGEM_PADRAO = 'Não foi possível concluir a operação. Tente novamente.';
const MENSAGEM_SEM_PERMISSAO = 'Você não tem permissão para acessar este recurso.';
const MENSAGEM_REDE = 'Não foi possível conectar ao servidor. Verifique sua internet e tente de novo.';

function montarUrl(endpoint: string, query?: Query) {
  const base = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;
  if (!query) return base;
  const params = new URLSearchParams();
  for (const [chave, valor] of Object.entries(query)) {
    const valores = Array.isArray(valor) ? valor : [valor];
    for (const v of valores) {
      if (v === undefined || v === null || v === '') continue;
      params.append(chave, String(v));
    }
  }
  const qs = params.toString();
  return qs ? `${base}${base.includes('?') ? '&' : '?'}${qs}` : base;
}

/** Token expira nos próximos `folgaSegundos`? (Evita mandar um token que vai cair no meio do caminho.) */
function tokenExpirando(token: string, folgaSegundos = 30) {
  try {
    const { exp } = jwtDecode<{ exp?: number }>(token);
    return !exp || exp * 1000 < Date.now() + folgaSegundos * 1000;
  } catch {
    return true;
  }
}

function nomeDoArquivo(response: Response, padrao: string) {
  const cd = response.headers.get('Content-Disposition') ?? '';
  const utf8 = /filename\*=UTF-8''([^;]+)/i.exec(cd);
  if (utf8) return decodeURIComponent(utf8[1].replace(/"/g, ''));
  const simples = /filename="?([^";]+)"?/i.exec(cd);
  return simples ? simples[1] : padrao;
}

class ApiClient {
  private static refreshPromise: Promise<string | null> | null = null;

  /**
   * Troca o refresh token por um novo par de tokens (o refresh é rotativo: o antigo deixa de valer).
   * Uma única promessa é compartilhada entre chamadas simultâneas, para não gastar o mesmo refresh duas vezes.
   */
  public static refreshAccessToken(): Promise<string | null> {
    if (this.refreshPromise) return this.refreshPromise;

    this.refreshPromise = (async () => {
      const refreshToken = sessaoStorage.refreshToken();
      if (!refreshToken) return null;
      try {
        const response = await fetch(montarUrl('/auth/refresh'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken }),
        });
        const json = (await response.json()) as ApiResponse<LoginResponse>;
        if (!response.ok || !json.isSuccess || !json.data) return null;
        sessaoStorage.salvar(json.data);
        return json.data.accessToken;
      } catch {
        return null;
      } finally {
        this.refreshPromise = null;
      }
    })();

    return this.refreshPromise;
  }

  private static async tokenValido(): Promise<string | null> {
    const token = sessaoStorage.token();
    if (token && !tokenExpirando(token)) return token;
    if (!sessaoStorage.refreshToken()) return token;
    return (await this.refreshAccessToken()) ?? token;
  }

  /** Faz a requisição com o token; em 401 tenta um refresh e repete uma vez. */
  public static async request(endpoint: string, opcoes: OpcoesRequisicao = {}): Promise<Response> {
    const { query, anonima, headers, ...init } = opcoes;
    const url = montarUrl(endpoint, query);

    const enviar = (token: string | null) =>
      fetch(url, {
        ...init,
        headers: { ...(headers as Record<string, string>), ...(token && !anonima ? { Authorization: `Bearer ${token}` } : {}) },
      });

    let response: Response;
    try {
      response = await enviar(anonima ? null : await this.tokenValido());
      if (response.status === 401 && !anonima) {
        const novo = await this.refreshAccessToken();
        if (novo) response = await enviar(novo);
        else window.dispatchEvent(new CustomEvent(EVENTO_SESSAO_EXPIRADA));
      }
    } catch {
      throw new ApiError(MENSAGEM_REDE, [{ code: 'NETWORK', message: MENSAGEM_REDE, target: null }], 0);
    }
    return response;
  }

  private static async erroDaResposta(response: Response): Promise<ApiError> {
    let errors: ApiErrorItem[] = [];
    try {
      const json = (await response.json()) as Partial<ApiResponse<unknown>>;
      if (Array.isArray(json.errors)) errors = json.errors;
    } catch {
      /* resposta sem corpo JSON */
    }
    if (errors.length === 0) {
      const message = response.status === 403 ? MENSAGEM_SEM_PERMISSAO : MENSAGEM_PADRAO;
      const code = response.status === 403 ? 'FORBIDDEN' : response.status === 404 ? 'NOT_FOUND' : 'INTERNAL_ERROR';
      errors = [{ code, message, target: null }];
    }
    return new ApiError(errors[0].message, errors, response.status);
  }

  private static async tratar<T>(response: Response): Promise<T> {
    if (response.status === 204) return undefined as T;
    if (!response.ok) throw await this.erroDaResposta(response);

    let json: ApiResponse<T>;
    try {
      json = await response.json();
    } catch {
      return undefined as T;
    }
    if (json.isSuccess) return json.data;
    const errors = Array.isArray(json.errors) && json.errors.length > 0
      ? json.errors
      : [{ code: 'INTERNAL_ERROR', message: MENSAGEM_PADRAO, target: null }];
    throw new ApiError(errors[0].message, errors, response.status);
  }

  private static comCorpo(metodo: string, dados: unknown, opcoes: OpcoesRequisicao): OpcoesRequisicao {
    return {
      ...opcoes,
      method: metodo,
      headers: { 'Content-Type': 'application/json', ...(opcoes.headers as Record<string, string>) },
      body: dados === undefined ? undefined : JSON.stringify(dados),
    };
  }

  public static async get<T>(endpoint: string, opcoes: OpcoesRequisicao = {}): Promise<T> {
    return this.tratar<T>(await this.request(endpoint, { ...opcoes, method: 'GET' }));
  }

  public static async post<T>(endpoint: string, dados?: unknown, opcoes: OpcoesRequisicao = {}): Promise<T> {
    return this.tratar<T>(await this.request(endpoint, this.comCorpo('POST', dados, opcoes)));
  }

  public static async put<T>(endpoint: string, dados?: unknown, opcoes: OpcoesRequisicao = {}): Promise<T> {
    return this.tratar<T>(await this.request(endpoint, this.comCorpo('PUT', dados, opcoes)));
  }

  public static async patch<T>(endpoint: string, dados?: unknown, opcoes: OpcoesRequisicao = {}): Promise<T> {
    return this.tratar<T>(await this.request(endpoint, this.comCorpo('PATCH', dados, opcoes)));
  }

  public static async delete<T>(endpoint: string, opcoes: OpcoesRequisicao = {}): Promise<T> {
    return this.tratar<T>(await this.request(endpoint, { ...opcoes, method: 'DELETE' }));
  }

  /** Baixa um arquivo binário (PDF) com o header de autorização. */
  public static async download(endpoint: string, nomePadrao = 'arquivo.pdf', opcoes: OpcoesRequisicao = {}): Promise<ArquivoBaixado> {
    const response = await this.request(endpoint, { ...opcoes, method: 'GET' });
    if (!response.ok) throw await this.erroDaResposta(response);
    const tipo = response.headers.get('Content-Type') ?? '';
    // Falha de negócio pode vir com 200 + envelope JSON.
    if (tipo.includes('application/json')) {
      const json = (await response.json()) as ApiResponse<unknown>;
      const errors = json.errors?.length ? json.errors : [{ code: 'INTERNAL_ERROR', message: MENSAGEM_PADRAO, target: null }];
      throw new ApiError(errors[0].message, errors, response.status);
    }
    return { blob: await response.blob(), nomeArquivo: nomeDoArquivo(response, nomePadrao) };
  }
}

export default ApiClient;
