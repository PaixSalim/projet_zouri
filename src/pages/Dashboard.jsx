/* import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useEntreprise } from '../contexts/EntrepriseContext';
import { useCasa } from '../hooks/useCasa';
import apiService from '../services/api';

const StatCard = ({ icon, color, count, label, loading, prefix, suffix }) => (
  <div className="col-span-12 sm:col-span-6 xl:col-span-3 intro-y">
    <div className="report-box zoom-in">
      <div className="box p-5">
        <div className="flex">
          <i data-feather={icon} className={`report-box__icon ${color}`}></i>
        </div>
        <div className="text-3xl font-bold leading-8 mt-6">
          {loading ? <span className="animate-pulse">...</span> : <>{prefix}{count}{suffix}</>}
        </div>
        <div className="text-base text-slate-500 mt-1">{label}</div>
      </div>
    </div>
  </div>
);

const formatCurrency = (val) => {
  if (val === null || val === undefined || val === '—') return '—';
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XOF', minimumFractionDigits: 0 }).format(val);
};

const Dashboard = () => {
  const { user, isSuperAdmin } = useAuth();
  const { entrepriseActuelle, entreprises } = useEntreprise();
  const { casaId } = useCasa();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const params = casaId ? `?casaId=${casaId}` : '';
        const result = await apiService.getDashboard(params);
        setData(result);
      } catch (e) {
        console.error('Erreur chargement dashboard:', e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [casaId]);

  useEffect(() => {
    if (window.feather) window.feather.replace();
  });

  const entrepriseCourante = entrepriseActuelle || (isSuperAdmin() ? null : user?.casa);

  const badgeClass = (statut) => {
    switch (statut) {
      case 'PAYEE': return 'text-success';
      case 'ANNULEE': return 'text-danger';
      default: return 'text-warning';
    }
  };

  return (
    <div className="grid grid-cols-12 gap-6">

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

      <div className="col-span-12 mt-2">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Vue d'ensemble</h2>
        </div>
        <div className="grid grid-cols-12 gap-6 mt-5">
          <StatCard icon="user"    color="text-theme-3"  count={data?.clientsCount}      label="Clients"        loading={loading} />
          <StatCard icon="truck"   color="text-theme-11" count={data?.fournisseursCount} label="Fournisseurs"   loading={loading} />
          <StatCard icon="package" color="text-theme-12" count={data?.produitsCount}     label="Produits"       loading={loading} />
          <StatCard icon="briefcase" color="text-purple-500" count={data?.employesCount} label="Employés"       loading={loading} />
          <StatCard icon="file-text" color="text-theme-9" count={data?.ventesCount}      label="Ventes"         loading={loading} />
          <StatCard icon="users"  color="text-theme-1"  count={data?.utilisateursCount}  label="Utilisateurs"   loading={loading} />
        </div>
      </div>

      <div className="col-span-12 mt-2">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Finances</h2>
        </div>
        <div className="grid grid-cols-12 gap-6 mt-5">
          <StatCard icon="dollar-sign" color="text-theme-9"  count={formatCurrency(data?.chiffreAffairesTotal)} label="Chiffre d'affaires total" loading={loading} />
          <StatCard icon="trending-up" color="text-theme-1"  count={formatCurrency(data?.chiffreAffairesMois)}  label="CA de ce mois"           loading={loading} />
          <StatCard icon="shopping-cart" color="text-theme-3" count={data?.ventesMoisCount}                      label="Ventes ce mois"          loading={loading} />
        </div>
      </div>

      <div className="col-span-12 mt-2">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Alertes</h2>
        </div>
        <div className="grid grid-cols-12 gap-6 mt-5">
          <StatCard icon="alert-triangle" color={data?.produitsEnAlerte > 0 ? "text-danger" : "text-theme-12"} count={data?.produitsEnAlerte} label="Produits en alerte stock" loading={loading} />
          <StatCard icon="clock" color={data?.commandesEnAttente > 0 ? "text-warning" : "text-theme-12"}       count={data?.commandesEnAttente} label="Commandes en attente"    loading={loading} />
        </div>
      </div>

      <div className="col-span-12 mt-2">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Dernières Ventes</h2>
        </div>
        <div className="col-span-12 intro-y mt-5 overflow-x-auto">
          {loading ? (
            <div className="box p-5 text-center text-slate-400 animate-pulse">Chargement...</div>
          ) : !data?.dernieresVentes?.length ? (
            <div className="box p-5 text-center text-slate-400">Aucune vente récente</div>
          ) : (
            <table className="table table-report">
              <thead>
                <tr>
                  <th className="whitespace-nowrap">Code</th>
                  <th className="whitespace-nowrap">Date</th>
                  <th className="whitespace-nowrap">Client</th>
                  <th className="whitespace-nowrap text-right">Montant</th>
                  <th className="whitespace-nowrap text-center">Statut</th>
                </tr>
              </thead>
              <tbody>
                {data.dernieresVentes.map(v => (
                  <tr key={v.id} className="intro-x">
                    <td className="font-medium whitespace-nowrap">{v.codeVente}</td>
                    <td className="whitespace-nowrap">{new Date(v.dateVente).toLocaleDateString('fr-FR')}</td>
                    <td className="whitespace-nowrap">{v.client || '—'}</td>
                    <td className="text-right whitespace-nowrap">{formatCurrency(v.montantTotal)}</td>
                    <td className="text-center whitespace-nowrap">
                      <span className={`text-xs font-medium ${badgeClass(v.statut)}`}>{v.statut}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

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
 */