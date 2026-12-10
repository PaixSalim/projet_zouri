import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.tsx';
import { useEntreprise } from '../contexts/EntrepriseContext.tsx';
import { useCasa } from '../hooks/useCasa.ts';
import type { Casa } from './tenants/types/casa';
import apiService from '../services/apiService.ts';
import Pagination from '../components/Pagination.tsx';

interface VenteDashboard {
  id: string | number;
  codeVente: string;
  dateVente: string | Date;
  client?: string | null;
  montantTotal: number | string | null;
  statut: string;
  statutLabel?: string;
}

interface DashboardData {
  clientsCount?: number;
  fournisseursCount?: number;
  produitsCount?: number;
  employesCount?: number;
  ventesCount?: number;
  utilisateursCount?: number;

  chiffreAffairesTotal?: number | string | null;
  chiffreAffairesMois?: number | string | null;
  ventesMoisCount?: number;

  produitsEnAlerte?: number;
  commandesEnAttente?: number;

  dernieresVentes?: VenteDashboard[];
}

interface StatCardProps {
  icon: string;
  color: string;
  count?: number | string | null;
  label: string;
  loading: boolean;
  prefix?: string;
  suffix?: string;
}

interface QuickAction {
  label: string;
  icon: string;
  path: string;
}

interface FeatherWindow extends Window {
  feather?: {
    replace: () => void;
  };
}

const StatCard: React.FC<StatCardProps> = ({
  icon,
  color,
  count,
  label,
  loading,
  prefix = '',
  suffix = '',
}) => (
  <div className="col-span-12 sm:col-span-6 xl:col-span-3 intro-y">
    <div className="report-box zoom-in">
      <div className="box p-5">
        <div className="flex">
          <i
            data-feather={icon}
            className={`report-box__icon ${color}`}
          ></i>
        </div>

        <div className="text-3xl font-bold leading-8 mt-6">
          {loading ? (
            <span className="animate-pulse">...</span>
          ) : (
            <>
              {prefix}
              {count}
              {suffix}
            </>
          )}
        </div>

        <div className="text-base text-slate-500 mt-1">
          {label}
        </div>
      </div>
    </div>
  </div>
);

const formatCurrency = (
  val: number | string | null | undefined
): string => {
  if (val === null || val === undefined || val === '—') {
    return '—';
  }

  const numericValue =
    typeof val === 'string' ? Number(val) : val;

  if (Number.isNaN(numericValue)) {
    return '—';
  }

  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'XOF',
    minimumFractionDigits: 0,
  }).format(numericValue);
};

// Libellés de StatutVente (le backend ne renvoie pas toujours statutLabel).
const STATUT_VENTE_LABELS: Record<string, string> = {
  BROUILLON: 'Brouillon',
  EN_COURS: 'En cours',
  CONFIRMEE: 'Confirmée',
  LIVREE: 'Livrée',
  FACTUREE: 'Facturée',
  ANNULEE: 'Annulée',
};

