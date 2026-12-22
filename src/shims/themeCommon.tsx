import React, { createContext, useContext, useEffect, useState } from 'react';

export type ColorMode = 'dark' | 'light';

interface ThemeContextValue {
  colorMode: ColorMode;
  setColorMode: (mode: ColorMode) => void;
  toggleColorMode: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  colorMode: 'dark',
  setColorMode: () => {},
  toggleColorMode: () => {},
});

function getInitialColorMode(): ColorMode {
  if (typeof window === 'undefined') return 'dark';
  try {
    const saved = localStorage.getItem('kn-theme') || localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore storage errors
  }
  return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [colorMode, setColorModeState] = useState<ColorMode>(getInitialColorMode);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', colorMode);
    if (colorMode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('kn-theme', colorMode);
      localStorage.setItem('theme', colorMode);
    } catch {
      // ignore
    }
  }, [colorMode]);

  const setColorMode = (mode: ColorMode) => setColorModeState(mode);
  const toggleColorMode = () => setColorModeState((prev) => (prev === 'dark' ? 'light' : 'dark'));

  return (
    <ThemeContext.Provider value={{ colorMode, setColorMode, toggleColorMode }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useColorMode() {
  return useContext(ThemeContext);
}

export function useThemeConfig() {
  return {
    navbar: { title: 'Khalid Naami' },
    colorMode: { defaultMode: 'dark' },
  };
}
