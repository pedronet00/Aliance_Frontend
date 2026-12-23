import type { LucideIcon } from 'lucide-react';
import { BookOpen, Building, Building2, Cake, CalendarCheck, ChartPie, Church, ClipboardCheck, ClipboardList, GraduationCap, HandCoins, HandHeart, HeartHandshake, LayoutDashboard, Mail, Megaphone, Music, Receipt, Settings, UserCog, Users } from 'lucide-react';
import type { Policy } from '../../../application/permissoes';

export interface ItemMenu {
  para: string;
  rotulo: string;
  icone: LucideIcon;
  /** Policy exigida (espelha a API). Sem policy: qualquer perfil da igreja. */
  policy?: Policy;
  /** Só para quem tem cadastro de membro vinculado (ex.: Minhas escalas). */
  exigeMembro?: boolean;
  /** Marca como ativo só na rota exata. */
  exato?: boolean;
}

export interface GrupoMenu {
  titulo?: string;
  itens: ItemMenu[];
}

/** Menu dentro de uma igreja. Itens sem permissão são escondidos (a API continua barrando). */
export const MENU_IGREJA: GrupoMenu[] = [
  {
    itens: [
      { para: '/dashboard', rotulo: 'Painel', icone: LayoutDashboard },
      { para: '/minhas-escalas', rotulo: 'Minhas escalas', icone: CalendarCheck, exigeMembro: true },
    ],
  },
  {
    titulo: 'Pessoas',
    itens: [
      { para: '/membros', rotulo: 'Membros', icone: Users },
      { para: '/aniversariantes', rotulo: 'Aniversariantes', icone: Cake },
    ],
  },
  {
    titulo: 'Igreja',
    itens: [
      { para: '/cultos', rotulo: 'Cultos', icone: Church },
      { para: '/ministerios', rotulo: 'Ministérios', icone: HeartHandshake, policy: 'Ministerios' },
      { para: '/escalas', rotulo: 'Escalas', icone: ClipboardList, policy: 'Ministerios' },
      { para: '/louvor/musicas', rotulo: 'Músicas', icone: Music },
    ],
  },
  {
    titulo: 'Escola Bíblica',
    itens: [
      { para: '/ebd/classes', rotulo: 'Classes e chamada', icone: GraduationCap },
      { para: '/ebd/periodos', rotulo: 'Lições', icone: BookOpen },
      { para: '/ebd/relatorios', rotulo: 'Relatórios da EBD', icone: ClipboardCheck, policy: 'Gestao' },
    ],
  },
  {
    titulo: 'Financeiro',
    itens: [
      { para: '/financeiro/lancar', rotulo: 'Lançar contribuição', icone: HandCoins, policy: 'Financeiro' },
      { para: '/financeiro/contribuicoes', rotulo: 'Contribuições', icone: Receipt, policy: 'Financeiro' },
      { para: '/financeiro/resumo', rotulo: 'Resumo', icone: ChartPie, policy: 'Financeiro' },
      { para: '/financeiro/dizimistas', rotulo: 'Dizimistas', icone: HandHeart, policy: 'Financeiro' },
    ],
  },
  {
    titulo: 'Comunicação',
    itens: [
      { para: '/comunicados', rotulo: 'Enviar comunicado', icone: Megaphone, policy: 'Gestao' },
      { para: '/emails', rotulo: 'E-mails enviados', icone: Mail, policy: 'Administracao' },
    ],
  },
  {
    titulo: 'Administração',
    itens: [
      { para: '/administracao/usuarios', rotulo: 'Usuários', icone: UserCog, policy: 'Administracao' },
      { para: '/administracao/congregacoes', rotulo: 'Congregações', icone: Building, policy: 'Administracao' },
      { para: '/administracao/igreja', rotulo: 'Dados da igreja', icone: Settings, policy: 'Administracao' },
    ],
  },
];

/** Menu da equipe Aliance (SuperAdmin fora de uma igreja). */
export const MENU_SUPERADMIN: GrupoMenu[] = [
  { titulo: 'Equipe Aliance', itens: [{ para: '/admin/igrejas', rotulo: 'Igrejas', icone: Building2 }] },
];
