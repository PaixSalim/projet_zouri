import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import { apiService } from '../services/apiService'
import { setTenantScope } from '../services/tenantScope'
import type { Casa } from '../pages/tenants/types/casa'
import type { Page } from '../pages/tenants/types/api'
import { useAuth } from './AuthContext.tsx'

export interface EntrepriseContextType {
  entrepriseActuelle: Casa | null
  entreprises: Casa[]
  loading: boolean
  loadEntreprises: () => Promise<void>
  changerEntreprise: (entreprise: Casa | null) => void
}

const EntrepriseContext = createContext<EntrepriseContextType | undefined>(undefined)

export const useEntreprise = (): EntrepriseContextType => {
  const context = useContext(EntrepriseContext)
  if (!context) throw new Error('useEntreprise must be used within an EntrepriseProvider')
  return context
}

function hexToRgb(hex: string): string | null {
  const value = hex.replace('#', '')
  if (value.length < 6) return null
  return `${parseInt(value.slice(0, 2), 16)}, ${parseInt(value.slice(2, 4), 16)}, ${parseInt(value.slice(4, 6), 16)}`
}

interface EntrepriseProviderProps {
  children: ReactNode
}

export const EntrepriseProvider = ({ children }: EntrepriseProviderProps) => {
  const { user, isSuperAdmin, isAuthenticated } = useAuth()
  const [entrepriseActuelle, setEntrepriseActuelle] = useState<Casa | null>(null)
  const [entreprises, setEntreprises] = useState<Casa[]>([])
  const [loading, setLoading] = useState(false)

  const loadEntreprises = useCallback(async (): Promise<void> => {
    setLoading(true)
    try {
      const data = await apiService.get<Page<Casa>>('/casas', { page: 0, size: 1000 })
      setEntreprises(data.content ?? [])
    } catch (error) {
      console.error('Erreur chargement entreprises:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  const changerEntreprise = useCallback((entreprise: Casa | null): void => {
    setEntrepriseActuelle(entreprise)
    setTenantScope(entreprise?.id ?? null, isSuperAdmin())
    localStorage.setItem('entrepriseActuelleId', entreprise?.id?.toString() ?? '')
  }, [isSuperAdmin])

  useEffect(() => {
    if (!isAuthenticated || !user) return

    if (isSuperAdmin()) {
      setTenantScope(null, true)
      void loadEntreprises()
      const savedId = localStorage.getItem('entrepriseActuelleId')
      if (savedId) {
        apiService.get<Casa>(`/casas/${savedId}`)
          .then((casa) => {
            setEntrepriseActuelle(casa)
            setTenantScope(casa.id, true)
          })
          .catch(() => {})
      }
    } else if (user.casaId) {
      setTenantScope(user.casaId, false)
      apiService.get<Casa>(`/casas/${user.casaId}`).then(setEntrepriseActuelle).catch(() => {})
    }
  }, [isAuthenticated, user, isSuperAdmin, loadEntreprises])

  useEffect(() => {
    const root = document.documentElement
    const colorOne = entrepriseActuelle?.config?.couleurPrincipale ?? '#1C3FAA'
    const colorTwo = entrepriseActuelle?.config?.couleurSecondaire ?? '#172E7C'
    const rgbOne = hexToRgb(colorOne)
    const rgbTwo = hexToRgb(colorTwo)
    root.style.setProperty('--color-theme-1', colorOne)
    root.style.setProperty('--color-theme-2', colorTwo)
    if (rgbOne) root.style.setProperty('--color-theme-1-rgb', rgbOne)
    if (rgbTwo) root.style.setProperty('--color-theme-2-rgb', rgbTwo)
  }, [entrepriseActuelle])

  return (
    <EntrepriseContext.Provider value={{ entrepriseActuelle, entreprises, loading, loadEntreprises, changerEntreprise }}>
      {children}
    </EntrepriseContext.Provider>
  )
}

export default EntrepriseContext
