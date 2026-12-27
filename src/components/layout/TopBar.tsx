import { useState, useEffect, useRef, type RefObject } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext.tsx'
import { useCasa } from '../../contexts/CasaContext'
import {
  Search,
  Bell,
  ChevronRight,
  User,
  Settings,
  HelpCircle,
  LogOut,
  ShoppingCart,
  Building,
} from 'lucide-react'
import { tenantService } from '../../pages/tenants/services/tenantService'
import type { Casa, CasaDTO } from '../../pages/tenants/types/casa'

interface Breadcrumb {
  0: string
  1: string
}

interface Notification {
  name: string
  time: string
  text: string
  type: 'commande' | 'alert'
}

interface AuthUser {
  nom?: string
  superAdmin?: boolean
  casa?: Casa | null
}
const breadcrumbMap: Record<string, Breadcrumb> = {
  '/dashboard': ['Application', 'Dashboard'],
  '/produits': ['Stock', 'Produits'],
  '/mouvements-stock': ['Stock', 'Mouvements Stock'],
  '/fournisseurs': ['Achats', 'Fournisseurs'],
  '/commandes-fournisseurs': ['Achats', 'Commandes Fournisseurs'],
  '/clients': ['Ventes', 'Clients'],
  '/ventes': ['Ventes', 'Ventes'],
  '/employes': ['RH', 'Employés'],
  '/utilisateurs': ['Administration', 'Utilisateurs'],
  '/roles-permissions': ['Administration', 'Rôles & Permissions'],
  '/entreprises': ['Administration', 'Entreprises'],
  '/profile': ['Compte', 'Mon Profil'],
}

const notifications: Notification[] = [
  {
    name: 'Nouvelle commande',
    time: 'Il y a 5 min',
    text: 'Une nouvelle commande a été créée',
    type: 'commande',
  },
  {
    name: 'Stock faible',
    time: 'Il y a 1h',
    text: 'Le produit "X" est en stock faible',
    type: 'alert',
  },
]

/**
 * Hook permettant de fermer un élément lorsqu'un clic
 * est effectué en dehors de celui-ci.
 */
function useClickOutside<T extends HTMLElement>(
  ref: RefObject<T | null>,
  handler: () => void
): void {
  useEffect(() => {
    const listener = (event: MouseEvent): void => {
      const target = event.target

      if (
        ref.current &&
        target instanceof Node &&
        !ref.current.contains(target)
      ) {
        handler()
      }
    }

    document.addEventListener('mousedown', listener)

    return () => {
      document.removeEventListener('mousedown', listener)
    }
  }, [ref, handler])
}

