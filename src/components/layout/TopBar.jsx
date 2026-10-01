/* import { useState, useEffect, useRef } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { useCasa } from '../../contexts/CasaContext'
import apiService from '../../services/api'
import { Search, Bell, ChevronRight, User, Settings, HelpCircle, LogOut, ShoppingCart, Building } from 'lucide-react'

const breadcrumbMap = {
  '/dashboard':              ['Application', 'Dashboard'],
  '/produits':               ['Stock', 'Produits'],
  '/mouvements-stock':       ['Stock', 'Mouvements Stock'],
  '/fournisseurs':           ['Achats', 'Fournisseurs'],
  '/commandes-fournisseurs': ['Achats', 'Commandes Fournisseurs'],
  '/clients':                ['Ventes', 'Clients'],
  '/ventes':                 ['Ventes', 'Ventes'],
  '/employes':               ['RH', 'Employés'],
  '/utilisateurs':           ['Administration', 'Utilisateurs'],
  '/roles-permissions':      ['Administration', 'Rôles & Permissions'],
  '/entreprises':            ['Administration', 'Entreprises'],
  '/profile':                ['Compte', 'Mon Profil'],
}

const notifications = [
  { name: 'Nouvelle commande', time: 'Il y a 5 min', text: 'Une nouvelle commande a été créée', type: 'commande' },
  { name: 'Stock faible',      time: 'Il y a 1h',    text: 'Le produit "X" est en stock faible', type: 'alert' },
]

// Hook fermeture au clic extérieur
function useClickOutside(ref, handler) {
  useEffect(() => {
    const listener = (e) => { if (ref.current && !ref.current.contains(e.target)) handler() }
    document.addEventListener('mousedown', listener)
    return () => document.removeEventListener('mousedown', listener)
  }, [ref, handler])
}

export default function TopBar() {
  const location  = useLocation()
  const navigate  = useNavigate()
  const { user, logout, isSuperAdmin } = useAuth()
  const { casa, casaId, setCasa, setCasaId } = useCasa()
  const [casas, setCasas] = useState([])
  const superAdmin = isSuperAdmin()
  
  const [notifOpen,   setNotifOpen]   = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)

  const notifRef   = useRef(null)
  const accountRef = useRef(null)

  useClickOutside(notifRef,   () => setNotifOpen(false))
  useClickOutside(accountRef, () => setAccountOpen(false))

  useEffect(() => {
    if (!user || !superAdmin) return

    apiService.getCasas()
      .then(data => {
        const loadedCasas = data?.content || data || []
        setCasas(loadedCasas)
        if (!casa && casaId) {
          const selectedCasa = loadedCasas.find(item => item.id === casaId)
          if (selectedCasa) setCasa(selectedCasa)
        }
      })
      .catch(() => setCasas([]))
  }, [user, casaId, superAdmin, setCasa])

  useEffect(() => {
    if (!user || superAdmin || casa || !user.casa) return

    if (user.casa) {
      setCasaId(user.casa.id)
      setCasa(user.casa)
    }
  }, [user, casa, superAdmin, setCasa, setCasaId])

  const crumbs = breadcrumbMap[location.pathname] || ['Application', 'Page']

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const casaName = casa?.intituleCasa
    || casa?.nom
    || (user?.superAdmin ? 'Super Admin' : 'Admin')

  return (
    <div className="top-bar">

      <div className="-intro-x breadcrumb mr-auto hidden sm:flex">
        <span className="text-gray-500">{crumbs[0]}</span>
        <ChevronRight className="breadcrumb__icon" />
        <span className="breadcrumb--active">{crumbs[1]}</span>
      </div>

      {isSuperAdmin() && (
        <div className="intro-x mr-4 sm:mr-6 flex items-center gap-2">
          <Building className="w-4 h-4 text-gray-400 flex-none" />
          <select
            className="input text-sm py-1 px-2 border border-gray-200 rounded-lg bg-white min-w-[160px] max-w-[200px]"
            value={casaId || ''}
            onChange={e => {
              const found = casas.find(c => c.id === Number(e.target.value));
              if (found) {
                setCasaId(found.id);
                setCasa(found);
              } else {
                setCasaId(null);
                setCasa(null);
              }

            }}
            
          >
            <option value="">-- Toutes les entreprises --</option>
  {Array.isArray(casas)
  ? casas.map(e => (
      <option key={e.id} value={e.id}>
        {e.intituleCasa || e.nom}
      </option>
    ))
  : null
}

          </select>
        </div>
      )}

      <div className="intro-x relative mr-3 sm:mr-6">
        <div className="search hidden sm:block">
          <Search className="search__icon" />
          <input type="text" className="search__input" placeholder="Rechercher..." />
        </div>
      </div>

      <div className="intro-x relative mr-4 sm:mr-6" ref={notifRef}>
        <button
          className="notification notification--bullet"
          onClick={() => { setNotifOpen(o => !o); setAccountOpen(false) }}
        >
          <Bell className="notification__icon" />
        </button>

        {notifOpen && (
          <div className="absolute top-12 right-0 w-80 z-50 intro-y">
            <div className="box p-4">
              <h3 className="font-semibold text-gray-700 mb-4">Notifications</h3>
              {notifications.map((n, i) => (
                <div key={i} className={`flex items-start cursor-pointer ${i > 0 ? 'mt-4' : ''}`}>
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-xs font-bold flex-none mr-3 ${n.type === 'commande' ? 'bg-theme-9' : 'bg-theme-6'}`}>
                    {n.type === 'commande' ? <ShoppingCart className="w-4 h-4" /> : <Bell className="w-4 h-4" />}
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-sm truncate">{n.name}</span>
                      <span className="text-xs text-gray-400 ml-2 whitespace-nowrap">{n.time}</span>
                    </div>
                    <p className="text-xs text-gray-500 truncate mt-0.5">{n.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="intro-x relative" ref={accountRef}>
        <button
          className="w-8 h-8 rounded-full bg-theme-1 flex items-center justify-center text-white text-sm font-bold shadow-lg zoom-in"
          onClick={() => { setAccountOpen(o => !o); setNotifOpen(false) }}
        >
          {user?.nom ? user.nom.charAt(0).toUpperCase() : 'U'}
        </button>

        {accountOpen && (
          <div className="absolute top-12 right-0 w-56 z-50 intro-y">
            <div className="dropdown-box__content box">
              <div className="p-4 border-b border-gray-100 bg-theme-1 text-white rounded-t-xl">
                <div className="font-medium truncate">{user?.nom || 'Utilisateur'}</div>
                <div className="text-xs opacity-70 truncate">{casaName}</div>
              </div>

              <div className="p-2">
                {[
                  { icon: <User className="w-4 h-4 mr-2" />,        label: 'Mon Profil',  to: '/profile' },
                  { icon: <Settings className="w-4 h-4 mr-2" />,    label: 'Paramètres',  to: '#' },
                  { icon: <HelpCircle className="w-4 h-4 mr-2" />,  label: 'Aide',        to: '#' },
                ].map((item, i) => (
                  <Link
                    key={i} to={item.to}
                    className="flex items-center px-2 py-2 text-sm text-gray-700 rounded-md hover:bg-gray-100 transition-colors"
                    onClick={() => setAccountOpen(false)}
                  >
                    {item.icon} {item.label}
                  </Link>
                ))}
              </div>

              <div className="p-2 border-t border-gray-100">
                <button
                  onClick={handleLogout}
                  className="flex items-center w-full px-2 py-2 text-sm text-red-600 rounded-md hover:bg-red-50 transition-colors"
                >
                  <LogOut className="w-4 h-4 mr-2" /> Déconnexion
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
 */