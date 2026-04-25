import React, { createContext, useContext, useState, useEffect } from 'react';
import apiService from '../services/api';
import { useAuth } from './AuthContext';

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
      setEntreprises(data || []);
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

export default EntrepriseContext;
