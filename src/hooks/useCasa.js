import { useAuth } from '../contexts/AuthContext';
import { useEntreprise } from '../contexts/EntrepriseContext';

/**
 * Retourne le casaId actif :
 * - Admin Casa → son propre casaId (fixe)
 * - SuperAdmin → l'entreprise sélectionnée dans le contexte
 */
export function useCasa() {
  const { user, isSuperAdmin } = useAuth();
  const { entrepriseActuelle } = useEntreprise();

  if (isSuperAdmin()) {
    return {
      casaId: entrepriseActuelle?.id || null,
      casa: entrepriseActuelle || null,
    };
  }

  return {
    casaId: user?.casaId || null,
    casa: user?.casa || null,
  };
}
