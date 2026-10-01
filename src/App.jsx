import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet, useNavigate } from 'react-router-dom';
import { CasaProvider } from './contexts/CasaContext';
import { AuthProvider } from './contexts/AuthContext';
import { EntrepriseProvider } from './contexts/EntrepriseContext';
import { ToastProvider } from './contexts/ToastContext';
import { useAuth } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/users/Login';
import MainLayout from './layouts/MainLayout';
import Dashboard from './pages/Dashboard';
import Fournisseurs from './pages/achats/Fournisseurs';
import Produits from './pages/stocks/Produits';
import Clients from './pages/ventes/Clients';
import Employes from './pages/rhs/Employes';
import UtilisateursAmeliore from './pages/users/UtilisateursAmeliore';
import RolesPermissions from './pages/users/RolePermissions.tsx';
import UsersTsx from './pages/users/components/Users.tsx';
import RolesTsx from './pages/users/components/Roles.tsx';
import Maisons from './pages/tenants/Maisons';
import Entreprises from './pages/tenants/Entreprises';
import CommandesFournisseurs from './pages/achats/CommandesFournisseurs';
import MouvementsStock from './pages/stocks/MouvementsStock';
import Ventes from './pages/ventes/Ventes';
import Profile from './pages/users/Profile';
import Categories from './pages/stocks/components/Categories.tsx';
import Entrepots from './pages/stocks/Entrepots';
import Stocks from './pages/stocks/Stocks';
import SeuilsAlerte from './pages/stocks/SeuilsAlerte';
import Factures from './pages/ventes/Factures';
import Devis from './pages/ventes/Devis';
import Departements from './pages/rhs/Departements';
import Postes from './pages/rhs/Postes';
import Conges from './pages/rhs/Conges';
import Presences from './pages/rhs/Presences';
import FichesPaie from './pages/rhs/FichesPaie';
import FacturesFournisseurs from './pages/achats/FacturesFournisseurs';
import Receptions from './pages/achats/Receptions';
import RetoursFournisseurs from './pages/achats/RetoursFournisseurs';
import Taxes from './pages/finances/fiscalites/Taxes';
import Paiements from './pages/finances/paiements/Paiements';
import JournalTresorerie from './pages/finances/tresoreries/JournalTresorerie';
import Remises from './pages/finances/fiscalites/Remises';
import Avoirs from './pages/ventes/Avoirs';
import PaiementsFournisseurs from './pages/finances/paiements/PaiementsFournisseurs';
import Inventaires from './pages/stocks/Inventaires';
import Invitations from './pages/users/Invitations';
import ParametresEntreprise from './pages/tenants/ParametresEntreprise';
import Plans from './pages/abonnements/Plans';
import Abonnements from './pages/abonnements/Abonnements';
import FacturesAbonnement from './pages/abonnements/FacturesAbonnement';
import CasaManagement from './pages/tenants/CasaManagement.tsx';

// Placeholder pages for other routes
const Inbox = () => <div className="text-2xl font-medium text-gray-800">Inbox Page</div>;
const FileManager = () => <div className="text-2xl font-medium text-gray-800">File Manager Page</div>;
const PointOfSale = () => <div className="text-2xl font-medium text-gray-800">Point of Sale Page</div>;
const Chat = () => <div className="text-2xl font-medium text-gray-800">Chat Page</div>;
const Post = () => <div className="text-2xl font-medium text-gray-800">Post Page</div>;
const CrudDataList = () => <div className="text-2xl font-medium text-gray-800">CRUD Data List Page</div>;
const CrudForm = () => <div className="text-2xl font-medium text-gray-800">CRUD Form Page</div>;
const UsersLayout1 = () => <div className="text-2xl font-medium text-gray-800">Users Layout 1 Page</div>;
const UsersLayout2 = () => <div className="text-2xl font-medium text-gray-800">Users Layout 2 Page</div>;
const UsersLayout3 = () => <div className="text-2xl font-medium text-gray-800">Users Layout 3 Page</div>;

