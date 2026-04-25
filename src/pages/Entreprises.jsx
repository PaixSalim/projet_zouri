import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useEntreprise } from '../contexts/EntrepriseContext';
import apiService from '../services/api';
import { Plus, Edit2, Trash2, X, Building, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const EMPTY_FORM = {
  codeCasa: '', intituleCasa: '', telCasa: '',
  adresseCasa: '', mailCasa: '', steWeb: '',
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

  const loadCasas = async () => {
    setLoading(true);
    try {
      const data = await apiService.getCasas();
      setCasas(data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadCasas(); }, []);
  useEffect(() => { if (window.feather) window.feather.replace(); });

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
    });
    setError(''); setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true); setError('');
    try {
      if (editing) {
        await apiService.updateCasa(editing.id, form);
      } else {
        await apiService.createCasa(form);
      }
      setShowForm(false);
      await loadCasas();
    } catch (e) {
      setError(e.message || 'Erreur lors de la sauvegarde');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (casa) => {
    if (!window.confirm(`Supprimer l'entreprise "${casa.intituleCasa}" ?`)) return;
    try {
      await apiService.deleteCasa(casa.id);
      await loadCasas();
    } catch (e) {
      alert(e.message || 'Erreur suppression');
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
          <i data-feather="lock" className="w-12 h-12 mx-auto text-gray-300 mb-3"></i>
          <p className="text-gray-500">Cette page est réservée au Super Admin.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-12 gap-6">

      {/* Header */}
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Gestion des Entreprises</h2>
          <button onClick={openCreate} className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto">
            <Plus className="w-4 h-4 mr-2" /> Nouvelle entreprise
          </button>
        </div>
      </div>

      {/* Stats */}
      {[
        { icon: 'home',    color: 'text-theme-1 bg-theme-36',      label: 'Total',  value: casas.length },
        { icon: 'globe',   color: 'text-theme-9 bg-theme-18',      label: 'Avec site web', value: casas.filter(c => c.steWeb).length },
        { icon: 'mail',    color: 'text-theme-11 bg-theme-14',     label: 'Avec email', value: casas.filter(c => c.mailCasa).length },
        { icon: 'phone',   color: 'text-purple-600 bg-purple-100', label: 'Avec téléphone', value: casas.filter(c => c.telCasa).length },
      ].map((s, i) => (
        <div key={i} className="col-span-12 sm:col-span-6 xl:col-span-3 intro-y">
          <div className="report-box zoom-in">
            <div className="box p-5">
              <div className="flex">
                <i data-feather={s.icon} className={`report-box__icon ${s.color}`}></i>
              </div>
              <div className="text-3xl font-bold leading-8 mt-6">{s.value}</div>
              <div className="text-base text-gray-500 mt-1">{s.label}</div>
            </div>
          </div>
        </div>
      ))}

      {/* Tableau */}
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
                  <th>Téléphone</th>
                  <th>Email</th>
                  <th>Adresse</th>
                  <th>Site web</th>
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
                    <td className="text-gray-600">{casa.telCasa || '—'}</td>
                    <td className="text-gray-600">{casa.mailCasa || '—'}</td>
                    <td className="text-gray-600 max-w-xs truncate">{casa.adresseCasa || '—'}</td>
                    <td className="text-gray-600">
                      {casa.steWeb
                        ? <a href={casa.steWeb} target="_blank" rel="noreferrer" className="text-theme-1 hover:underline truncate block max-w-xs">{casa.steWeb}</a>
                        : '—'}
                    </td>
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

      {/* Modal */}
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
