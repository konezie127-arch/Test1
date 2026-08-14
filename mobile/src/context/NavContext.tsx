import React, { useCallback, useState, createContext, useContext, ReactNode } from 'react';

interface NavContextType {
  currentScreen: string;
  params: any;
  navigate: (screen: string, params?: any) => void;
  goBack: () => void;
}

const NavContext = createContext<NavContextType | undefined>(undefined);

export const NavProvider = ({ children }: { children: ReactNode }) => {
  const [history, setHistory] = useState<{ screen: string; params: any }[]>([
    { screen: 'Splash', params: {} },
  ]);
  const current = history[history.length - 1];

  const navigate = useCallback((screen: string, params: any = {}) => {
    setHistory((prev) => [...prev, { screen, params }]);
  }, []);

  const goBack = useCallback(() => {
    setHistory((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
  }, []);

  return (
    <NavContext.Provider value={{ currentScreen: current.screen, params: current.params, navigate, goBack }}>
      {children}
    </NavContext.Provider>
  );
};

export const useNav = () => {
  const context = useContext(NavContext);
  if (context === undefined) {
    throw new Error('useNav must be used within a NavProvider');
  }
  return context;
};
