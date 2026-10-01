import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Casa } from '../pages/tenants/types/casa';

// --- Types ---
interface CasaContextType {
  casaId: number | null;
  casa: Casa | null;
  setCasaId: (id: number | null) => void;
  setCasa: (casa: Casa | null) => void;
  hasCasa: () => boolean;
  clearCasa: () => void;
}

// --- Contexte par défaut (vide) ---
const CasaContext = createContext<CasaContextType | undefined>(undefined);

// --- Provider ---
interface CasaProviderProps {
  children: ReactNode;
  initialCasaId?: number | null;
  initialCasa?: Casa | null;
}

export const CasaProvider: React.FC<CasaProviderProps> = ({
  children,
  initialCasaId = null,
  initialCasa = null,
}) => {
  
  const [casaId, setCasaId] = useState<number | null>(initialCasaId);
  const [casa, setCasa] = useState<Casa | null>(initialCasa);

  // Fonction pour vérifier si une casa est sélectionnée
  const hasCasa = (): boolean => casaId !== null;

  // Fonction pour réinitialiser le contexte
  const clearCasa = (): void => {
    setCasaId(null);
    setCasa(null);
  };

  // Sauvegarder dans localStorage (optionnel)
  useEffect(() => {
    if (casaId !== null) {
      localStorage.setItem('casaId', casaId.toString());
    } else {
      localStorage.removeItem('casaId');
    }
  }, [casaId]);

  // Charger depuis localStorage (optionnel)
  useEffect(() => {
    if (initialCasaId === null && initialCasa === null) {
      const savedCasaId = localStorage.getItem('casaId');
      if (savedCasaId) {
        setCasaId(Number(savedCasaId));
      }
    }
  }, [initialCasaId, initialCasa]);

  return (
    <CasaContext.Provider
      value={{
        casaId,
        casa,
        setCasaId,
        setCasa,
        hasCasa,
        clearCasa,
      }}
    >
      {children}
    </CasaContext.Provider>
  );
};

// --- Hook personnalisé ---
export const useCasa = (): CasaContextType => {
  const context = useContext(CasaContext);
  if (!context) {
    throw new Error(
      'useCasa doit être utilisé dans un composant enveloppé par CasaProvider'
    );
  }
  return context;
};