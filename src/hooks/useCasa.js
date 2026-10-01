/* import { useAuth } from '../contexts/AuthContext';
import { useCasa as useCasaContext } from '../contexts/CasaContext';


 * Retourne le casaId actif :
 * - Admin Casa → son propre casaId (fixe)
 * - SuperAdmin → la casa sélectionnée dans le contexte CasaContext
 
export function useCasa() {
  const { user } = useAuth();
  const casaContext = useCasaContext();

  // Priorité au contexte CasaContext, qui reflète la sélection active du SuperAdmin.
  if (casaContext?.casaId != null || casaContext?.casa) {
    return {
      casaId: casaContext.casaId,
      casa: casaContext.casa,
      setCasaId: casaContext.setCasaId,
      setCasa: casaContext.setCasa,
      clearCasa: casaContext.clearCasa,
      hasCasa: casaContext.hasCasa,
    };
  }

  return {
    casaId: user?.casaId || null,
    casa: user?.casa || null,
  };
}
 */