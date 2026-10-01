/* import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import apiService from '../services/api';
import { useAuth } from './AuthContext';

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  if (h.length < 6) return null;
  return `${parseInt(h.substring(0,2), 16)}, ${parseInt(h.substring(2,4), 16)}, ${parseInt(h.substring(4,6), 16)}`;
}

const EntrepriseContext = createContext();

export const useEntreprise = () => {
  const context = useContext(EntrepriseContext);
  if (!context) throw new Error('useEntreprise must be used within an EntrepriseProvider');
  return context;
};

export const EntrepriseProvider = ({ children }) => {
  const { user, isSuperAdmin, isAuthenticated } = useAuth();
  const [entrepriseActuelle, setEntrepriseActuelle] = useState(null);
  const [entreprises, setEntreprises] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadEntreprises = async () => {
    setLoading(true);
    try {
      const data = await apiService.getCasas();
      setEntreprises(data?.content || data || []);
    } catch (error) {
      console.error('Erreur chargement entreprises:', error);
    } finally {
      setLoading(false);
    }
  };

  const changerEntreprise = (entreprise) => {
    setEntrepriseActuelle(entreprise);
    localStorage.setItem('entrepriseActuelleId', entreprise?.id || '');
  };

  useEffect(() => {
    if (!isAuthenticated || !user) return;

    if (isSuperAdmin()) {
      // SuperAdmin : charger toutes les entreprises
      loadEntreprises();
      // Restaurer la dernière entreprise sélectionnée
      const savedId = localStorage.getItem('entrepriseActuelleId');
      if (savedId) {
        apiService.getCasaById(savedId)
          .then(casa => setEntrepriseActuelle(casa))
          .catch(() => {});
      }
    } else if (user.casaId) {
      // Admin Casa : charger son entreprise
      apiService.getCasaById(user.casaId)
        .then(casa => setEntrepriseActuelle(casa))
        .catch(() => {});
    }
  }, [isAuthenticated, user]);

  // Appliquer le thème de l'entreprise sur le document
  const applyTheme = useCallback(() => {
    const root = document.documentElement;
    const c1 = entrepriseActuelle?.config?.couleurPrincipale || '#1C3FAA';
    const c2 = entrepriseActuelle?.config?.couleurSecondaire || '#172E7C';
    root.style.setProperty('--color-theme-1', c1);
    root.style.setProperty('--color-theme-2', c2);
    const rgb1 = hexToRgb(c1);
    const rgb2 = hexToRgb(c2);
    if (rgb1) root.style.setProperty('--color-theme-1-rgb', rgb1);
    if (rgb2) root.style.setProperty('--color-theme-2-rgb', rgb2);
  }, [entrepriseActuelle]);

  useEffect(() => {
    applyTheme();
  }, [applyTheme]);

  return (
    <EntrepriseContext.Provider value={{
      entrepriseActuelle,
      entreprises,
      loading,
      loadEntreprises,
      changerEntreprise,
    }}>
      {children}
    </EntrepriseContext.Provider>
  );
};

export default EntrepriseContext; */