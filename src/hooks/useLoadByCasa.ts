import { useCallback } from 'react';
import { useCasa } from './useCasa.ts';
import { useAuth } from '../contexts/AuthContext.tsx';

type FetchAllFunction<T> = () => Promise<T[]>;
type FetchByCasaFunction<T> = (casaId: string | number) => Promise<T[]>;

interface UseLoadByCasaResult<T> {
  load: (
    fetchAll: FetchAllFunction<T>,
    fetchByCasa: FetchByCasaFunction<T>
  ) => Promise<T[]>;
  casaId: string | number | null | undefined;
}

export function useLoadByCasa<T>(): UseLoadByCasaResult<T> {
  const { casaId } = useCasa();
  const { isSuperAdmin } = useAuth();

  const load = useCallback(
    async (
      fetchAll: FetchAllFunction<T>,
      fetchByCasa: FetchByCasaFunction<T>
    ): Promise<T[]> => {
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

  return {
    load,
    casaId,
  };
}