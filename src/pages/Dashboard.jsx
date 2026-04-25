import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useEntreprise } from '../contexts/EntrepriseContext';
import { useCasa } from '../hooks/useCasa';
import apiService from '../services/api';

const StatCard = ({ icon, color, count, label, loading }) => (
  <div className="col-span-12 sm:col-span-6 xl:col-span-3 intro-y">
    <div className="report-box zoom-in">
      <div className="box p-5">
        <div className="flex">
          <i data-feather={icon} className={`report-box__icon ${color}`}></i>
        </div>
        <div className="text-3xl font-bold leading-8 mt-6">
          {loading ? <span className="animate-pulse">...</span> : count}
        </div>
        <div className="text-base text-slate-500 mt-1">{label}</div>
      </div>
    </div>
  </div>
);

const Dashboard = () => {
  const { user, isSuperAdmin } = useAuth();
  const { entrepriseActuelle, entreprises } = useEntreprise();
  const { casaId } = useCasa();
  const navigate = useNavigate();
  const [counts, setCounts] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const results = await Promise.allSettled([
          apiService.getUsers(),
          apiService.getRoles(),
          apiService.getCasas(),
          apiService.getClients(),
          apiService.getFournisseurs(),
          apiService.getProduits(),
          apiService.getEmployes(),
          apiService.getVentes(),
        ]);

        const [users, roles, casas, clients, fournisseurs, produits, employes, ventes] = results;

        // Filtre par casa pour les admins casa
        const filterByCasa = (list) => {
          if (!list || list.status !== 'fulfilled' || !list.value) return '—';
          const data = list.value;
          if (isSuperAdmin() || !casaId) return data.length;
          return data.filter(item =>
            item.casaDTO?.id === casaId ||
            item.casa?.id === casaId ||
            item.casaId === casaId
          ).length;
        };

        setCounts({
          users:        users.status === 'fulfilled'  ? (users.value?.length ?? 0) : '—',
          roles:        roles.status === 'fulfilled'  ? (roles.value?.length ?? 0) : '—',
          casas:        casas.status === 'fulfilled'  ? (casas.value?.length ?? 0) : '—',
          clients:      filterByCasa(clients),
          fournisseurs: filterByCasa(fournisseurs),
          produits:     filterByCasa(produits),
          employes:     filterByCasa(employes),
          ventes:       filterByCasa(ventes),
        });
      } catch (e) {
        console.error('Erreur chargement dashboard:', e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [casaId]);

  // Initialiser feather icons après le rendu
  useEffect(() => {
    if (window.feather) window.feather.replace();
  });

  const entrepriseCourante = entrepriseActuelle || (isSuperAdmin() ? null : user?.casa);

  return (
    <div className="grid grid-cols-12 gap-6">

      {/* Header */}
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Tableau de Bord</h2>
          {user && (
            <span className="text-sm text-slate-400 ml-2">
              Bonjour, <span className="font-medium text-slate-600">{user.nom}</span>
            </span>
          )}
        </div>
      </div>

      {/* Carte entreprise actuelle */}
      {entrepriseCourante && (
        <div className="col-span-12 intro-y">
          <div className="box p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-theme-1 rounded-full flex items-center justify-center text-white text-lg font-medium flex-none">
                  {(entrepriseCourante.intituleCasa || entrepriseCourante.nom || '?').charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-700">
                    {entrepriseCourante.intituleCasa || entrepriseCourante.nom}
                  </h3>
                  <p className="text-sm text-slate-400">{entrepriseCourante.adresseCasa || entrepriseCourante.adresse || ''}</p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-slate-400">ID</div>
                <div className="text-lg font-mono font-medium text-slate-700">
                  #{String(entrepriseCourante.id).padStart(3, '0')}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SuperAdmin : sélecteur d'entreprise */}
      {isSuperAdmin() && !entrepriseCourante && entreprises.length > 0 && (
        <div className="col-span-12 intro-y">
          <div className="box p-5 border-l-4 border-theme-1">
            <p className="text-sm text-slate-500 mb-3">
              <span className="font-medium text-theme-1">{entreprises.length} entreprise(s)</span> enregistrée(s) sur la plateforme.
            </p>
            <button
              onClick={() => navigate('/entreprises')}
              className="button button--sm text-white bg-theme-1 hover:bg-theme-2"
            >
              Gérer les entreprises
            </button>
          </div>
        </div>
      )}

      {/* Section Administration */}
      <div className="col-span-12 mt-2">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Administration</h2>
        </div>
        <div className="grid grid-cols-12 gap-6 mt-5">
          <StatCard icon="users"  color="text-theme-1"  count={counts.users}  label="Utilisateurs" loading={loading} />
          <StatCard icon="shield" color="text-theme-9"  count={counts.roles}  label="Rôles"        loading={loading} />
          {isSuperAdmin() && (
            <StatCard icon="home" color="text-theme-6" count={counts.casas}  label="Entreprises"  loading={loading} />
          )}
        </div>
      </div>

      {/* Section Gestion Commerciale */}
      <div className="col-span-12 mt-2">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Gestion Commerciale</h2>
        </div>
        <div className="grid grid-cols-12 gap-6 mt-5">
          <StatCard icon="user"    color="text-theme-3"  count={counts.clients}      label="Clients"      loading={loading} />
          <StatCard icon="truck"   color="text-theme-11" count={counts.fournisseurs} label="Fournisseurs" loading={loading} />
          <StatCard icon="package" color="text-theme-12" count={counts.produits}     label="Produits"     loading={loading} />
          <StatCard icon="file-text" color="text-theme-9" count={counts.ventes}      label="Ventes"       loading={loading} />
        </div>
      </div>

      {/* Section RH */}
      <div className="col-span-12 mt-2">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Ressources Humaines</h2>
        </div>
        <div className="grid grid-cols-12 gap-6 mt-5">
          <StatCard icon="briefcase" color="text-purple-500" count={counts.employes} label="Employés" loading={loading} />
        </div>
      </div>

      {/* Actions Rapides */}
      <div className="col-span-12 mt-2">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Actions Rapides</h2>
        </div>
        <div className="grid grid-cols-12 gap-6 mt-5">
          {[
            { label: 'Nouveau client',      icon: 'user-plus',  path: '/clients' },
            { label: 'Nouveau fournisseur', icon: 'truck',      path: '/fournisseurs' },
            { label: 'Nouveau produit',     icon: 'package',    path: '/produits' },
            { label: 'Nouvel employé',      icon: 'briefcase',  path: '/employes' },
          ].map(({ label, icon, path }) => (
            <div key={path} className="col-span-12 sm:col-span-6 lg:col-span-3 intro-y">
              <button
                onClick={() => navigate(path)}
                className="flex items-center p-4 box hover:bg-slate-50 transition-colors w-full"
              >
                <i data-feather={icon} className="w-5 h-5 text-theme-1 mr-3 flex-none"></i>
                <span className="text-sm font-medium text-slate-600">{label}</span>
              </button>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};

export default Dashboard;
