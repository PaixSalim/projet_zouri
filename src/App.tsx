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

// Pages
import Login from './pages/users/Login.tsx';

import Fournisseurs from './pages/achats/Fournisseurs';
import CommandesFournisseurs from './pages/achats/CommandesFournisseurs';
import FacturesFournisseurs from './pages/achats/FacturesFournisseurs';
import Receptions from './pages/achats/Receptions';
import RetoursFournisseurs from './pages/achats/RetoursFournisseurs';

import Produits from './pages/stocks/components/Produits.tsx';
import MouvementsStock from './pages/stocks/MouvementsStock';
import Categories from './pages/stocks/components/Categories.tsx';
import Entrepots from './pages/stocks/Entrepots';
import Stocks from './pages/stocks/Stocks';
import SeuilsAlerte from './pages/stocks/SeuilsAlerte';
import Inventaires from './pages/stocks/Inventaires';

import Clients from './pages/ventes/Clients';
import Ventes from './pages/ventes/Ventes';
import Factures from './pages/ventes/Factures';
import Devis from './pages/ventes/Devis';
import Avoirs from './pages/ventes/Avoirs';

import Employes from './pages/rhs/Employes';
import Departements from './pages/rhs/Departements';
import Postes from './pages/rhs/Postes';
import Conges from './pages/rhs/Conges';
import Presences from './pages/rhs/Presences';
import FichesPaie from './pages/rhs/FichesPaie';

import Taxes from './pages/finances/fiscalites/Taxes';
import Paiements from './pages/finances/paiements/Paiements';
import JournalTresorerie from './pages/finances/tresoreries/JournalTresorerie';
import Remises from './pages/finances/fiscalites/Remises';
import PaiementsFournisseurs from './pages/finances/paiements/PaiementsFournisseurs';

import RolesPermissions from './pages/users/RolePermissions.tsx';
import UsersTsx from './pages/users/components/Users.tsx';
import RolesTsx from './pages/users/components/Roles.tsx';
import Profile from './pages/users/Profile';
import Invitations from './pages/users/Invitations';

import ParametresEntreprise from './pages/tenants/ParametresEntreprise';
import CasaManagement from './pages/tenants/CasaManagement.tsx';

import Plans from './pages/abonnements/Plans';
import Abonnements from './pages/abonnements/Abonnements';
import FacturesAbonnement from './pages/abonnements/FacturesAbonnement';
import { ToastProvider } from './contexts/ToastContext.tsx';
import { EntrepriseProvider } from './contexts/EntrepriseContext.tsx';
import MainLayout from './layouts/MainLayout.tsx';
import Dashboard from './pages/Dashboard.tsx';

/* ============================================================
   PAGES PLACEHOLDER
   ============================================================ */

const Inbox: React.FC = () => (
  <div className="text-2xl font-medium text-gray-800">
    Inbox Page
  </div>
);

const FileManager: React.FC = () => (
  <div className="text-2xl font-medium text-gray-800">
    File Manager Page
  </div>
);

const PointOfSale: React.FC = () => (
  <div className="text-2xl font-medium text-gray-800">
    Point of Sale Page
  </div>
);

const Chat: React.FC = () => (
  <div className="text-2xl font-medium text-gray-800">
    Chat Page
  </div>
);

const Post: React.FC = () => (
  <div className="text-2xl font-medium text-gray-800">
    Post Page
  </div>
);

const CrudDataList: React.FC = () => (
  <div className="text-2xl font-medium text-gray-800">
    CRUD Data List Page
  </div>
);

const CrudForm: React.FC = () => (
  <div className="text-2xl font-medium text-gray-800">
    CRUD Form Page
  </div>
);

const UsersLayout1: React.FC = () => (
  <div className="text-2xl font-medium text-gray-800">
    Users Layout 1 Page
  </div>
);

const UsersLayout2: React.FC = () => (
  <div className="text-2xl font-medium text-gray-800">
    Users Layout 2 Page
  </div>
);

const UsersLayout3: React.FC = () => (
  <div className="text-2xl font-medium text-gray-800">
    Users Layout 3 Page
  </div>
);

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
                        <Categories />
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
                        <Stocks />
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
                    path="avoirs"
                    element={
                      <ProtectedRoute
                        requiredPermission="AVOIR_READ"
                      >
                        <Avoirs />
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

                  {/* ==================================================
                     MODULE UTILISATEURS
                     ================================================== */}

                  <Route
                    path="utilisateurs"
                    element={<UsersTsx />}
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
                        <Invitations />
                      </ProtectedRoute>
                    }
                  />

                  {/* ==================================================
                     PROFIL
                     ================================================== */}

                  <Route
                    path="profile"
                    element={<Profile />}
                  />

                  <Route
                    path="parametres-entreprise"
                    element={<ParametresEntreprise />}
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
                        <Plans />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="abonnements"
                    element={
                      <ProtectedRoute>
                        <Abonnements />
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
                     TENANTS / ADMINISTRATION
                     ================================================== */}

                  {/* <Route
                    path="entreprises"
                    element={<Entreprises />}
                  />

                  <Route
                    path="maisons"
                    element={<Maisons />}
                  /> */}

                  {/* ==================================================
                     PAGES PLACEHOLDER
                     ================================================== */}

                  <Route
                    path="inbox"
                    element={<Inbox />}
                  />

                  <Route
                    path="file-manager"
                    element={<FileManager />}
                  />

                  <Route
                    path="point-of-sale"
                    element={<PointOfSale />}
                  />

                  <Route
                    path="chat"
                    element={<Chat />}
                  />

                  <Route
                    path="post"
                    element={<Post />}
                  />

                  <Route
                    path="crud-data-list"
                    element={<CrudDataList />}
                  />

                  <Route
                    path="crud-form"
                    element={<CrudForm />}
                  />

                  <Route
                    path="users-layout-1"
                    element={<UsersLayout1 />}
                  />

                  <Route
                    path="users-layout-2"
                    element={<UsersLayout2 />}
                  />

                  <Route
                    path="users-layout-3"
                    element={<UsersLayout3 />}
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