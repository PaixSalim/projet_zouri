import { NavLink } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext.tsx'
import { useCasa } from '../../hooks/useCasa.ts'
import {
  Home,
  Package,
  TrendingUp,
  Truck,
  ShoppingCart,
  FileText,
  User,
  Users,
  Shield,
  Briefcase,
  Building,
  BarChart2,
  Tag,
  GitBranch,
  Award,
  Percent,
  Warehouse,
  Layers,
  AlertTriangle,
  Receipt,
  ClipboardList,
  CreditCard,
  BookOpen,
  BadgePercent,
  CalendarCheck,
  Clock,
  DollarSign,
  RotateCcw,
  Undo2,
  HandCoins,
  Box,
  MailPlus,
  Settings,
  Radio,
} from 'lucide-react'
import type { ReactNode } from 'react'

interface MenuItem {
  title: string
  path: string
  icon: ReactNode
  permission?: string | null
  adminOnly?: boolean
  /** Module du plan d'abonnement requis (masqué s'il n'est pas inclus) */
  module?: string
}

interface MenuDivider {
  divider: true
  label?: string
  module?: string
}

type MenuEntry = MenuItem | MenuDivider

function isMenuDivider(item: MenuEntry): item is MenuDivider {
  return 'divider' in item && item.divider === true
}

interface CasaConfig {
  logo?: string
}

interface Casa {
  logoUrl?: string
  config?: CasaConfig
  intituleCasa?: string
}

const menuItems: MenuEntry[] = [
  {
    title: 'Dashboard',
    path: '/dashboard',
    icon: <Home className="w-5 h-5" />,
    permission: null,
  },

  { divider: true, label: 'Stock' },

  {
    title: 'Produits',
    path: '/produits',
    icon: <Package className="w-5 h-5" />,
    permission: 'PRODUIT_READ',
  },
  {
    title: 'Catégories',
    path: '/categories',
    icon: <Tag className="w-5 h-5" />,
    permission: 'CATEGORIE_READ',
  },
  {
    title: 'Entrepôts',
    path: '/entrepots',
    icon: <Warehouse className="w-5 h-5" />,
    permission: 'ENTREPOT_READ',
  },
  {
    title: 'Niveaux de Stock',
    path: '/stocks',
    icon: <Layers className="w-5 h-5" />,
    permission: 'STOCK_READ',
  },
  {
    title: 'Mouvements Stock',
    path: '/mouvements-stock',
    icon: <TrendingUp className="w-5 h-5" />,
    permission: 'MOUVEMENT_STOCK_READ',
  },
  {
    title: "Seuils d'Alerte",
    path: '/seuils-alerte',
    icon: <AlertTriangle className="w-5 h-5" />,
    permission: 'SEUIL_ALERTE_READ',
  },
  {
    title: 'Inventaires',
    path: '/inventaires',
    icon: <Box className="w-5 h-5" />,
    permission: 'INVENTAIRE_READ',
  },

  { divider: true, label: 'Achats' },

  {
    title: 'Fournisseurs',
    path: '/fournisseurs',
    icon: <Truck className="w-5 h-5" />,
    permission: 'FOURNISSEUR_READ',
  },
  {
    title: 'Commandes Fournisseurs',
    path: '/commandes-fournisseurs',
    icon: <ShoppingCart className="w-5 h-5" />,
    permission: 'COMMANDE_FOURNISSEUR_READ',
  },
  {
    title: 'Factures Fournisseurs',
    path: '/factures-fournisseurs',
    icon: <Receipt className="w-5 h-5" />,
    permission: 'FACTURE_FOURNISSEUR_READ',
  },
  {
    title: 'Réceptions',
    path: '/receptions',
    icon: <RotateCcw className="w-5 h-5" />,
    permission: 'RECEPTION_READ',
  },
  {
    title: 'Retours Fournisseurs',
    path: '/retours-fournisseurs',
    icon: <Undo2 className="w-5 h-5" />,
    permission: 'RETOUR_FOURNISSEUR_READ',
  },
  {
    title: 'Paiements Fournisseurs',
    path: '/paiements-fournisseurs',
    icon: <HandCoins className="w-5 h-5" />,
    permission: 'PAIEMENT_FOURNISSEUR_READ',
  },

  { divider: true, label: 'Ventes' },

  {
    title: 'Clients',
    path: '/clients',
    icon: <User className="w-5 h-5" />,
    permission: 'CLIENT_READ',
  },
  {
    title: 'Ventes',
    path: '/ventes',
    icon: <FileText className="w-5 h-5" />,
    permission: 'VENTE_READ',
  },
  {
    title: 'Factures',
    path: '/factures',
    icon: <Receipt className="w-5 h-5" />,
    permission: 'FACTURE_READ',
  },
  {
    title: 'Devis',
    path: '/devis',
    icon: <ClipboardList className="w-5 h-5" />,
    permission: 'DEVIS_READ',
  },

  { divider: true, label: 'RH', module: 'Ressources Humaines' },

  {
    title: 'Employés',
    path: '/employes',
    module: 'Ressources Humaines',
    icon: <Briefcase className="w-5 h-5" />,
    permission: 'EMPLOYE_READ',
  },
  {
    title: 'Départements',
    path: '/departements',
    module: 'Ressources Humaines',
    icon: <GitBranch className="w-5 h-5" />,
    permission: 'DEPARTEMENT_READ',
  },
  {
    title: 'Postes',
    path: '/postes',
    module: 'Ressources Humaines',
    icon: <Award className="w-5 h-5" />,
    permission: 'POSTE_READ',
  },
  {
    title: 'Congés',
    path: '/conges',
    module: 'Ressources Humaines',
    icon: <CalendarCheck className="w-5 h-5" />,
    permission: 'CONGE_READ',
  },
  {
    title: 'Présences',
    path: '/presences',
    module: 'Ressources Humaines',
    icon: <Clock className="w-5 h-5" />,
    permission: 'PRESENCE_READ',
  },
  {
    title: 'Fiches de Paie',
    path: '/fiches-paie',
    module: 'Ressources Humaines',
    icon: <DollarSign className="w-5 h-5" />,
    permission: 'FICHE_PAIE_READ',
  },

  { divider: true, label: 'Finance' },

  {
    title: 'Taxes',
    path: '/taxes',
    icon: <Percent className="w-5 h-5" />,
    permission: 'TAXE_READ',
  },
  {
    title: 'Paiements',
    path: '/paiements',
    icon: <CreditCard className="w-5 h-5" />,
    permission: 'PAIEMENT_READ',
  },
  {
    title: 'Remises',
    path: '/remises',
    icon: <BadgePercent className="w-5 h-5" />,
    permission: 'REMISE_READ',
  },
  {
    title: 'Avoirs',
    path: '/avoirs',
    icon: <Receipt className="w-5 h-5" />,
    permission: 'AVOIR_READ',
  },
  {
    title: 'Journal Trésorerie',
    path: '/journal-tresorerie',
    module: 'Finances',
    icon: <BookOpen className="w-5 h-5" />,
    permission: 'JOURNAL_TRESORERIE_READ',
  },

  { divider: true, label: 'Abonnement' },

  {
    title: 'Plans',
    path: '/plans',
    icon: <Radio className="w-5 h-5" />,
    adminOnly: true,
  },
  {
    title: 'Abonnements',
    path: '/abonnements',
    icon: <CreditCard className="w-5 h-5" />,
    permission: null,
  },
  {
    title: 'Factures Abonnement',
    path: '/factures-abonnement',
    icon: <Receipt className="w-5 h-5" />,
    adminOnly: true,
  },

  { divider: true, label: 'Admin' },

  {
    title: 'Utilisateurs',
    path: '/utilisateurs',
    icon: <Users className="w-5 h-5" />,
    permission: 'USER_READ',
  },
  {
    title: 'Rôles & Permissions',
    path: '/roles-permissions',
    icon: <Shield className="w-5 h-5" />,
    permission: 'ROLE_READ',
  },
  {
    title: 'Gestion des entreprises',
    path: '/casa-management',
    icon: <Building className="w-5 h-5" />,
    permission: 'CASA_READ',
  },
  {
    title: 'Invitations',
    path: '/invitations',
    icon: <MailPlus className="w-5 h-5" />,
    permission: 'INVITATION_READ',
  },
  {
    title: 'Paramètres',
    path: '/parametres-entreprise',
    icon: <Settings className="w-5 h-5" />,
    permission: null,
  },
]

