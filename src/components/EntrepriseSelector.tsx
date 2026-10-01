import { useState } from 'react'
import {
  ChevronDown,
  Check,
  Plus,
} from 'lucide-react'
import { useEntreprise } from '../contexts/EntrepriseContext'

const EntrepriseSelector = () => {
  const {
    entrepriseActuelle,
    entreprises,
    changerEntreprise,
  } = useEntreprise()

  const [isOpen, setIsOpen] = useState<boolean>(false)

  if (
    !entrepriseActuelle ||
    entreprises.length === 0
  ) {
    return null
  }

  return (
    <div className="relative">

      {/* Bouton de sélection */}
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        className="flex items-center space-x-3 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors w-full"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
      >
        <div className="flex items-center space-x-2 overflow-hidden">

          {entrepriseActuelle.config?.logo ? (
            <img
              src={entrepriseActuelle.config.logo}
              alt={entrepriseActuelle.intituleCasa}
              className="w-6 h-6 rounded-full object-cover flex-shrink-0"
            />
          ) : (
            <div className="w-6 h-6 bg-theme-1 rounded-full flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0">
              {entrepriseActuelle.intituleCasa
                .charAt(0)
                .toUpperCase()}
            </div>
          )}

          <div className="text-left truncate">
            <div className="text-xs font-semibold text-slate-700 truncate">
              {entrepriseActuelle.intituleCasa}
            </div>
          </div>
        </div>

        <ChevronDown
          className={`w-3 h-3 text-slate-400 ml-auto flex-shrink-0 transition-transform ${
            isOpen ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {/* Overlay pour fermer le dropdown */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Dropdown des entreprises */}
      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-72 bg-white rounded-xl shadow-xl border border-slate-100 z-50 overflow-hidden">

          {/* En-tête */}
          <div className="p-3 border-b border-slate-50 bg-slate-50/50">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Changer d'entreprise
            </h3>
          </div>

          {/* Liste des entreprises */}
          <div
            className="max-h-60 overflow-y-auto"
            role="listbox"
          >
            {entreprises.map((entreprise) => {
              const isSelected =
                entrepriseActuelle.id ===
                entreprise.id

              return (
                <button
                  type="button"
                  key={entreprise.id}
                  onClick={() => {
                    changerEntreprise(entreprise)
                    setIsOpen(false)
                  }}
                  className={`w-full px-4 py-3 flex items-center space-x-3 hover:bg-slate-50 transition-colors text-left ${
                    isSelected
                      ? 'bg-theme-14/30'
                      : ''
                  }`}
                  role="option"
                  aria-selected={isSelected}
                >
                  <div className="flex items-center space-x-3 w-full">

                    {/* Logo */}
                    {entreprise.config?.logo ? (
                      <img
                        src={entreprise.config.logo}
                        alt={entreprise.intituleCasa}
                        className="w-8 h-8 rounded-full object-cover flex-shrink-0"
                      />
                    ) : (
                      <div className="w-8 h-8 bg-theme-1 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                        {entreprise.intituleCasa
                          .charAt(0)
                          .toUpperCase()}
                      </div>
                    )}

                    {/* Informations */}
                    <div className="flex-1 truncate">
                      <div className="text-sm font-semibold text-slate-700 truncate">
                        {entreprise.intituleCasa}
                      </div>

                      <div className="text-[10px] text-slate-400 truncate">
                        {entreprise.description ||
                          'Aucune description'}
                      </div>
                    </div>

                    {/* Entreprise sélectionnée */}
                    {isSelected && (
                      <div className="w-5 h-5 bg-theme-9 rounded-full flex items-center justify-center flex-shrink-0">
                        <Check
                          className="w-3 h-3 text-white"
                          aria-hidden="true"
                        />
                      </div>
                    )}
                  </div>
                </button>
              )
            })}
          </div>

          {/* Nouvelle entreprise */}
          <div className="p-2 border-t border-slate-50">
            <button
              type="button"
              className="w-full py-2 text-xs text-theme-1 hover:bg-theme-1 hover:text-white rounded-lg font-medium transition flex items-center justify-center"
              onClick={() => {
                // TODO: ajouter ici la navigation
                // vers la création d'une entreprise
              }}
            >
              <Plus
                className="w-3 h-3 mr-2"
                aria-hidden="true"
              />

              Nouvelle entreprise
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default EntrepriseSelector