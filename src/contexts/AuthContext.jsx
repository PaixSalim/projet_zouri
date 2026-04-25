import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import apiService from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};

function decodeJwt(token) {
  try {
    const payload = token.split('.')[1];
    return JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
  } catch {
    return null;
  }
}

// Construit l'objet user complet depuis la réponse GET /user/{id}
function buildUserFromProfile(profile) {
  const permissions = (profile.roles || [])
    .flatMap(r => r.permissions || [])
    .map(p => p.codePermission)
    .filter(Boolean);

  const roles = (profile.roles || []).map(r => r.libelleRole).filter(Boolean);

  return {
    id: profile.id,
    nom: profile.nom,
    username: profile.username,
    email: profile.email,
    tel: profile.tel,
    superAdmin: profile.superAdmin === true,
    actif: profile.actif,
    casaId: profile.casa?.id || null,
    casa: profile.casa || null,
    roles,
    permissions,
  };
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Charge le profil complet : GET /user → trouver par email → GET /user/{id}
  const loadFullProfile = useCallback(async (email) => {
    const users = await apiService.getUsers();
    const found = users.find(u => u.email === email);
    if (!found) throw new Error('Utilisateur introuvable');
    const profile = await apiService.getUserById(found.id);
    return buildUserFromProfile(profile);
  }, []);

  // Au démarrage : vérifier si un token valide existe
  useEffect(() => {
    const init = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        const decoded = decodeJwt(token);
        if (decoded && decoded.exp * 1000 > Date.now()) {
          apiService.setToken(token);
          try {
            const userData = await loadFullProfile(decoded.sub);
            setUser(userData);
            setIsAuthenticated(true);
          } catch (e) {
            console.error('Erreur chargement profil:', e);
            apiService.setToken(null);
            localStorage.removeItem('token');
            localStorage.removeItem('refresh_token');
          }
        } else {
          apiService.setToken(null);
          localStorage.removeItem('token');
          localStorage.removeItem('refresh_token');
        }
      }
      setLoading(false);
    };
    init();
  }, [loadFullProfile]);

  const login = async (credentials) => {
    try {
      const data = await apiService.login(credentials);
      // Décoder le token pour extraire l'email (sub)
      const decoded = decodeJwt(data.access_token);
      if (!decoded?.sub) return { success: false, message: 'Token invalide' };

      // Charger le profil complet via l'API
      const userData = await loadFullProfile(decoded.sub);
      setUser(userData);
      setIsAuthenticated(true);
      return { success: true };
    } catch (error) {
      return { success: false, message: error.message || 'Erreur de connexion' };
    }
  };

  const logout = async () => {
    try { await apiService.logout(); } catch {}
    setUser(null);
    setIsAuthenticated(false);
  };

  const isSuperAdmin = () => user?.superAdmin === true || user?.roles?.includes('SUPER_ADMIN');

  const hasPermission = (permission) => {
    if (!user) return false;
    if (isSuperAdmin()) return true;
    return user.permissions?.includes(permission) || false;
  };

  const hasRole = (role) => {
    if (!user) return false;
    if (isSuperAdmin()) return true;
    return user.roles?.includes(role) || false;
  };

  const isAdminCasa = () => !!user?.casaId && !isSuperAdmin();
  const getUserCasa = () => user?.casa || null;

  return (
    <AuthContext.Provider value={{
      user, loading, isAuthenticated,
      login, logout,
      hasPermission, hasRole,
      isSuperAdmin, isAdminCasa, getUserCasa,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