export default function SideNav() {
  const {
    hasPermission,
    isSuperAdmin,
    user,
  } = useAuth()

  // Modules du plan : null = pas de restriction
  const modulesActifs = user?.modulesActifs ?? null
  const moduleInclus = (module?: string) =>
    !module || !modulesActifs || modulesActifs.includes(module)

  const { casa } = useCasa() as {
    casa: Casa | null
  }

  const superAdmin = isSuperAdmin()

  const logoUrl =
    casa?.logoUrl ||
    casa?.config?.logo

  return (
    <nav className="side-nav">

      {/* Logo */}
      <NavLink
        to="/dashboard"
        className="intro-x flex items-center pl-5 pt-4 pb-4"
      >
        {logoUrl ? (
          <img
            src={logoUrl}
            alt={
              casa?.intituleCasa ||
              'Logo'
            }
            className="w-8 h-8 rounded-lg object-contain bg-white shadow-lg flex-none"
          />
        ) : (
          <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow-lg flex-none">
            <BarChart2 className="w-5 h-5 text-theme-1" />
          </div>
        )}

        <span className="hidden xl:block text-white text-lg ml-3 font-light">
          {casa?.intituleCasa || 'Zouri'}
          <span className="font-semibold">
            {' '}Admin
          </span>
        </span>
      </NavLink>

      <div className="side-nav__devider" />

      <ul className="pt-2 pb-6">
        {menuItems.map((item, index) => {

          /* -----------------------------------------
             Divider avec label
             ----------------------------------------- */
          if (isMenuDivider(item)) {
            if (!moduleInclus(item.module)) {
              return null
            }
            return (
              <li key={`divider-${index}`}>
                <div className="side-nav__devider my-3" />

                {item.label && (
                  <p className="hidden xl:block text-white text-opacity-40 text-xs font-medium uppercase tracking-wider px-6 mb-1">
                    {item.label}
                  </p>
                )}
              </li>
            )
          }

          /* -----------------------------------------
             Vérification permission
             ----------------------------------------- */
          const canSee =
            moduleInclus(item.module) &&
            (!item.adminOnly || superAdmin) &&
            (
              !item.permission ||
              hasPermission(item.permission) ||
              superAdmin
            )

          if (!canSee) {
            return null
          }

          return (
            <li key={item.path}>
              <NavLink
                to={item.path}
                className={({ isActive }) =>
                  `side-menu ${
                    isActive
                      ? 'side-menu--active'
                      : ''
                  }`
                }
              >
                <div className="side-menu__icon">
                  {item.icon}
                </div>

                <div className="side-menu__title">
                  {item.title}
                </div>
              </NavLink>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}