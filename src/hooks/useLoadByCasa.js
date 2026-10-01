/* import { useCallback } from 'react';
import { useCasa } from './useCasa';
import { useAuth } from '../contexts/AuthContext';

**
 * Retourne une fonction fetch qui :
 * - Si casaId disponible → appelle fetchByCasa(casaId)
 * - Sinon (SuperAdmin sans entreprise sélectionnée) → appelle fetchAll()
 *
export function useLoadByCasa() {
  const { casaId } = useCasa();
  const { isSuperAdmin } = useAuth();

  const load = useCallback(
    async (fetchAll, fetchByCasa) => {
      if (casaId) {
        return fetchByCasa(casaId);
      }
      // SuperAdmin sans entreprise sélectionnée → tout afficher
      if (isSuperAdmin()) {
        return fetchAll();
      }
      return [];
    },
    [casaId, isSuperAdmin]
  );

  return { load, casaId };
}
 */