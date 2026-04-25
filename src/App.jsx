import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { EntrepriseProvider } from './contexts/EntrepriseContext';
import { ToastProvider } from './contexts/ToastContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import MainLayout from './layouts/MainLayout';
import Dashboard from './pages/Dashboard';
import Fournisseurs from './pages/Fournisseurs';
import Produits from './pages/Produits';
import Clients from './pages/Clients';
import Employes from './pages/Employes';
import Utilisateurs from './pages/Utilisateurs';
import UtilisateursAmeliore from './pages/UtilisateursAmeliore';
import Roles from './pages/Roles';
import RolesPermissions from './pages/RolesPermissions';
import Maisons from './pages/Maisons';
import Entreprises from './pages/Entreprises';
import CommandesFournisseurs from './pages/CommandesFournisseurs';
import MouvementsStock from './pages/MouvementsStock';
import Ventes from './pages/Ventes';
import Profile from './pages/Profile';
import Categories from './pages/Categories';
import Departements from './pages/Departements';
import Postes from './pages/Postes';
import Taxes from './pages/Taxes';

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

function App() {
  return (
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
            
            {/* Module Stock */}
            <Route path="mouvements-stock" element={
              <ProtectedRoute requiredPermission="MOUVEMENT_STOCK_READ">
                <MouvementsStock />
              </ProtectedRoute>
            } />
            
            {/* Module Stock */}
            <Route path="categories" element={
              <ProtectedRoute requiredPermission="CATEGORIE_READ">
                <Categories />
              </ProtectedRoute>
            } />

            {/* Module RH */}
            <Route path="employes" element={
              <ProtectedRoute requiredPermission="EMPLOYE_READ">
                <Employes />
              </ProtectedRoute>
            } />
            <Route path="departements" element={
              <ProtectedRoute requiredPermission="EMPLOYE_READ">
                <Departements />
              </ProtectedRoute>
            } />
            <Route path="postes" element={
              <ProtectedRoute requiredPermission="EMPLOYE_READ">
                <Postes />
              </ProtectedRoute>
            } />

            {/* Module Finance */}
            <Route path="taxes" element={
              <ProtectedRoute requiredPermission="CASA_READ">
                <Taxes />
              </ProtectedRoute>
            } />
            
            {/* Module User - Administration */}
            <Route path="utilisateurs" element={<UtilisateursAmeliore />} />
            <Route path="roles-permissions" element={
              <ProtectedRoute requiredPermission="ROLE_READ">
                <RolesPermissions />
              </ProtectedRoute>
            } />
            <Route path="roles" element={<Roles />} />
            
            {/* Profil utilisateur */}
            <Route path="profile" element={<Profile />} />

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
  );
}

export default App;
