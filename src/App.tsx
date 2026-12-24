import { Toaster } from 'react-hot-toast';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './application/contexts/AuthContext';
import { ThemeProvider } from './application/contexts/ThemeContext';
import { TelaCarregando } from './presentation/components/comum/Carregando';
import { Layout } from './presentation/components/layout/Layout';
import { RedirecionarInicio, RotaIgreja, RotaPolicy, RotaPrivada, RotaPublica } from './presentation/components/rotas';
import { CadastroIgreja } from './presentation/pages/acesso/CadastroIgreja';
import { DefinirSenha } from './presentation/pages/acesso/DefinirSenha';
import { Entrar } from './presentation/pages/acesso/Entrar';
import { EsqueciSenha } from './presentation/pages/acesso/EsqueciSenha';
import { MinhaConta } from './presentation/pages/conta/MinhaConta';
import { ContribuicaoDetalhe } from './presentation/pages/financeiro/ContribuicaoDetalhe';
import { Contribuicoes } from './presentation/pages/financeiro/Contribuicoes';
import { Dizimistas } from './presentation/pages/financeiro/Dizimistas';
import { LancarContribuicao } from './presentation/pages/financeiro/LancarContribuicao';
import { ResumoFinanceiro } from './presentation/pages/financeiro/ResumoFinanceiro';
import { ConfiguracoesCultos } from './presentation/pages/cultos/ConfiguracoesCultos';
import { CultoDetalhe } from './presentation/pages/cultos/CultoDetalhe';
import { Cultos } from './presentation/pages/cultos/Cultos';
import { EscalaDetalhe } from './presentation/pages/escalas/EscalaDetalhe';
import { Escalas } from './presentation/pages/escalas/Escalas';
import { MinhasEscalas } from './presentation/pages/escalas/MinhasEscalas';
import { Chamada } from './presentation/pages/ebd/Chamada';
import { ClasseDetalhe } from './presentation/pages/ebd/ClasseDetalhe';
import { Classes } from './presentation/pages/ebd/Classes';
import { Periodos } from './presentation/pages/ebd/Periodos';
import { RelatoriosEbd } from './presentation/pages/ebd/RelatoriosEbd';
import { Congregacoes } from './presentation/pages/administracao/Congregacoes';
import { DadosIgreja } from './presentation/pages/administracao/DadosIgreja';
import { Usuarios } from './presentation/pages/administracao/Usuarios';
import { EmailsEnviados } from './presentation/pages/comunicacao/EmailsEnviados';
import { EnviarComunicado } from './presentation/pages/comunicacao/EnviarComunicado';
import { MaisTocadas } from './presentation/pages/louvor/MaisTocadas';
import { MusicaFicha } from './presentation/pages/louvor/MusicaFicha';
import { MusicaForm } from './presentation/pages/louvor/MusicaForm';
import { Musicas } from './presentation/pages/louvor/Musicas';
import { RepertorioCulto } from './presentation/pages/louvor/RepertorioCulto';
import { Aniversariantes } from './presentation/pages/membros/Aniversariantes';
import { Cargos } from './presentation/pages/membros/Cargos';
import { MembroFicha } from './presentation/pages/membros/MembroFicha';
import { MembroForm } from './presentation/pages/membros/MembroForm';
import { Membros } from './presentation/pages/membros/Membros';
import { MinisterioDetalhe } from './presentation/pages/ministerios/MinisterioDetalhe';
import { Ministerios } from './presentation/pages/ministerios/Ministerios';
import { Painel } from './presentation/pages/painel/Painel';
import { NaoEncontrado } from './presentation/pages/sistema/NaoEncontrado';
import { SemPermissao } from './presentation/pages/sistema/SemPermissao';
import { Igrejas } from './presentation/pages/superadmin/Igrejas';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider fallback={<TelaCarregando />}>
        <BrowserRouter>
          <Toaster
            position="top-right"
            containerStyle={{ top: 16, right: 16 }}
            toastOptions={{
              className: 'app-toast',
              duration: 4500,
              style: { background: 'var(--surface)', color: 'var(--ink)', border: '1px solid var(--line)', boxShadow: 'var(--shadow-md)' },
              success: { iconTheme: { primary: 'var(--success)', secondary: 'var(--surface)' } },
              error: { duration: 6000, iconTheme: { primary: 'var(--danger)', secondary: 'var(--surface)' } },
            }}
          />
          <Routes>
            {/* Públicas */}
            <Route path="/entrar" element={<RotaPublica><Entrar /></RotaPublica>} />
            <Route path="/esqueci-senha" element={<RotaPublica><EsqueciSenha /></RotaPublica>} />
            <Route path="/cadastro" element={<RotaPublica><CadastroIgreja /></RotaPublica>} />
            {/* Links de e-mail: abrem mesmo com alguém logado no navegador. */}
            <Route path="/redefinir-senha" element={<DefinirSenha modo="redefinir" />} />
            <Route path="/definir-senha" element={<DefinirSenha modo="convite" />} />

            <Route path="/" element={<RotaPrivada><Layout /></RotaPrivada>}>
              <Route index element={<RedirecionarInicio />} />

              {/* Equipe Aliance */}
              <Route path="admin/igrejas" element={<RotaPolicy policy="SuperAdmin"><Igrejas /></RotaPolicy>} />

              {/* Igreja */}
              <Route path="dashboard" element={<RotaIgreja><Painel /></RotaIgreja>} />
              <Route path="minha-conta" element={<MinhaConta />} />

              {/* Membresia */}
              <Route path="membros" element={<RotaIgreja><Membros /></RotaIgreja>} />
              <Route path="membros/novo" element={<RotaIgreja><RotaPolicy policy="Gestao"><MembroForm /></RotaPolicy></RotaIgreja>} />
              <Route path="membros/cargos" element={<RotaIgreja><RotaPolicy policy="Gestao"><Cargos /></RotaPolicy></RotaIgreja>} />
              <Route path="membros/:id" element={<RotaIgreja><MembroFicha /></RotaIgreja>} />
              <Route path="membros/:id/editar" element={<RotaIgreja><RotaPolicy policy="Gestao"><MembroForm /></RotaPolicy></RotaIgreja>} />
              <Route path="aniversariantes" element={<RotaIgreja><Aniversariantes /></RotaIgreja>} />

              {/* Cultos */}
              <Route path="cultos" element={<RotaIgreja><Cultos /></RotaIgreja>} />
              <Route path="cultos/configuracoes" element={<RotaIgreja><RotaPolicy policy="Gestao"><ConfiguracoesCultos /></RotaPolicy></RotaIgreja>} />
              <Route path="cultos/:id" element={<RotaIgreja><CultoDetalhe /></RotaIgreja>} />

              {/* Ministérios e escalas: consulta liberada a todos (como na API); as ações dependem do perfil. */}
              <Route path="ministerios" element={<RotaIgreja><Ministerios /></RotaIgreja>} />
              <Route path="ministerios/:id" element={<RotaIgreja><MinisterioDetalhe /></RotaIgreja>} />
              <Route path="escalas" element={<RotaIgreja><Escalas /></RotaIgreja>} />
              <Route path="escalas/:id" element={<RotaIgreja><EscalaDetalhe /></RotaIgreja>} />
              <Route path="minhas-escalas" element={<RotaIgreja><MinhasEscalas /></RotaIgreja>} />

              {/* Louvor */}
              <Route path="louvor/musicas" element={<RotaIgreja><Musicas /></RotaIgreja>} />
              <Route path="louvor/musicas/nova" element={<RotaIgreja><RotaPolicy policy="Ministerios"><MusicaForm /></RotaPolicy></RotaIgreja>} />
              <Route path="louvor/musicas/:id" element={<RotaIgreja><MusicaFicha /></RotaIgreja>} />
              <Route path="louvor/musicas/:id/editar" element={<RotaIgreja><RotaPolicy policy="Ministerios"><MusicaForm /></RotaPolicy></RotaIgreja>} />
              <Route path="louvor/mais-tocadas" element={<RotaIgreja><MaisTocadas /></RotaIgreja>} />
              <Route path="cultos/:id/repertorio" element={<RotaIgreja><RotaPolicy policy="Ministerios"><RepertorioCulto /></RotaPolicy></RotaIgreja>} />

              {/* EBD: a chamada é liberada a todos porque o professor pode ter qualquer perfil; a página e a API conferem. */}
              <Route path="ebd" element={<Navigate to="/ebd/classes" replace />} />
              <Route path="ebd/classes" element={<RotaIgreja><Classes /></RotaIgreja>} />
              <Route path="ebd/classes/:id" element={<RotaIgreja><ClasseDetalhe /></RotaIgreja>} />
              <Route path="ebd/classes/:id/chamada" element={<RotaIgreja><Chamada /></RotaIgreja>} />
              <Route path="ebd/periodos" element={<RotaIgreja><Periodos /></RotaIgreja>} />
              <Route path="ebd/relatorios" element={<RotaIgreja><RotaPolicy policy="Gestao"><RelatoriosEbd /></RotaPolicy></RotaIgreja>} />

              {/* Financeiro */}
              <Route path="financeiro" element={<Navigate to="/financeiro/resumo" replace />} />
              <Route path="financeiro/resumo" element={<RotaIgreja><RotaPolicy policy="Financeiro"><ResumoFinanceiro /></RotaPolicy></RotaIgreja>} />
              <Route path="financeiro/lancar" element={<RotaIgreja><RotaPolicy policy="Financeiro"><LancarContribuicao /></RotaPolicy></RotaIgreja>} />
              <Route path="financeiro/contribuicoes" element={<RotaIgreja><RotaPolicy policy="Financeiro"><Contribuicoes /></RotaPolicy></RotaIgreja>} />
              <Route path="financeiro/contribuicoes/:id" element={<RotaIgreja><RotaPolicy policy="Financeiro"><ContribuicaoDetalhe /></RotaPolicy></RotaIgreja>} />
              <Route path="financeiro/dizimistas" element={<RotaIgreja><RotaPolicy policy="Financeiro"><Dizimistas /></RotaPolicy></RotaIgreja>} />

              {/* Comunicação e administração */}
              <Route path="comunicados" element={<RotaIgreja><RotaPolicy policy="Gestao"><EnviarComunicado /></RotaPolicy></RotaIgreja>} />
              <Route path="emails" element={<RotaIgreja><RotaPolicy policy="Administracao"><EmailsEnviados /></RotaPolicy></RotaIgreja>} />
              <Route path="administracao/usuarios" element={<RotaIgreja><RotaPolicy policy="Administracao"><Usuarios /></RotaPolicy></RotaIgreja>} />
              <Route path="administracao/congregacoes" element={<RotaIgreja><RotaPolicy policy="Administracao"><Congregacoes /></RotaPolicy></RotaIgreja>} />
              <Route path="administracao/igreja" element={<RotaIgreja><RotaPolicy policy="Administracao"><DadosIgreja /></RotaPolicy></RotaIgreja>} />

              <Route path="sem-permissao" element={<SemPermissao />} />
              <Route path="*" element={<NaoEncontrado />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