// Layout wrapper component
const LayoutWrapper = () => {
  return (
    <MainLayout>
      <Outlet />
    </MainLayout>
  );
};

const CasaManagementRoute = () => {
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

function App() {
  return (
    <CasaProvider>      
      <AuthProvider>
        <ToastProvider>
        <EntrepriseProvider>
          <Router>
            <Routes>
              {/* Route publique - Login */}
              <Route path="/login" element={<Login />} />
              
              {/* Routes protégées */}
              <Route path="/" element={<LayoutWrapper />}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } />
              
              {/* Module Achat */}
              <Route path="fournisseurs" element={
                <ProtectedRoute requiredPermission="FOURNISSEUR_READ">
                  <Fournisseurs />
                </ProtectedRoute>
              } />
              <Route path="commandes-fournisseurs" element={
                <ProtectedRoute requiredPermission="COMMANDE_FOURNISSEUR_READ">
                  <CommandesFournisseurs />
                </ProtectedRoute>
              } />
              <Route path="factures-fournisseurs" element={
                <ProtectedRoute requiredPermission="FACTURE_FOURNISSEUR_READ">
                  <FacturesFournisseurs />
                </ProtectedRoute>
              } />
              <Route path="receptions" element={
                <ProtectedRoute requiredPermission="RECEPTION_READ">
                  <Receptions />
                </ProtectedRoute>
              } />
              <Route path="retours-fournisseurs" element={
                <ProtectedRoute requiredPermission="RETOUR_FOURNISSEUR_READ">
                  <RetoursFournisseurs />
                </ProtectedRoute>
              } />
              
              {/* Module Stock */}
              <Route path="produits" element={
                <ProtectedRoute requiredPermission="PRODUIT_READ">
                  <Produits />
                </ProtectedRoute>
              } />
              
              {/* Module Vente */}
              <Route path="clients" element={
                <ProtectedRoute requiredPermission="CLIENT_READ">
                  <Clients />
                </ProtectedRoute>
              } />
              <Route path="ventes" element={
                <ProtectedRoute requiredPermission="VENTE_READ">
                  <Ventes />
                </ProtectedRoute>
              } />
              <Route path="factures" element={
                <ProtectedRoute requiredPermission="FACTURE_READ">
                  <Factures />
                </ProtectedRoute>
              } />
              <Route path="devis" element={
                <ProtectedRoute requiredPermission="DEVIS_READ">
                  <Devis />
                </ProtectedRoute>
              } />
              
              {/* Module Stock */}
              <Route path="mouvements-stock" element={
                <ProtectedRoute requiredPermission="MOUVEMENT_STOCK_READ">
                  <MouvementsStock />
                </ProtectedRoute>
              } />
              
              {/* Module Stock */}
              {/* <Route path="categories" element={
                <ProtectedRoute requiredPermission="CATEGORIE_READ">
                  <Categories />
                </ProtectedRoute>
              } /> */}
              <Route path="categories" element={
                <ProtectedRoute requiredPermission="CATEGORIE_READ">
                  <Categories />
                </ProtectedRoute>
              } />
              <Route path="entrepots" element={
                <ProtectedRoute requiredPermission="ENTREPOT_READ">
                  <Entrepots />
                </ProtectedRoute>
              } />
              <Route path="stocks" element={
                <ProtectedRoute requiredPermission="STOCK_READ">
                  <Stocks />
                </ProtectedRoute>
              } />
              <Route path="seuils-alerte" element={
                <ProtectedRoute requiredPermission="SEUIL_ALERTE_READ">
                  <SeuilsAlerte />
                </ProtectedRoute>
              } />

              {/* Module RH */}
              <Route path="employes" element={
                <ProtectedRoute requiredPermission="EMPLOYE_READ">
                  <Employes />
                </ProtectedRoute>
              } />
              <Route path="departements" element={
                <ProtectedRoute requiredPermission="DEPARTEMENT_READ">
                  <Departements />
                </ProtectedRoute>
              } />
              <Route path="postes" element={
                <ProtectedRoute requiredPermission="POSTE_READ">
                  <Postes />
                </ProtectedRoute>
              } />
              <Route path="conges" element={
                <ProtectedRoute requiredPermission="CONGE_READ">
                  <Conges />
                </ProtectedRoute>
              } />
              <Route path="presences" element={
                <ProtectedRoute requiredPermission="PRESENCE_READ">
                  <Presences />
                </ProtectedRoute>
              } />
              <Route path="fiches-paie" element={
                <ProtectedRoute requiredPermission="FICHE_PAIE_READ">
                  <FichesPaie />
                </ProtectedRoute>
              } />

              {/* Module Finance */}
              <Route path="taxes" element={
                <ProtectedRoute requiredPermission="TAXE_READ">
                  <Taxes />
                </ProtectedRoute>
              } />
              <Route path="paiements" element={
                <ProtectedRoute requiredPermission="PAIEMENT_READ">
                  <Paiements />
                </ProtectedRoute>
              } />
              <Route path="remises" element={
                <ProtectedRoute requiredPermission="REMISE_READ">
                  <Remises />
                </ProtectedRoute>
              } />
              <Route path="avoirs" element={
                <ProtectedRoute requiredPermission="AVOIR_READ">
                  <Avoirs />
                </ProtectedRoute>
              } />
              <Route path="paiements-fournisseurs" element={
                <ProtectedRoute requiredPermission="PAIEMENT_FOURNISSEUR_READ">
                  <PaiementsFournisseurs />
                </ProtectedRoute>
              } />
              <Route path="inventaires" element={
                <ProtectedRoute requiredPermission="INVENTAIRE_READ">
                  <Inventaires />
                </ProtectedRoute>
              } />
              <Route path="invitations" element={
                <ProtectedRoute requiredPermission="INVITATION_READ">
                  <Invitations />
                </ProtectedRoute>
              } />
              <Route path="journal-tresorerie" element={
                <ProtectedRoute requiredPermission="JOURNAL_TRESORERIE_READ">
                  <JournalTresorerie />
                </ProtectedRoute>
              } />
              
              {/* Module User - Administration */}
              {/* <Route path="utilisateurs" element={<UtilisateursAmeliore />} /> */}
              <Route path="utilisateurs" element={<UsersTsx />} />
              <Route path="roles-permissions" element={
                <ProtectedRoute requiredPermission="ROLE_READ">
                  <RolesPermissions />
                </ProtectedRoute>
              } />
              <Route path="roles" element={<RolesTsx />} />
              
              
              {/* Profil utilisateur */}
              <Route path="profile" element={<Profile />} />
              <Route path="parametres-entreprise" element={<ParametresEntreprise />} />
              <Route path="casa-management" element={
                <ProtectedRoute requiredPermission="CASA_READ">
                  <CasaManagementRoute />
                </ProtectedRoute>
              } />

              {/* Module Abonnement SaaS */}
              <Route path="plans" element={
                <ProtectedRoute>
                  <Plans />
                </ProtectedRoute>
              } />
              <Route path="abonnements" element={
                <ProtectedRoute>
                  <Abonnements />
                </ProtectedRoute>
              } />
              <Route path="factures-abonnement" element={
                <ProtectedRoute>
                  <FacturesAbonnement />
                </ProtectedRoute>
              } />

              {/* Module Common - Super Admin uniquement */}
              <Route path="entreprises" element={<Entreprises />} />
              <Route path="maisons" element={<Maisons />} />
              
              
              {/* Pages placeholder */}
              <Route path="inbox" element={<Inbox />} />
              <Route path="file-manager" element={<FileManager />} />
              <Route path="point-of-sale" element={<PointOfSale />} />
              <Route path="chat" element={<Chat />} />
              <Route path="post" element={<Post />} />
              <Route path="crud-data-list" element={<CrudDataList />} />
              <Route path="crud-form" element={<CrudForm />} />
              <Route path="users-layout-1" element={<UsersLayout1 />} />
              <Route path="users-layout-2" element={<UsersLayout2 />} />
              <Route path="users-layout-3" element={<UsersLayout3 />} />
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