export default function TopBar() {
  const location = useLocation()
  const navigate = useNavigate()

  const {
    user,
    logout,
    isSuperAdmin,
  } = useAuth()

  const {
    casa,
    casaId,
    setCasa,
    setCasaId,
  } = useCasa()

  const [casas, setCasas] = useState<Casa[]>([])

  const [notifOpen, setNotifOpen] = useState<boolean>(false)
  const [accountOpen, setAccountOpen] = useState<boolean>(false)

  const notifRef = useRef<HTMLDivElement>(null)
  const accountRef = useRef<HTMLDivElement>(null)

  const superAdmin = isSuperAdmin()

  useClickOutside(
    notifRef,
    () => setNotifOpen(false)
  )

  useClickOutside(
    accountRef,
    () => setAccountOpen(false)
  )

  /**
   * Chargement des Casas pour le Super Admin.
   */
  useEffect(() => {
    if (!user || !superAdmin) {
      return
    }

    tenantService
      .getAll()
      .then((data: { content: CasaDTO[] }) => {
        const loadedCasas: Casa[] = data.content

        setCasas(loadedCasas)

        if (!casa && casaId) {
          const selectedCasa = loadedCasas.find(
            (item) => item.id === casaId
          )

          if (selectedCasa) {
            setCasa(selectedCasa)
          }
        }
      })
      .catch(() => {
        setCasas([])
      })
  }, [
    user,
    casaId,
    superAdmin,
    casa,
    setCasa,
  ])

  /**
   * Pour un utilisateur normal, on récupère automatiquement
   * la Casa associée à son profil.
   */
  useEffect(() => {
    if (
      !user ||
      superAdmin ||
      casa ||
      !user.casa
    ) {
      return
    }

    if (user.casa.id !== undefined) {
      setCasaId(user.casa.id)
      setCasa(user.casa)
    }
  }, [
    user,
    casa,
    superAdmin,
    setCasa,
    setCasaId,
  ])

  const crumbs: Breadcrumb =
    breadcrumbMap[location.pathname] ?? [
      'Application',
      'Page',
    ]

  const handleLogout = (): void => {
    void logout()
    navigate('/login', { replace: true })
  }

  const handleCasaChange = (
    event: React.ChangeEvent<HTMLSelectElement>
  ): void => {
    const selectedId = Number(event.target.value)

    const found = casas.find(
      (item) => item.id === selectedId
    )

    if (found && found.id !== undefined) {
      setCasaId(found.id)
      setCasa(found)
    } else {
      setCasaId(null)
      setCasa(null)
    }
  }

  const casaName =
    casa?.intituleCasa ||
    (user?.superAdmin
      ? 'Super Admin'
      : 'Admin')

  return (
    <div className="top-bar">

      {/* Breadcrumb */}
      <div className="-intro-x breadcrumb mr-auto hidden sm:flex">
        <span className="text-gray-500">
          {crumbs[0]}
        </span>

        <ChevronRight className="breadcrumb__icon" />

        <span className="breadcrumb--active">
          {crumbs[1]}
        </span>
      </div>

      {/* Sélecteur Casa — SuperAdmin uniquement */}
      {superAdmin && (
        <div className="intro-x mr-4 sm:mr-6 flex items-center gap-2">
          <Building
            className="w-4 h-4 text-gray-400 flex-none"
          />

          <select
            className="input text-sm py-1 px-2 border border-gray-200 rounded-lg bg-white min-w-[160px] max-w-[200px]"
            value={casaId ?? ''}
            onChange={handleCasaChange}
          >
            <option value="">
              -- Toutes les entreprises --
            </option>

            {casas.map((item) => (
              <option
                key={item.id}
                value={item.id}
              >
                {item.intituleCasa}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Search */}
      <div className="intro-x relative mr-3 sm:mr-6">
        <div className="search hidden sm:block">
          <Search className="search__icon" />

          <input
            type="text"
            className="search__input"
            placeholder="Rechercher..."
          />
        </div>
      </div>

      {/* Notifications */}
      <div
        className="intro-x relative mr-4 sm:mr-6"
        ref={notifRef}
      >
        <button
          type="button"
          className="notification notification--bullet"
          onClick={() => {
            setNotifOpen((open) => !open)
            setAccountOpen(false)
          }}
          aria-label="Notifications"
          aria-expanded={notifOpen}
        >
          <Bell className="notification__icon" />
        </button>

        {notifOpen && (
          <div className="absolute right-0 w-80 z-50"
            style={{ top: '3rem' }}>
            <div className="box p-4">
              <h3 className="font-semibold text-gray-700 mb-4">
                Notifications
              </h3>

              {notifications.map(
                (notification, index) => (
                  <div
                    key={`${notification.type}-${index}`}
                    className={`flex items-start cursor-pointer ${
                      index > 0 ? 'mt-4' : ''
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-xs font-bold flex-none mr-3 ${
                        notification.type === 'commande'
                          ? 'bg-theme-9'
                          : 'bg-theme-6'
                      }`}
                    >
                      {notification.type ===
                      'commande' ? (
                        <ShoppingCart
                          className="w-4 h-4"
                          aria-hidden="true"
                        />
                      ) : (
                        <Bell
                          className="w-4 h-4"
                          aria-hidden="true"
                        />
                      )}
                    </div>

                    <div className="flex-1 overflow-hidden">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-sm truncate">
                          {notification.name}
                        </span>

                        <span className="text-xs text-gray-400 ml-2 whitespace-nowrap">
                          {notification.time}
                        </span>
                      </div>

                      <p className="text-xs text-gray-500 truncate mt-0.5">
                        {notification.text}
                      </p>
                    </div>
                  </div>
                )
              )}
            </div>
          </div>
        )}
      </div>

      {/* Account */}
      <div
        className="intro-x relative"
        ref={accountRef}
      >
        <button
          type="button"
          className="w-8 h-8 rounded-full bg-theme-1 flex items-center justify-center text-white text-sm font-bold shadow-lg zoom-in"
          onClick={() => {
            setAccountOpen((open) => !open)
            setNotifOpen(false)
          }}
          aria-label="Menu utilisateur"
          aria-expanded={accountOpen}
        >
          {user?.nom
            ? user.nom
                .charAt(0)
                .toUpperCase()
            : 'U'}
        </button>

        {accountOpen && (
          <div className="absolute right-0 w-56 z-50"
            style={{ top: '3rem' }}>
            <div className="dropdown-box__content box">

              {/* Header */}
              <div className="p-4 border-b border-gray-100 bg-theme-1 text-white rounded-t-xl">
                <div className="font-medium truncate">
                  {user?.nom || 'Utilisateur'}
                </div>

                <div className="text-xs opacity-70 truncate">
                  {casaName}
                </div>
              </div>

              {/* Links */}
              <div className="p-2">
                {[
                  {
                    icon: (
                      <User className="w-4 h-4 mr-2" />
                    ),
                    label: 'Mon Profil',
                    to: '/profile',
                  },
                  {
                    icon: (
                      <Settings className="w-4 h-4 mr-2" />
                    ),
                    label: 'Paramètres',
                    to: '/parametres-entreprise',
                  },
                  {
                    icon: (
                      <HelpCircle className="w-4 h-4 mr-2" />
                    ),
                    label: 'Aide',
                    to: '#',
                  },
                ].map((item) => (
                  <Link
                    key={item.label}
                    to={item.to}
                    className="flex items-center px-2 py-2 text-sm text-gray-700 rounded-md hover:bg-gray-100 transition-colors"
                    onClick={() =>
                      setAccountOpen(false)
                    }
                  >
                    {item.icon}
                    {item.label}
                  </Link>
                ))}
              </div>

              {/* Logout */}
              <div className="p-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center w-full px-2 py-2 text-sm text-red-600 rounded-md hover:bg-red-50 transition-colors"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Déconnexion
                </button>
              </div>

            </div>
          </div>
        )}
      </div>

    </div>
  )
}