import React, { useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext.tsx';
import { useCasaManagement } from '../pages/tenants/hooks/useCasaManagement';

interface NoCasaWarningProps {
  message?: string;
  showCasaSelector?: boolean; // Optionnel : Afficher un sélecteur de casas pour les SuperAdmins
}

const NoCasaWarning: React.FC<NoCasaWarningProps> = ({
  message = 'Veuillez sélectionner une entreprise pour accéder à cette fonctionnalité.',
  showCasaSelector = false,
}) => {
  const { user } = useAuth();
  const isSuperAdmin = useCallback(() => user?.superAdmin === true, [user?.superAdmin]);
  const { safeIsSuperAdmin, casas, selectCasa, casaId } = useCasaManagement({ isSuperAdmin });

  // Le message ne doit être affiché QUE pour le SuperAdmin 
  if (!safeIsSuperAdmin()) { 
    return null; 
  }

  return (
    <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6">
      <div className="flex">
        <div className="flex-shrink-0">
          <i
            data-feather="alert-triangle"
            className="h-5 w-5 text-yellow-400"
          ></i>
        </div>
        <div className="ml-3">
          <p className="text-yellow-700">{message}</p>
          {showCasaSelector && safeIsSuperAdmin() && casas.length > 0 && (
            <div className="mt-3">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Sélectionner une entreprise :
              </label>
              <select
                value={casaId || ''}
                onChange={(e) => {
                  const selectedId = e.target.value ? Number(e.target.value) : null;
                  if (selectedId) {
                    const casaToSelect = casas.find((c) => c.id === selectedId);
                    if (casaToSelect) selectCasa(casaToSelect);
                  }
                }}
                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-yellow-500 focus:border-yellow-500 sm:text-sm rounded-md"
              >
                <option value="">-- Choisir une entreprise --</option>
                {casas.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.intituleCasa} ({c.codeCasa})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NoCasaWarning;