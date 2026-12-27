import React from 'react';
import { Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.tsx';
import { useCasa } from '../contexts/CasaContext.tsx';
import NoCasaWarning from './NoCasaWarning.tsx';

/**
 * Écrans de gestion (achats, stock, ventes, RH, finances) : ils travaillent toujours sur
 * une entreprise. Un superadmin qui n'en a pas choisi est invité à le faire, au lieu de
 * recevoir des erreurs du serveur.
 */
const EntrepriseRequise: React.FC = () => {
  const { user } = useAuth();
  const { casaId } = useCasa();

  if (user?.superAdmin === true && casaId == null) {
    return <NoCasaWarning showCasaSelector />;
  }
  return <Outlet />;
};

export default EntrepriseRequise;
