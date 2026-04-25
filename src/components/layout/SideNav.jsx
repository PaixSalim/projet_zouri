import { NavLink } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import {
  Home, Package, TrendingUp, Truck, ShoppingCart, FileText,
  User, Users, Shield, Briefcase, Building, BarChart2,
  Tag, GitBranch, Award, Percent
} from 'lucide-react'

const menuItems = [
  { title: 'Dashboard',              path: '/dashboard',              icon: <Home className="w-5 h-5" />,         permission: null },
  { divider: true, label: 'Stock' },
  { title: 'Produits',               path: '/produits',               icon: <Package className="w-5 h-5" />,      permission: 'PRODUIT_READ' },
  { title: 'Catégories',             path: '/categories',             icon: <Tag className="w-5 h-5" />,          permission: 'CATEGORIE_READ' },
  { title: 'Mouvements Stock',       path: '/mouvements-stock',       icon: <TrendingUp className="w-5 h-5" />,   permission: 'MOUVEMENT_STOCK_READ' },
  { divider: true, label: 'Achats' },
  { title: 'Fournisseurs',           path: '/fournisseurs',           icon: <Truck className="w-5 h-5" />,        permission: 'FOURNISSEUR_READ' },
  { title: 'Commandes Fournisseurs', path: '/commandes-fournisseurs', icon: <ShoppingCart className="w-5 h-5" />, permission: 'COMMANDE_FOURNISSEUR_READ' },
  { divider: true, label: 'Ventes' },
  { title: 'Clients',                path: '/clients',                icon: <User className="w-5 h-5" />,         permission: 'CLIENT_READ' },
  { title: 'Ventes',                 path: '/ventes',                 icon: <FileText className="w-5 h-5" />,     permission: 'VENTE_READ' },
  { divider: true, label: 'RH' },
  { title: 'Employés',               path: '/employes',               icon: <Briefcase className="w-5 h-5" />,    permission: 'EMPLOYE_READ' },
  { title: 'Départements',           path: '/departements',           icon: <GitBranch className="w-5 h-5" />,    permission: 'EMPLOYE_READ' },
  { title: 'Postes',                 path: '/postes',                 icon: <Award className="w-5 h-5" />,        permission: 'EMPLOYE_READ' },
  { divider: true, label: 'Finance' },
  { title: 'Taxes',                  path: '/taxes',                  icon: <Percent className="w-5 h-5" />,      permission: 'CASA_READ' },
  { divider: true, label: 'Admin' },
  { title: 'Utilisateurs',           path: '/utilisateurs',           icon: <Users className="w-5 h-5" />,        permission: 'USER_READ' },
  { title: 'Rôles & Permissions',    path: '/roles-permissions',      icon: <Shield className="w-5 h-5" />,       permission: 'ROLE_READ' },
  { title: 'Entreprises',            path: '/entreprises',            icon: <Building className="w-5 h-5" />,     permission: 'CASA_READ' },
]

export default function SideNav() {
  const { hasPermission, isSuperAdmin } = useAuth()

  return (
    <nav className="side-nav">
      {/* Logo */}
      <NavLink to="/dashboard" className="intro-x flex items-center pl-5 pt-4 pb-4">
        <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow-lg flex-none">
          <BarChart2 className="w-5 h-5 text-theme-1" />
        </div>
        <span className="hidden xl:block text-white text-lg ml-3 font-light">
          Zouri<span className="font-semibold"> Admin</span>
        </span>
      </NavLink>

      <div className="side-nav__devider" />

      <ul className="pt-2 pb-6">
        {menuItems.map((item, index) => {
          // Divider avec label
          if (item.divider) {
            return (
              <li key={index}>
                <div className="side-nav__devider my-3" />
                {item.label && (
                  <p className="hidden xl:block text-white text-opacity-40 text-xs font-medium uppercase tracking-wider px-6 mb-1">
                    {item.label}
                  </p>
                )}
              </li>
            )
          }

          // Vérifier permission
          const canSee = !item.permission || hasPermission(item.permission) || isSuperAdmin()
          if (!canSee) return null

          return (
            <li key={item.path}>
              <NavLink
                to={item.path}
                className={({ isActive }) =>
                  `side-menu ${isActive ? 'side-menu--active' : ''}`
                }
              >
                <div className="side-menu__icon">{item.icon}</div>
                <div className="side-menu__title">{item.title}</div>
              </NavLink>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
