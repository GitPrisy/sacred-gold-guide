import { createContext, useContext, useState } from 'react';

const StarterContext = createContext(null);

export function StarterProvider({ children }) {
  const [starter, setStarter] = useState('chikorita'); // 'chikorita' | 'cyndaquil' | 'totodile'

  const value = {
    starter,
    setStarter,
  };

  return (
    <StarterContext.Provider value={value}>
      {children}
    </StarterContext.Provider>
  );
}

export function useStarter() {
  const ctx = useContext(StarterContext);
  if (!ctx) {
    throw new Error('useStarter must be used within StarterProvider');
  }
  return ctx;
}

