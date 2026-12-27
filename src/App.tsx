import React from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  Outlet,
  useNavigate,
} from 'react-router-dom';

import { CasaProvider } from './contexts/CasaContext';
import { AuthProvider, useAuth } from './contexts/AuthContext.tsx';

import ProtectedRoute from './components/ProtectedRoute.tsx';
import EntrepriseRequise from './components/EntrepriseRequise.tsx';
import { ToastProvider } from './contexts/ToastContext.tsx';
import { EntrepriseProvider } from './contexts/EntrepriseContext.tsx';

import MainLayout from './layouts/MainLayout.tsx';

// Pages
import Login from './pages/users/Login.tsx';
import SetupPassword from './pages/users/SetupPassword.tsx';
import ResetPassword from './pages/users/ResetPassword.tsx';
import ConfirmEmail from './pages/users/ConfirmEmail.tsx';
import Dashboard from './pages/Dashboard.tsx';
import ModulePlaceholder from './pages/ModulePlaceholder.tsx';

import PlansAbonnement from './pages/abonnements/components/Plans.tsx';
import AbonnementsPage from './pages/abonnements/components/Abonnements.tsx';
import FacturesAbonnement from './pages/abonnements/components/FacturesAbonnement.tsx';

import Fournisseurs from './pages/achats/components/Fournisseurs.tsx';
import CommandesFournisseurs from './pages/achats/components/CommandesFournisseurs.tsx';
import FacturesFournisseurs from './pages/achats/components/FacturesFournisseurs.tsx';
import Receptions from './pages/achats/components/Receptions.tsx';
import RetoursFournisseurs from './pages/achats/components/RetoursFournisseurs.tsx';
import Clients from './pages/ventes/components/Clients.tsx';
import Ventes from './pages/ventes/components/Ventes.tsx';
import Factures from './pages/ventes/components/Factures.tsx';
import Devis from './pages/ventes/components/Devis.tsx';
import Avoirs from './pages/ventes/components/Avoirs.tsx';
import Taxes from './pages/finances/components/Taxes.tsx';
import Remises from './pages/finances/components/Remises.tsx';
import Paiements from './pages/finances/components/Paiements.tsx';
import PaiementsFournisseurs from './pages/finances/components/PaiementsFournisseurs.tsx';
import JournalTresorerie from './pages/finances/components/JournalTresorerie.tsx';
import Employes from './pages/rh/components/Employes.tsx';
import Departements from './pages/rh/components/Departements.tsx';
import Postes from './pages/rh/components/Postes.tsx';
import Conges from './pages/rh/components/Conges.tsx';
import Presences from './pages/rh/components/Presences.tsx';
import FichesPaie from './pages/rh/components/FichesPaie.tsx';
import Produits from './pages/stocks/components/Produits.tsx';
import CategoriesPage from './pages/stocks/components/Categories.tsx';
import Entrepots from './pages/stocks/components/Entrepots.tsx';
import StocksPage from './pages/stocks/components/Stocks.tsx';
import MouvementsStock from './pages/stocks/components/MouvementsStock.tsx';
import SeuilsAlerte from './pages/stocks/components/SeuilsAlerte.tsx';
import Inventaires from './pages/stocks/components/Inventaires.tsx';

import RolesPermissions from './pages/users/RolePermissions.tsx';
import UsersTsx from './pages/users/components/Users.tsx';
import RolesTsx from './pages/users/components/Roles.tsx';
import InvitationsTsx from './pages/users/components/Invitations.tsx';
import ProfileTsx from './pages/users/components/Profile.tsx';

import CasaManagement from './pages/tenants/CasaManagement.tsx';
import ParametresEntrepriseTsx from './pages/tenants/ParametresEntreprise.tsx';

/* ============================================================
   LAYOUT
   ============================================================ */

const LayoutWrapper: React.FC = () => {
  return (
    <MainLayout>
      <Outlet />
    </MainLayout>
  );
};

/* ============================================================
   CASA MANAGEMENT
   ============================================================ */

const CasaManagementRoute: React.FC = () => {
  const { hasPermission, isSuperAdmin } = useAuth();
  const navigate = useNavigate();

  return (
    <CasaManagement
      hasPermission={hasPermission}
      isSuperAdmin={isSuperAdmin}
      handleGererUsers={() => navigate('/utilisateurs')}
    />
  );
};

/* ============================================================
   APP
   ============================================================ */

