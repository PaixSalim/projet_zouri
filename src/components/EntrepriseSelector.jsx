import React, { useState } from 'react';
import { useEntreprise } from '../contexts/EntrepriseContext';

const EntrepriseSelector = () => {
  const { entrepriseActuelle, entreprises, changerEntreprise } = useEntreprise();
  const [isOpen, setIsOpen] = useState(false);

  if (!entrepriseActuelle || entreprises.length === 0) {
    return null;
  }

  return (
    <div className="relative">
      {/* Bouton de sélection */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-3 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors w-full"
      >
        <div className="flex items-center space-x-2 overflow-hidden">
          {entrepriseActuelle.logo ? (
            <img 
              src={entrepriseActuelle.logo} 
              alt={entrepriseActuelle.nom}
              className="w-6 h-6 rounded-full object-cover flex-shrink-0"
            />
          ) : (
            <div className="w-6 h-6 bg-theme-1 rounded-full flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0">
              {entrepriseActuelle.nom.charAt(0)}
            </div>
          )}
          <div className="text-left truncate">
            <div className="text-xs font-semibold text-slate-700 truncate">
              {entrepriseActuelle.nom}
            </div>
          </div>
        </div>
        <i data-feather="chevron-down" className="w-3 h-3 text-slate-400 ml-auto"></i>
      </button>

      {/* Dropdown des entreprises */}
      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-72 bg-white rounded-xl shadow-xl border border-slate-100 z-50 overflow-hidden">
          <div className="p-3 border-b border-slate-50 bg-slate-50/50">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Changer d'entreprise
            </h3>
          </div>
          
          <div className="max-h-60 overflow-y-auto">
            {entreprises.map(entreprise => (
              <button
                key={entreprise.id}
                onClick={() => {
                  changerEntreprise(entreprise);
                  setIsOpen(false);
                }}
                className={`w-full px-4 py-3 flex items-center space-x-3 hover:bg-slate-50 transition-colors text-left ${
                  entrepriseActuelle.id === entreprise.id ? 'bg-theme-14/30' : ''
                }`}
              >
                <div className="flex items-center space-x-3 w-full">
                  {entreprise.logo ? (
                    <img 
                      src={entreprise.logo} 
                      alt={entreprise.nom}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-8 h-8 bg-theme-1 rounded-full flex items-center justify-center text-white text-xs font-bold">
                      {entreprise.nom.charAt(0)}
                    </div>
                  )}
                  <div className="flex-1 truncate">
                    <div className="text-sm font-semibold text-slate-700 truncate">
                      {entreprise.nom}
                    </div>
                    <div className="text-[10px] text-slate-400 truncate">
                      {entreprise.description || 'Aucune description'}
                    </div>
                  </div>
                  {entrepriseActuelle.id === entreprise.id && (
                    <div className="w-5 h-5 bg-theme-9 rounded-full flex items-center justify-center flex-shrink-0">
                      <i data-feather="check" className="w-3 h-3 text-white"></i>
                    </div>
                  )}
                </div>
              </button>
            ))}
          </div>

          <div className="p-2 border-t border-slate-50">
            <button className="w-full py-2 text-xs text-theme-1 hover:bg-theme-1 hover:text-white rounded-lg font-medium transition flex items-center justify-center">
              <i data-feather="plus" className="w-3 h-3 mr-2"></i>
              Nouvelle entreprise
            </button>
          </div>
        </div>
      )}

      {/* Overlay pour fermer le dropdown */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40" 
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
};

export default EntrepriseSelector;
