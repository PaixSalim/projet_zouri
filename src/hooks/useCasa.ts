import { useAuth } from '../contexts/AuthContext.tsx';
import { useCasa as useCasaContext } from '../contexts/CasaContext';
import type { Casa } from '../pages/tenants/types/casa';

interface CasaReturn {
  casaId: number | null;
  casa: Casa | null;
  setCasaId: (id: number | null) => void;
  setCasa: (casa: Casa | null) => void;
  clearCasa: () => void;
  hasCasa: () => boolean;
}

  /**
   * Retourne le casaId actif :
   * - Admin Casa → son propre casaId (fixe)
   * - SuperAdmin → la casa sélectionnée dans le contexte CasaContext
   */
export function useCasa(): CasaReturn {

  const { user } = useAuth();
  const casaContext = useCasaContext();

    // Priorité au contexte CasaContext, qui reflète la sélection active du SuperAdmin.
  if (casaContext.casaId != null || casaContext.casa) {
    return casaContext;
  }

  return {
    casaId: user?.casaId || null,
    casa: user?.casa || null,
    setCasaId: casaContext.setCasaId,
    setCasa: casaContext.setCasa,
    clearCasa: casaContext.clearCasa,
    hasCasa: casaContext.hasCasa,
  };
}