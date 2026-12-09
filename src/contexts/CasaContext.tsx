import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Casa } from '../pages/tenants/types/casa';
import { setTenantScope } from '../services/tenantScope';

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
  
  const [casaId, setCasaIdState] = useState<number | null>(() => {
    if (initialCasaId !== null) {
      return initialCasaId;
    }
    const savedCasaId = localStorage.getItem('casaId');
    return savedCasaId ? Number(savedCasaId) : null;
  });
  const [casa, setCasa] = useState<Casa | null>(initialCasa);

  const setCasaId = (id: number | null): void => {
    setCasaIdState(id);
    setTenantScope(id);
  };

  // Fonction pour vérifier si une casa est sélectionnée
  const hasCasa = (): boolean => casaId !== null;

  // Fonction pour réinitialiser le contexte
  const clearCasa = (): void => {
    setCasaId(null);
    setCasa(null);
  };

  // Synchronise le périmètre API (en-tête X-Casa-ID) et localStorage.
  useEffect(() => {
    setTenantScope(casaId);

    if (casaId !== null) {
      localStorage.setItem('casaId', casaId.toString());
    } else {
      localStorage.removeItem('casaId');
    }
  }, [casaId]);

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