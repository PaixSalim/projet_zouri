/* import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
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

function buildUserFromProfile(profile) {
  const permissions = (profile.roles || [])
    .flatMap(role => role.permissions || [])
    .map(permission => permission.codePermission)
    .filter(Boolean);

  const roles = (profile.roles || [])
    .map(role => role.libelleRole)
    .filter(Boolean);

  return {
    id: profile.id,
    nom: profile.nom,
    username: profile.username,
    email: profile.email,
    tel: profile.tel,
    superAdmin: profile.superAdmin === true,
    actif: profile.actif,
    casaId: profile.casa?.id || profile.casaId || null,
    casa: profile.casa || null,
    roles,
    permissions,
  };
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const loadFullProfile = useCallback(async () => {
    const profile = await apiService.getCurrentUser();
    if (!profile) throw new Error('Profil utilisateur introuvable');
    return buildUserFromProfile(profile);
  }, []);

  useEffect(() => {
    const init = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        const decoded = decodeJwt(token);
        if (decoded?.exp && decoded.exp * 1000 > Date.now()) {
          apiService.setToken(token);
          try {
            const userData = await loadFullProfile();
            setUser(userData);
            setIsAuthenticated(true);
          } catch (error) {
            console.error('Erreur chargement profil:', error);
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

    void init();
  }, [loadFullProfile]);

  const clearSession = useCallback(() => {
    apiService.setToken(null);
    localStorage.removeItem('token');
    localStorage.removeItem('refresh_token');
    setUser(null);
    setIsAuthenticated(false);
  }, []);

  const login = async credentials => {
    try {
      const data = await apiService.login(credentials);
      const decoded = decodeJwt(data.access_token);
      if (!decoded?.sub) return { success: false, message: 'Token invalide' };

      const userData = await loadFullProfile();
      setUser(userData);
      setIsAuthenticated(true);
      return { success: true, user: userData };
    } catch (error) {
      console.error('Erreur de connexion:', error);
      clearSession();
      return { success: false, message: error.message || 'Erreur de connexion' };
    }
  };

  const logout = async () => {
    try {
      await apiService.logout();
    } catch (error) {
      console.warn('Erreur lors de la déconnexion côté serveur:', error);
    } finally {
      clearSession();
    }
  };

  const isSuperAdmin = () => user?.superAdmin === true || user?.roles?.includes('SUPER_ADMIN');
  const hasPermission = permission => !user ? false : isSuperAdmin() || user.permissions?.includes(permission) || false;
  const hasRole = role => !user ? false : isSuperAdmin() || user.roles?.includes(role) || false;
  const isAdminCasa = () => !!user?.casaId && !isSuperAdmin();
  const getUserCasa = () => user?.casa || null;

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      isAuthenticated,
      login,
      logout,
      hasPermission,
      hasRole,
      isSuperAdmin,
      isAdminCasa,
      getUserCasa,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
 */