const Dashboard: React.FC = () => {
  const { user, isSuperAdmin } = useAuth();
  const { entrepriseActuelle, entreprises } = useEntreprise();
  const { casaId } = useCasa();
  const navigate = useNavigate();

  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [ventesPage, setVentesPage] = useState<number>(1);

  useEffect(() => {
    const load = async (): Promise<void> => {
      setLoading(true);

      try {
        const result = await apiService.getDashboard(casaId);

        setData(result as DashboardData);
      } catch (e) {
        console.error('Erreur chargement dashboard:', e);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [casaId]);

  useEffect(() => {
    const featherWindow = window as FeatherWindow;

    if (featherWindow.feather) {
      featherWindow.feather.replace();
    }
  });

  useEffect(() => {
    setVentesPage(1);
  }, [data]);

  const VENTES_PAGE_SIZE = 5;
  const dernieresVentes = data?.dernieresVentes ?? [];
  const ventesTotalPages = Math.max(
    1,
    Math.ceil(dernieresVentes.length / VENTES_PAGE_SIZE)
  );
  const ventesPaginees = dernieresVentes.slice(
    (ventesPage - 1) * VENTES_PAGE_SIZE,
    ventesPage * VENTES_PAGE_SIZE
  );

  const entrepriseCourante: Casa | null =
    entrepriseActuelle ||
    (isSuperAdmin()
      ? null
      : user?.casa ?? null);

  const badgeClass = (statut: string): string => {
    switch (statut) {
      case 'PAYEE':
      case 'FACTUREE':
      case 'LIVREE':
        return 'text-success';

      case 'ANNULEE':
        return 'text-danger';

      default:
        return 'text-warning';
    }
  };

  const quickActions: QuickAction[] = [
    {
      label: 'Nouveau client',
      icon: 'user-plus',
      path: '/clients',
    },
    {
      label: 'Nouveau fournisseur',
      icon: 'truck',
      path: '/fournisseurs',
    },
    {
      label: 'Nouveau produit',
      icon: 'package',
      path: '/produits',
    },
    {
      label: 'Nouvel employé',
      icon: 'briefcase',
      path: '/employes',
    },
  ];

  return (
    <div className="grid grid-cols-12 gap-6">

      {/* En-tête */}
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">
            Tableau de Bord
          </h2>

          {user && (
            <span className="text-sm text-slate-400 ml-2">
              Bonjour,{' '}
              <span className="font-medium text-slate-600">
                {user.nom}
              </span>
            </span>
          )}
        </div>
      </div>

      {/* Entreprise courante */}
      {entrepriseCourante && (
        <div className="col-span-12 intro-y">
          <div className="box p-5">
            <div className="flex items-center justify-between">

              <div className="flex items-center space-x-3">

                <div className="w-12 h-12 bg-theme-1 rounded-full flex items-center justify-center text-white text-lg font-medium flex-none">
                  {(
                    entrepriseCourante.intituleCasa || '?'
                  )
                    .charAt(0)
                    .toUpperCase()}
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-slate-700">
                    {entrepriseCourante.intituleCasa}
                  </h3>

                  <p className="text-sm text-slate-400">
                    {entrepriseCourante.adresseCasa || ''}
                  </p>
                </div>

              </div>

              <div className="text-right">
                <div className="text-xs text-slate-400">
                  ID
                </div>

                <div className="text-lg font-mono font-medium text-slate-700">
                  #{String(entrepriseCourante.id).padStart(3, '0')}
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* Super Admin sans entreprise sélectionnée */}
      {isSuperAdmin() &&
        !entrepriseCourante &&
        entreprises.length > 0 && (
          <div className="col-span-12 intro-y">
            <div className="box p-5 border-l-4 border-theme-1">

              <p className="text-sm text-slate-500 mb-3">
                <span className="font-medium text-theme-1">
                  {entreprises.length} entreprise(s)
                </span>{' '}
                enregistrée(s) sur la plateforme.
              </p>

              <button
                onClick={() => navigate('/casa-management')}
                className="button button--sm text-white bg-theme-1 hover:bg-theme-2"
              >
                Gérer les entreprises
              </button>

            </div>
          </div>
        )}

      {/* Vue d'ensemble */}
      <div className="col-span-12 mt-2">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">
            Vue d'ensemble
          </h2>
        </div>

        <div className="grid grid-cols-12 gap-6 mt-5">

          <StatCard
            icon="user"
            color="text-theme-3"
            count={data?.clientsCount}
            label="Clients"
            loading={loading}
          />

          <StatCard
            icon="truck"
            color="text-theme-11"
            count={data?.fournisseursCount}
            label="Fournisseurs"
            loading={loading}
          />

          <StatCard
            icon="package"
            color="text-theme-12"
            count={data?.produitsCount}
            label="Produits"
            loading={loading}
          />

          <StatCard
            icon="briefcase"
            color="text-purple-500"
            count={data?.employesCount}
            label="Employés"
            loading={loading}
          />

          <StatCard
            icon="file-text"
            color="text-theme-9"
            count={data?.ventesCount}
            label="Ventes"
            loading={loading}
          />

          <StatCard
            icon="users"
            color="text-theme-1"
            count={data?.utilisateursCount}
            label="Utilisateurs"
            loading={loading}
          />

        </div>
      </div>

      {/* Finances */}
      <div className="col-span-12 mt-2">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">
            Finances
          </h2>
        </div>

        <div className="grid grid-cols-12 gap-6 mt-5">

          <StatCard
            icon="dollar-sign"
            color="text-theme-9"
            count={formatCurrency(data?.chiffreAffairesTotal)}
            label="Chiffre d'affaires total"
            loading={loading}
          />

          <StatCard
            icon="trending-up"
            color="text-theme-1"
            count={formatCurrency(data?.chiffreAffairesMois)}
            label="CA de ce mois"
            loading={loading}
          />

          <StatCard
            icon="shopping-cart"
            color="text-theme-3"
            count={data?.ventesMoisCount}
            label="Ventes ce mois"
            loading={loading}
          />

        </div>
      </div>

      {/* Alertes */}
      <div className="col-span-12 mt-2">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">
            Alertes
          </h2>
        </div>

        <div className="grid grid-cols-12 gap-6 mt-5">

          <StatCard
            icon="alert-triangle"
            color={
              (data?.produitsEnAlerte ?? 0) > 0
                ? 'text-danger'
                : 'text-theme-12'
            }
            count={data?.produitsEnAlerte}
            label="Produits en alerte stock"
            loading={loading}
          />

          <StatCard
            icon="clock"
            color={
              (data?.commandesEnAttente ?? 0) > 0
                ? 'text-warning'
                : 'text-theme-12'
            }
            count={data?.commandesEnAttente}
            label="Commandes en attente"
            loading={loading}
          />

        </div>
      </div>

      {/* Dernières ventes */}
      <div className="col-span-12 mt-2">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">
            Dernières Ventes
          </h2>
        </div>

        <div className="col-span-12 intro-y mt-5 overflow-x-auto">

          {loading ? (
            <div className="box p-5 text-center text-slate-400 animate-pulse">
              Chargement...
            </div>
          ) : !data?.dernieresVentes?.length ? (
            <div className="box p-5 text-center text-slate-400">
              Aucune vente récente
            </div>
          ) : (
            <>
            <table className="table table-report">

              <thead>
                <tr>
                  <th className="whitespace-nowrap">
                    Code
                  </th>

                  <th className="whitespace-nowrap">
                    Date
                  </th>

                  <th className="whitespace-nowrap">
                    Client
                  </th>

                  <th className="whitespace-nowrap text-right">
                    Montant
                  </th>

                  <th className="whitespace-nowrap text-center">
                    Statut
                  </th>
                </tr>
              </thead>

              <tbody>
                {ventesPaginees.map(
                  (v: VenteDashboard) => (
                    <tr
                      key={v.id}
                      className="intro-x"
                    >
                      <td className="font-medium whitespace-nowrap">
                        {v.codeVente}
                      </td>

                      <td className="whitespace-nowrap">
                        {new Date(
                          v.dateVente
                        ).toLocaleDateString('fr-FR')}
                      </td>

                      <td className="whitespace-nowrap">
                        {v.client || '—'}
                      </td>

                      <td className="text-right whitespace-nowrap">
                        {formatCurrency(v.montantTotal)}
                      </td>

                      <td className="text-center whitespace-nowrap">
                        <span
                          className={`text-xs font-medium ${badgeClass(
                            v.statut
                          )}`}
                        >
                          {v.statutLabel || STATUT_VENTE_LABELS[v.statut] || v.statut}
                        </span>
                      </td>
                    </tr>
                  )
                )}
              </tbody>

            </table>

            <Pagination
              currentPage={ventesPage}
              totalPages={ventesTotalPages}
              onPageChange={setVentesPage}
              totalItems={dernieresVentes.length}
              pageSize={VENTES_PAGE_SIZE}
            />
            </>
          )}

        </div>
      </div>

      {/* Actions rapides */}
      <div className="col-span-12 mt-2">

        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">
            Actions Rapides
          </h2>
        </div>

        <div className="grid grid-cols-12 gap-6 mt-5">

          {quickActions.map(
            ({ label, icon, path }: QuickAction) => (
              <div
                key={path}
                className="col-span-12 sm:col-span-6 lg:col-span-3 intro-y"
              >
                <button
                  onClick={() => navigate(path)}
                  className="flex items-center p-4 box hover:bg-slate-50 transition-colors w-full"
                >
                  <i
                    data-feather={icon}
                    className="w-5 h-5 text-theme-1 mr-3 flex-none"
                  ></i>

                  <span className="text-sm font-medium text-slate-600">
                    {label}
                  </span>
                </button>
              </div>
            )
          )}

        </div>
      </div>

    </div>
  );
};

export default Dashboard;