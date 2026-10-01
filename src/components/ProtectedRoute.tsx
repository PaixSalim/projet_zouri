import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.tsx';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredPermission?: string | null;
  requiredRole?: string | null;
  requireSuperAdmin?: boolean;
  requireAdminCasa?: boolean;
  fallbackPath?: string;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredPermission = null,
  requiredRole = null,
  requireSuperAdmin = false,
  requireAdminCasa = false,
  fallbackPath = '/login',
}) => {
  const {
    isAuthenticated,
    loading,
    hasPermission,
    hasRole,
    isSuperAdmin,
    isAdminCasa,
  } = useAuth();

  const location = useLocation();

  // Authentification en cours
  if (loading) {
    return (
      <div className="min-h-screen bg-theme-2 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-theme-1"></div>
      </div>
    );
  }

  // Utilisateur non authentifié
  if (!isAuthenticated) {
    return (
      <Navigate
        to={fallbackPath}
        state={{ from: location }}
        replace
      />
    );
  }

  // Vérification Super Administrateur
  if (requireSuperAdmin && !isSuperAdmin()) {
    return (
      <div className="min-h-screen bg-theme-2 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl text-theme-13 mb-4">
            <i data-feather="shield-off"></i>
          </div>

          <h1 className="text-2xl font-bold text-theme-7 mb-2">
            Accès Refusé
          </h1>

          <p className="text-theme-13 mb-4">
            Cette page nécessite des droits de Super Administrateur.
          </p>

          <button
            type="button"
            onClick={() => window.history.back()}
            className="bg-theme-1 text-white px-4 py-2 rounded-lg hover:bg-theme-3"
          >
            Retour
          </button>
        </div>
      </div>
    );
  }

  // Vérification Administrateur Casa
  if (requireAdminCasa && !isAdminCasa()) {
    return (
      <div className="min-h-screen bg-theme-2 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl text-theme-13 mb-4">
            <i data-feather="home"></i>
          </div>

          <h1 className="text-2xl font-bold text-theme-7 mb-2">
            Accès Refusé
          </h1>

          <p className="text-theme-13 mb-4">
            Cette page nécessite des droits d'Administrateur de Casa.
          </p>

          <button
            type="button"
            onClick={() => window.history.back()}
            className="bg-theme-1 text-white px-4 py-2 rounded-lg hover:bg-theme-3"
          >
            Retour
          </button>
        </div>
      </div>
    );
  }

  // Vérification du rôle
  if (requiredRole && !hasRole(requiredRole)) {
    return (
      <div className="min-h-screen bg-theme-2 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl text-theme-13 mb-4">
            <i data-feather="user-x"></i>
          </div>

          <h1 className="text-2xl font-bold text-theme-7 mb-2">
            Accès Refusé
          </h1>

          <p className="text-theme-13 mb-4">
            Vous n'avez pas le rôle requis pour accéder à cette page.
          </p>

          <button
            type="button"
            onClick={() => window.history.back()}
            className="bg-theme-1 text-white px-4 py-2 rounded-lg hover:bg-theme-3"
          >
            Retour
          </button>
        </div>
      </div>
    );
  }

  // Vérification de la permission
  if (
    requiredPermission &&
    !hasPermission(requiredPermission)
  ) {
    return (
      <div className="min-h-screen bg-theme-2 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl text-theme-13 mb-4">
            <i data-feather="lock"></i>
          </div>

          <h1 className="text-2xl font-bold text-theme-7 mb-2">
            Accès Refusé
          </h1>

          <p className="text-theme-13 mb-4">
            Vous n'avez pas les permissions nécessaires pour accéder à cette page.
          </p>

          <button
            type="button"
            onClick={() => window.history.back()}
            className="bg-theme-1 text-white px-4 py-2 rounded-lg hover:bg-theme-3"
          >
            Retour
          </button>
        </div>
      </div>
    );
  }

  // Toutes les vérifications sont passées
  return <>{children}</>;
};

export default ProtectedRoute;