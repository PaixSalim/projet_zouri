/* import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useEntreprise } from '../../contexts/EntrepriseContext';
import apiService from '../../services/api.js';
import { Plus, Edit2, Trash2, X, Building, Users, Home, Globe, Mail, Phone, Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import ConfirmDialog from '../../components/ConfirmDialog';

const EMPTY_FORM = {
  codeCasa: '', intituleCasa: '', telCasa: '',
  adresseCasa: '', mailCasa: '', steWeb: '',
  description: '', nif: '', rccm: '', idNat: '',
  logoUrl: '',
  plan: '',
  config: {
    fuseauHoraire: '', devise: '', langue: '',
    couleurPrincipale: '', couleurSecondaire: '',
    formatDate: '', separateurDecimal: '', separateurMillier: '',
    exerciceDebutMois: '', utilisateursMax: '', stockageMaxOctets: '',
  },
};

export default function Entreprises() {
  const { isSuperAdmin, hasPermission } = useAuth();
  const { changerEntreprise } = useEntreprise();
  const navigate = useNavigate();

  const [casas, setCasas]         = useState([]);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState('');
  const [showForm, setShowForm]   = useState(false);
  const [editing, setEditing]     = useState(null);
  const [form, setForm]           = useState(EMPTY_FORM);
  const [saving, setSaving]       = useState(false);
  const [error, setError]         = useState('');
  const [confirm, setConfirm]     = useState({ open: false, item: null });

  const loadCasas = async () => {
    setLoading(true);
    try {
      const data = await apiService.getCasas();
      setCasas(Array.isArray(data) ? data : (data?.content || []));
    } catch (e) {
      console.error(e);
      setCasas([]);
    } finally {
      setLoading(false);
    }
  };

useEffect(() => { loadCasas(); }, []);

  const filtered = casas.filter(c =>
  !search ||
  c.intituleCasa?.toLowerCase().includes(search.toLowerCase()) ||
  c.codeCasa?.toLowerCase().includes(search.toLowerCase()) ||
  c.mailCasa?.toLowerCase().includes(search.toLowerCase())
);

  const openCreate = () => {
    setEditing(null); setForm(EMPTY_FORM); setError(''); setShowForm(true);
  };

  const openEdit = (casa) => {
    setEditing(casa);
    setForm({
      codeCasa:     casa.codeCasa || '',
      intituleCasa: casa.intituleCasa || '',
      telCasa:      casa.telCasa || '',
      adresseCasa:  casa.adresseCasa || '',
      mailCasa:     casa.mailCasa || '',
      steWeb:       casa.steWeb || '',
      description:  casa.description || '',
      nif:          casa.nif || '',
      rccm:         casa.rccm || '',
      idNat:        casa.idNat || '',
      logoUrl:      casa.logoUrl || '',
      plan:         casa.plan || '',
      config: {
        fuseauHoraire:      casa.config?.fuseauHoraire || '',
        devise:             casa.config?.devise || '',
        langue:             casa.config?.langue || '',
        couleurPrincipale:  casa.config?.couleurPrincipale || '',
        couleurSecondaire:  casa.config?.couleurSecondaire || '',
        formatDate:         casa.config?.formatDate || '',
        separateurDecimal:  casa.config?.separateurDecimal || '',
        separateurMillier:  casa.config?.separateurMillier || '',
        exerciceDebutMois:  casa.config?.exerciceDebutMois || '',
        utilisateursMax:    casa.config?.utilisateursMax || '',
        stockageMaxOctets:  casa.config?.stockageMaxOctets || '',
      },
    });
    setError(''); setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true); setError('');
    const payload = {
      ...form,
      config: { ...form.config },
      logoUrl: form.logoUrl || null,
    };
    if (!payload.plan) delete payload.plan;
    ['devise','langue','fuseauHoraire','couleurPrincipale','couleurSecondaire','formatDate','separateurDecimal','separateurMillier'].forEach(k => {
      if (!payload.config[k]) delete payload.config[k];
    });
    if (!payload.config.exerciceDebutMois) delete payload.config.exerciceDebutMois;
    else payload.config.exerciceDebutMois = Number(payload.config.exerciceDebutMois);
    if (!payload.config.utilisateursMax) delete payload.config.utilisateursMax;
    else payload.config.utilisateursMax = Number(payload.config.utilisateursMax);
    if (!payload.config.stockageMaxOctets) delete payload.config.stockageMaxOctets;
    else payload.config.stockageMaxOctets = Number(payload.config.stockageMaxOctets);
    try {
      if (editing) {
        await apiService.updateCasa(editing.id, payload);
      } else {
        await apiService.createCasa(payload);
      }
      setShowForm(false);
      await loadCasas();
    } catch (e) {
      setError(e.message || 'Erreur lors de la sauvegarde');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (casa) => {
    setConfirm({ open: true, item: casa });
  };

  const handleConfirmDelete = async () => {
    try {
      await apiService.deleteCasa(confirm.item.id);
      await loadCasas();
    } catch (e) {
      alert(e.message || 'Erreur suppression');
    } finally {
      setConfirm({ open: false, item: null });
    }
  };

  const handleGererUsers = (casa) => {
    changerEntreprise(casa);
    navigate('/utilisateurs');
  };

  if (!isSuperAdmin()) {
    return (
      <div className="col-span-12 flex items-center justify-center h-64">
          <div className="text-center">
            <Lock className="w-12 h-12 mx-auto text-gray-300 mb-3" />
            <p className="text-gray-500">Cette page est réservée au Super Admin.</p>
          </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-12 gap-6">

      <ConfirmDialog
        isOpen={confirm.open}
        title="Supprimer l'entreprise"
        message={`Êtes-vous sûr de vouloir supprimer l'entreprise "${confirm.item?.intituleCasa}" ? Cette action est irréversible.`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirm({ open: false, item: null })}
      />

      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Gestion des Entreprises</h2>
          <button onClick={openCreate} className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto">
            <Plus className="w-4 h-4 mr-2" /> Nouvelle entreprise
          </button>
        </div>
      </div>

      {[
        { icon: Home,    color: 'text-theme-1 bg-theme-36',      label: 'Total',  value: casas.length },
        { icon: Globe,   color: 'text-theme-9 bg-theme-18',      label: 'Avec site web', value: casas.filter(c => c.steWeb).length },
        { icon: Mail,    color: 'text-theme-11 bg-theme-14',     label: 'Avec email', value: casas.filter(c => c.mailCasa).length },
        { icon: Phone,   color: 'text-purple-600 bg-purple-100', label: 'Avec téléphone', value: casas.filter(c => c.telCasa).length },
      ].map((s, i) => (
        <div key={i} className="col-span-12 sm:col-span-6 xl:col-span-3 intro-y">
          <div className="report-box zoom-in">
            <div className="box p-5">
              <div className="flex">
                <s.icon className={`report-box__icon ${s.color}`} />
              </div>
              <div className="text-3xl font-bold leading-8 mt-6">{s.value}</div>
              <div className="text-base text-gray-500 mt-1">{s.label}</div>
            </div>
          </div>
        </div>
      ))}

      <div className="col-span-12 intro-y">
        <div className="box overflow-hidden">
          <div className="flex items-center gap-3 p-5 border-b border-gray-100">
            <h3 className="font-medium text-gray-700 mr-auto">Liste des entreprises</h3>
            <input
              type="text" className="input w-52"
              placeholder="Rechercher..."
              value={search} onChange={e => setSearch(e.target.value)}
            />
          </div>

          <div className="overflow-x-auto">
            <table className="table table-report w-full">
              <thead>
                <tr>
                  <th>Entreprise</th>
                  <th>Code</th>
                  <th>NIF</th>
                  <th>Plan</th>
                  <th>Statut</th>
                  <th>Email</th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={7} className="text-center py-10">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-theme-1 mx-auto"></div>
                  </td></tr>
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-10 text-gray-400">Aucune entreprise trouvée</td></tr>
                ) : filtered.map(casa => (
                  <tr key={casa.id} className="intro-x">
                    <td>
                      <div className="flex items-center">
                        <div className="w-9 h-9 rounded-full bg-theme-1 flex items-center justify-center text-white font-bold mr-3 flex-none">
                          {(casa.intituleCasa || '?').charAt(0).toUpperCase()}
                        </div>
                        <span className="font-medium text-gray-800">{casa.intituleCasa || '—'}</span>
                      </div>
                    </td>
                    <td className="text-gray-600">{casa.codeCasa || '—'}</td>
                    <td className="text-gray-600">{casa.nif || '—'}</td>
                    <td className="text-gray-600">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-theme-1 bg-opacity-10 text-theme-1">
                        {casa.plan || 'Essai'}
                      </span>
                    </td>
                    <td className="text-gray-600">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                        casa.status === 'ACTIVE' ? 'bg-green-100 text-green-700' :
                        casa.status === 'ESSAI' ? 'bg-blue-100 text-blue-700' :
                        casa.status === 'SUSPENDU' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {casa.status || '—'}
                      </span>
                    </td>
                    <td className="text-gray-600">{casa.mailCasa || '—'}</td>
                    <td>
                      <div className="flex items-center justify-center gap-2">
                        {(hasPermission('USER_READ') || isSuperAdmin()) && (
                          <button onClick={() => handleGererUsers(casa)} title="Gérer les utilisateurs"
                            className="button button--sm text-purple-600 border border-purple-400 hover:bg-purple-500 hover:text-white">
                            <Users className="w-3.5 h-3.5 mr-1" /> Users
                          </button>
                        )}
                        {(hasPermission('CASA_UPDATE') || isSuperAdmin()) && (
                          <button onClick={() => openEdit(casa)}
                            className="button button--sm text-theme-1 border border-theme-1 hover:bg-theme-1 hover:text-white">
                            <Edit2 className="w-3.5 h-3.5 mr-1" /> Modifier
                          </button>
                        )}
                        {(hasPermission('CASA_DELETE') || isSuperAdmin()) && (
                          <button onClick={() => handleDelete(casa)}
                            className="button button--sm text-red-500 border border-red-400 hover:bg-red-500 hover:text-white">
                            <Trash2 className="w-3.5 h-3.5 mr-1" /> Supprimer
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black bg-opacity-40" onClick={() => setShowForm(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto intro-y">

            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h3 className="text-lg font-medium text-gray-800 flex items-center gap-2">
                <Building className="w-5 h-5 text-theme-1" />
                {editing ? "Modifier l'entreprise" : 'Nouvelle entreprise'}
              </h3>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">{error}</div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Intitulé <span className="text-theme-6">*</span>
                  </label>
                  <input className="input" value={form.intituleCasa}
                    onChange={e => setForm(p => ({...p, intituleCasa: e.target.value}))} required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Code</label>
                  <input className="input" value={form.codeCasa}
                    onChange={e => setForm(p => ({...p, codeCasa: e.target.value}))}
                    placeholder="ex: ENT001" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Téléphone</label>
                  <input className="input" value={form.telCasa}
                    onChange={e => setForm(p => ({...p, telCasa: e.target.value}))} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Email</label>
                  <input type="email" className="input" value={form.mailCasa}
                    onChange={e => setForm(p => ({...p, mailCasa: e.target.value}))} />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Adresse</label>
                <input className="input" value={form.adresseCasa}
                  onChange={e => setForm(p => ({...p, adresseCasa: e.target.value}))} />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Site web</label>
                <input type="url" className="input" value={form.steWeb}
                  onChange={e => setForm(p => ({...p, steWeb: e.target.value}))}
                  placeholder="https://..." />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Description</label>
                <textarea className="input" rows={2} value={form.description}
                  onChange={e => setForm(p => ({...p, description: e.target.value}))} />
              </div>

              <hr className="border-gray-200" />
              <h4 className="font-medium text-gray-700 text-sm">Informations légales</h4>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">NIF</label>
                  <input className="input" value={form.nif}
                    onChange={e => setForm(p => ({...p, nif: e.target.value}))} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">RCCM</label>
                  <input className="input" value={form.rccm}
                    onChange={e => setForm(p => ({...p, rccm: e.target.value}))} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">ID National</label>
                  <input className="input" value={form.idNat}
                    onChange={e => setForm(p => ({...p, idNat: e.target.value}))} />
                </div>
              </div>

              <hr className="border-gray-200" />
              <h4 className="font-medium text-gray-700 text-sm">Configuration</h4>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Plan</label>
                  <select className="input" value={form.plan}
                    onChange={e => setForm(p => ({...p, plan: e.target.value}))}>
                    <option value="">Essai (14 jours)</option>
                    <option value="FREE">Gratuit</option>
                    <option value="STARTER">Starter</option>
                    <option value="PRO">Professionnel</option>
                    <option value="ENTERPRISE">Entreprise</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Devise</label>
                  <input className="input" value={form.config.devise}
                    onChange={e => setForm(p => ({...p, config: { ...p.config, devise: e.target.value }}))}
                    placeholder="ex: XOF, EUR, USD" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Langue</label>
                  <select className="input" value={form.config.langue}
                    onChange={e => setForm(p => ({...p, config: { ...p.config, langue: e.target.value }}))}>
                    <option value="">Sélectionner</option>
                    <option value="fr">Français</option>
                    <option value="en">English</option>
                    <option value="es">Español</option>
                    <option value="pt">Português</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Fuseau horaire</label>
                  <select className="input" value={form.config.fuseauHoraire}
                    onChange={e => setForm(p => ({...p, config: { ...p.config, fuseauHoraire: e.target.value }}))}>
                    <option value="">Sélectionner</option>
                    <option value="Africa/Abidjan">UTC+00:00 - Abidjan</option>
                    <option value="Africa/Dakar">UTC+00:00 - Dakar</option>
                    <option value="Africa/Algiers">UTC+01:00 - Alger</option>
                    <option value="Africa/Lagos">UTC+01:00 - Lagos</option>
                    <option value="Africa/Kinshasa">UTC+01:00 - Kinshasa</option>
                    <option value="Africa/Lubumbashi">UTC+02:00 - Lubumbashi</option>
                    <option value="Africa/Maputo">UTC+02:00 - Maputo</option>
                    <option value="Africa/Nairobi">UTC+03:00 - Nairobi</option>
                    <option value="Europe/Paris">UTC+01:00 - Paris</option>
                    <option value="Europe/London">UTC+00:00 - Londres</option>
                    <option value="America/New_York">UTC-05:00 - New York</option>
                  </select>
                </div>
              </div>

              <hr className="border-gray-200" />
              <h4 className="font-medium text-gray-700 text-sm">Personnalisation</h4>

              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Logo (URL)</label>
                <input className="input" value={form.logoUrl}
                  onChange={e => setForm(p => ({...p, logoUrl: e.target.value}))}
                  placeholder="https://exemple.com/logo.png" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Couleur principale</label>
                  <div className="flex gap-2">
                    <input type="color" className="w-10 h-10 rounded border border-gray-300 cursor-pointer p-0.5"
                      value={form.config.couleurPrincipale || '#1C3FAA'}
                      onChange={e => setForm(p => ({...p, config: { ...p.config, couleurPrincipale: e.target.value }}))} />
                    <input className="input flex-1" value={form.config.couleurPrincipale}
                      onChange={e => setForm(p => ({...p, config: { ...p.config, couleurPrincipale: e.target.value }}))}
                      placeholder="#1C3FAA" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Couleur secondaire</label>
                  <div className="flex gap-2">
                    <input type="color" className="w-10 h-10 rounded border border-gray-300 cursor-pointer p-0.5"
                      value={form.config.couleurSecondaire || '#172E7C'}
                      onChange={e => setForm(p => ({...p, config: { ...p.config, couleurSecondaire: e.target.value }}))} />
                    <input className="input flex-1" value={form.config.couleurSecondaire}
                      onChange={e => setForm(p => ({...p, config: { ...p.config, couleurSecondaire: e.target.value }}))}
                      placeholder="#172E7C" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Format de date</label>
                  <select className="input" value={form.config.formatDate}
                    onChange={e => setForm(p => ({...p, config: { ...p.config, formatDate: e.target.value }}))}>
                    <option value="">Par défaut</option>
                    <option value="dd/MM/yyyy">31/12/2024</option>
                    <option value="MM/dd/yyyy">12/31/2024</option>
                    <option value="yyyy-MM-dd">2024-12-31</option>
                    <option value="dd.MM.yyyy">31.12.2024</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Début exercice (mois)</label>
                  <input type="number" min="1" max="12" className="input"
                    value={form.config.exerciceDebutMois}
                    onChange={e => setForm(p => ({...p, config: { ...p.config, exerciceDebutMois: e.target.value }}))}
                    placeholder="1 (janvier)" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Séparateur décimal</label>
                  <input className="input" value={form.config.separateurDecimal} maxLength={1}
                    onChange={e => setForm(p => ({...p, config: { ...p.config, separateurDecimal: e.target.value }}))}
                    placeholder="ex: , ou ." />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Séparateur milliers</label>
                  <input className="input" value={form.config.separateurMillier} maxLength={1}
                    onChange={e => setForm(p => ({...p, config: { ...p.config, separateurMillier: e.target.value }}))}
                    placeholder="ex: espace ou ." />
                </div>
              </div>

              <hr className="border-gray-200" />
              <h4 className="font-medium text-gray-700 text-sm">Limites</h4>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Utilisateurs max</label>
                  <input type="number" min="1" className="input" value={form.config.utilisateursMax}
                    onChange={e => setForm(p => ({...p, config: { ...p.config, utilisateursMax: e.target.value }}))}
                    placeholder="Illimité" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Stockage max (octets)</label>
                  <input type="number" min="0" className="input" value={form.config.stockageMaxOctets}
                    onChange={e => setForm(p => ({...p, config: { ...p.config, stockageMaxOctets: e.target.value }}))}
                    placeholder="Illimité" />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)}
                  className="button border border-gray-300 text-gray-700 hover:bg-gray-50">
                  Annuler
                </button>
                <button type="submit" disabled={saving}
                  className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 disabled:opacity-60">
                  {saving ? 'Enregistrement...' : (editing ? 'Mettre à jour' : 'Créer')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
*/