function App(): React.ReactElement {
  return (
    <CasaProvider>
      <AuthProvider>
        <ToastProvider>
          <EntrepriseProvider>
            <Router>
              <Routes>

                {/* ==================================================
                   LOGIN
                   ================================================== */}

                <Route
                  path="/login"
                  element={<Login />}
                />

                {/* Activation du compte administrateur (lien reçu par e-mail) */}
                <Route
                  path="/auth/setup-password"
                  element={<SetupPassword />}
                />

                {/* Confirmation d'une auto-inscription (lien reçu par e-mail) */}
                <Route
                  path="/auth/confirm"
                  element={<ConfirmEmail />}
                />

                {/* Mot de passe oublié (lien du code reçu par e-mail) */}
                <Route
                  path="/auth/reset-password"
                  element={<ResetPassword />}
                />

                {/* ==================================================
                   ROUTES PRINCIPALES
                   ================================================== */}

                <Route
                  path="/"
                  element={<LayoutWrapper />}
                >

                  {/* Redirection racine */}
                  <Route
                    index
                    element={
                      <Navigate
                        to="/dashboard"
                        replace
                      />
                    }
                  />

                  {/* ==================================================
                     DASHBOARD
                     ================================================== */}

                  <Route
                    path="dashboard"
                    element={
                      <ProtectedRoute>
                        <Dashboard />
                      </ProtectedRoute>
                    }
                  />

                  {/* Écrans qui travaillent sur une entreprise */}
                  <Route element={<EntrepriseRequise />}>

                  {/* ==================================================
                     MODULE ACHATS
                     ================================================== */}

                  <Route
                    path="fournisseurs"
                    element={
                      <ProtectedRoute
                        requiredPermission="FOURNISSEUR_READ"
                      >
                        <Fournisseurs />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="commandes-fournisseurs"
                    element={
                      <ProtectedRoute
                        requiredPermission="COMMANDE_FOURNISSEUR_READ"
                      >
                        <CommandesFournisseurs />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="factures-fournisseurs"
                    element={
                      <ProtectedRoute
                        requiredPermission="FACTURE_FOURNISSEUR_READ"
                      >
                        <FacturesFournisseurs />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="receptions"
                    element={
                      <ProtectedRoute
                        requiredPermission="RECEPTION_READ"
                      >
                        <Receptions />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="retours-fournisseurs"
                    element={
                      <ProtectedRoute
                        requiredPermission="RETOUR_FOURNISSEUR_READ"
                      >
                        <RetoursFournisseurs />
                      </ProtectedRoute>
                    }
                  />

                  {/* ==================================================
                     MODULE STOCK
                     ================================================== */}

                  <Route
                    path="produits"
                    element={
                      <ProtectedRoute
                        requiredPermission="PRODUIT_READ"
                      >
                        <Produits />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="mouvements-stock"
                    element={
                      <ProtectedRoute
                        requiredPermission="MOUVEMENT_STOCK_READ"
                      >
                        <MouvementsStock />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="categories"
                    element={
                      <ProtectedRoute
                        requiredPermission="CATEGORIE_READ"
                      >
                        <CategoriesPage />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="entrepots"
                    element={
                      <ProtectedRoute
                        requiredPermission="ENTREPOT_READ"
                      >
                        <Entrepots />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="stocks"
                    element={
                      <ProtectedRoute
                        requiredPermission="STOCK_READ"
                      >
                        <StocksPage />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="seuils-alerte"
                    element={
                      <ProtectedRoute
                        requiredPermission="SEUIL_ALERTE_READ"
                      >
                        <SeuilsAlerte />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="inventaires"
                    element={
                      <ProtectedRoute
                        requiredPermission="INVENTAIRE_READ"
                      >
                        <Inventaires />
                      </ProtectedRoute>
                    }
                  />

                  {/* ==================================================
                     MODULE VENTES
                     ================================================== */}

                  <Route
                    path="clients"
                    element={
                      <ProtectedRoute
                        requiredPermission="CLIENT_READ"
                      >
                        <Clients />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="ventes"
                    element={
                      <ProtectedRoute
                        requiredPermission="VENTE_READ"
                      >
                        <Ventes />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="factures"
                    element={
                      <ProtectedRoute
                        requiredPermission="FACTURE_READ"
                      >
                        <Factures />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="devis"
                    element={
                      <ProtectedRoute
                        requiredPermission="DEVIS_READ"
                      >
                        <Devis />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="avoirs"
                    element={
                      <ProtectedRoute
                        requiredPermission="AVOIR_READ"
                      >
                        <Avoirs />
                      </ProtectedRoute>
                    }
                  />

                  {/* ==================================================
                     MODULE RH
                     ================================================== */}

                  <Route
                    path="employes"
                    element={
                      <ProtectedRoute
                        requiredPermission="EMPLOYE_READ"
                      >
                        <Employes />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="departements"
                    element={
                      <ProtectedRoute
                        requiredPermission="DEPARTEMENT_READ"
                      >
                        <Departements />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="postes"
                    element={
                      <ProtectedRoute
                        requiredPermission="POSTE_READ"
                      >
                        <Postes />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="conges"
                    element={
                      <ProtectedRoute
                        requiredPermission="CONGE_READ"
                      >
                        <Conges />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="presences"
                    element={
                      <ProtectedRoute
                        requiredPermission="PRESENCE_READ"
                      >
                        <Presences />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="fiches-paie"
                    element={
                      <ProtectedRoute
                        requiredPermission="FICHE_PAIE_READ"
                      >
                        <FichesPaie />
                      </ProtectedRoute>
                    }
                  />

                  {/* ==================================================
                     MODULE FINANCES
                     ================================================== */}

                  <Route
                    path="taxes"
                    element={
                      <ProtectedRoute
                        requiredPermission="TAXE_READ"
                      >
                        <Taxes />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="paiements"
                    element={
                      <ProtectedRoute
                        requiredPermission="PAIEMENT_READ"
                      >
                        <Paiements />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="remises"
                    element={
                      <ProtectedRoute
                        requiredPermission="REMISE_READ"
                      >
                        <Remises />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="paiements-fournisseurs"
                    element={
                      <ProtectedRoute
                        requiredPermission="PAIEMENT_FOURNISSEUR_READ"
                      >
                        <PaiementsFournisseurs />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="journal-tresorerie"
                    element={
                      <ProtectedRoute
                        requiredPermission="JOURNAL_TRESORERIE_READ"
                      >
                        <JournalTresorerie />
                      </ProtectedRoute>
                    }
                  />

                  </Route>

                  {/* ==================================================
                     MODULE UTILISATEURS
                     ================================================== */}

                  <Route
                    path="utilisateurs"
                    element={
                      <ProtectedRoute
                        requiredPermission="USER_READ"
                      >
                        <UsersTsx />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="roles-permissions"
                    element={
                      <ProtectedRoute
                        requiredPermission="ROLE_READ"
                      >
                        <RolesPermissions />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="roles"
                    element={<RolesTsx />}
                  />

                  <Route
                    path="invitations"
                    element={
                      <ProtectedRoute
                        requiredPermission="INVITATION_READ"
                      >
                        <InvitationsTsx />
                      </ProtectedRoute>
                    }
                  />

                  {/* ==================================================
                     PROFIL & PARAMÈTRES
                     ================================================== */}

                  <Route
                    path="profile"
                    element={<ProfileTsx />}
                  />

                  <Route
                    path="parametres-entreprise"
                    element={<ParametresEntrepriseTsx />}
                  />

                  {/* ==================================================
                     CASA MANAGEMENT
                     ================================================== */}

                  <Route
                    path="casa-management"
                    element={
                      <ProtectedRoute
                        requiredPermission="CASA_READ"
                      >
                        <CasaManagementRoute />
                      </ProtectedRoute>
                    }
                  />

                  {/* ==================================================
                     ABONNEMENTS
                     ================================================== */}

                  <Route
                    path="plans"
                    element={
                      <ProtectedRoute>
                        <PlansAbonnement />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="abonnements"
                    element={
                      <ProtectedRoute>
                        <AbonnementsPage />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="factures-abonnement"
                    element={
                      <ProtectedRoute>
                        <FacturesAbonnement />
                      </ProtectedRoute>
                    }
                  />

                  {/* ==================================================
                     PAGES PLACEHOLDER
                     ================================================== */}

                  <Route
                    path="inbox"
                    element={<ModulePlaceholder title="Inbox" />}
                  />

                  <Route
                    path="file-manager"
                    element={<ModulePlaceholder title="File Manager" />}
                  />

                  <Route
                    path="point-of-sale"
                    element={<ModulePlaceholder title="Point of Sale" />}
                  />

                  <Route
                    path="chat"
                    element={<ModulePlaceholder title="Chat" />}
                  />

                  <Route
                    path="post"
                    element={<ModulePlaceholder title="Post" />}
                  />

                  <Route
                    path="crud-data-list"
                    element={<ModulePlaceholder title="CRUD Data List" />}
                  />

                  <Route
                    path="crud-form"
                    element={<ModulePlaceholder title="CRUD Form" />}
                  />

                  <Route
                    path="users-layout-1"
                    element={<ModulePlaceholder title="Users Layout 1" />}
                  />

                  <Route
                    path="users-layout-2"
                    element={<ModulePlaceholder title="Users Layout 2" />}
                  />

                  <Route
                    path="users-layout-3"
                    element={<ModulePlaceholder title="Users Layout 3" />}
                  />

                </Route>
              </Routes>
            </Router>
          </EntrepriseProvider>
        </ToastProvider>
      </AuthProvider>
    </CasaProvider>
  );
}

export default App;