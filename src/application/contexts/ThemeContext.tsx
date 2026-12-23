import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

export type Tema = 'claro' | 'escuro';

const CHAVE = '@Aliance:tema';

interface ThemeContextValue {
  tema: Tema;
  isDark: boolean;
  alternarTema: () => void;
  definirTema: (tema: Tema) => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

function temaInicial(): Tema {
  return localStorage.getItem(CHAVE) === 'escuro' ? 'escuro' : 'claro';
}

function aplicar(tema: Tema) {
  document.documentElement.dataset.theme = tema === 'escuro' ? 'dark' : 'light';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', tema === 'escuro' ? '#120D19' : '#2A1F3D');
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [tema, setTema] = useState<Tema>(temaInicial);

  useEffect(() => aplicar(tema), [tema]);

  const definirTema = useCallback((novo: Tema) => {
    const raiz = document.documentElement;
    raiz.classList.add('theme-transition');
    window.setTimeout(() => raiz.classList.remove('theme-transition'), 300);
    localStorage.setItem(CHAVE, novo);
    setTema(novo);
  }, []);

  const alternarTema = useCallback(() => definirTema(tema === 'escuro' ? 'claro' : 'escuro'), [tema, definirTema]);

  return (
    <ThemeContext.Provider value={{ tema, isDark: tema === 'escuro', alternarTema, definirTema }}>
      {children}
    </ThemeContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme deve ser usado dentro de ThemeProvider');
  return ctx;
}
