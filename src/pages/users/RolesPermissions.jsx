import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import ConfirmDialog from '../../components/ConfirmDialog';
import apiService from '../../services/api.js';
import { Edit2, Trash2, X, Plus, Shield } from 'lucide-react';

// Grouper les permissions par module (préfixe du codePermission)
function groupPermissions(permissions) {
  return permissions.reduce((acc, p) => {
    const module = p.codePermission.split('_').slice(0, -1).join('_') || p.codePermission;
    if (!acc[module]) acc[module] = [];
    acc[module].push(p);
    return acc;
  }, {});
}

const TYPE_COLORS = {
  CREATE: 'bg-green-100 text-green-700',
  READ:   'bg-blue-100 text-blue-700',
  UPDATE: 'bg-yellow-100 text-yellow-700',
  DELETE: 'bg-red-100 text-red-600',
};

const EMPTY_FORM = { libelleRole: '', casaId: '', permissions: [] };

export default function RolesPermissions() {
  const { hasPermission, isSuperAdmin } = useAuth();
  const toast = useToast();

  const [roles, setRoles]             = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [casas, setCasas]             = useState([]);
  const [loading, setLoading]         = useState(true);

  const [showForm, setShowForm]       = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [form, setForm]               = useState(EMPTY_FORM);
  const [saving, setSaving]           = useState(false);
  const [error, setError]             = useState('');
  const [confirm, setConfirm]         = useState({ open: false, item: null });

  const [selectedRole, setSelectedRole] = useState(null); // pour voir les permissions
  const [searchPerm, setSearchPerm]     = useState('');

  // ── Chargement ────────────────────────────────────────────────────────
  const loadData = async () => {
    setLoading(true);
    try {
      const [rolesData, permsData, casasData] = await Promise.all([
        apiService.getRoles(),
        apiService.getPermissions(),
        apiService.getCasaByUser(),
      ]);
      setRoles(rolesData || []);

      setPermissions(permsData || []);
      setCasas(casasData || []);
    } catch (e) {
      toast.error('Erreur lors du chargement des données');
    } finally {
      setLoading(false);
    }
  };
      console.log("roles:", roles);


  useEffect(() => { loadData(); }, []);
  useEffect(() => { if (window.feather) window.feather.replace(); });

  // ── Formulaire ────────────────────────────────────────────────────────
  const openCreate = () => {
    setEditingRole(null);
    setForm(EMPTY_FORM);
    setError('');
    setShowForm(true);
  };

  const openEdit = (role) => {
    setEditingRole(role);
    setForm({
      libelleRole: role.libelleRole,
      casaId: role.casaId || '',
      permissions: role.permissions || [],
    });
    setError('');
    setShowForm(true);
  };

  const togglePerm = (perm) => {
    setForm(prev => {
      const exists = prev.permissions.some(p => p.id === perm.id);
      return {
        ...prev,
        permissions: exists
          ? prev.permissions.filter(p => p.id !== perm.id)
          : [...prev.permissions, perm],
      };
    });
  };

  const toggleAllModule = (modulePerms) => {
    setForm(prev => {
      const allSelected = modulePerms.every(p => prev.permissions.some(pp => pp.id === p.id));
      if (allSelected) {
        return { ...prev, permissions: prev.permissions.filter(p => !modulePerms.some(mp => mp.id === p.id)) };
      } else {
        const toAdd = modulePerms.filter(p => !prev.permissions.some(pp => pp.id === p.id));
        return { ...prev, permissions: [...prev.permissions, ...toAdd] };
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.libelleRole.trim()) { setError('Le libellé est requis.'); return; }
    setSaving(true); setError('');
    try {
      const payload = {
        libelleRole: form.libelleRole.trim(),
        casaId: form.casaId ? Number(form.casaId) : null,
        permissions: form.permissions,
      };
      if (editingRole) {
        await apiService.updateRole(editingRole.id, payload);
        toast.success('Rôle mis à jour avec succès');
      } else {
        await apiService.createRole(payload);
        toast.success('Rôle créé avec succès');
      }
      setShowForm(false);
      await loadData();
    } catch (e) {
      setError(e.message || 'Erreur lors de la sauvegarde');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (role) => setConfirm({ open: true, item: role });

  const grouped = groupPermissions(permissions);
  const filteredGrouped = searchPerm
    ? Object.fromEntries(
        Object.entries(grouped).map(([mod, perms]) => [
          mod,
          perms.filter(p =>
            p.codePermission.toLowerCase().includes(searchPerm.toLowerCase()) ||
            p.description.toLowerCase().includes(searchPerm.toLowerCase())
          ),
        ]).filter(([, perms]) => perms.length > 0)
      )
    : grouped;

  const canWrite = hasPermission('ROLE_CREATE') || isSuperAdmin();

  return (
    <div className="grid grid-cols-12 gap-6">
      <ConfirmDialog
        isOpen={confirm.open}
        title="Supprimer le rôle"
        message={`Êtes-vous sûr de vouloir supprimer le rôle "${confirm.item?.libelleRole}" ? Cette action est irréversible.`}
        onConfirm={async () => {
          try {
            await apiService.deleteRole(confirm.item.id);
            toast.success(`Rôle "${confirm.item.libelleRole}" supprimé`);
            if (selectedRole?.id === confirm.item.id) setSelectedRole(null);
            await loadData();
          } catch (e) {
            toast.error(e.message || 'Erreur lors de la suppression');
          } finally {
            setConfirm({ open: false, item: null });
          }
        }}
        onCancel={() => setConfirm({ open: false, item: null })}
      />

      {/* Header */}
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Rôles &amp; Permissions</h2>
          {canWrite && (
            <button onClick={openCreate} className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto">
              <Plus className="w-4 h-4 mr-2" /> Nouveau rôle
            </button>
          )}
        </div>
      </div>

      {/* Liste des rôles */}
      <div className="col-span-12 lg:col-span-5 intro-y">
        <div className="box overflow-hidden">
          <div className="p-5 border-b border-gray-100">
            <h3 className="font-medium text-gray-700">Rôles ({roles.length})</h3>
          </div>
          {loading ? (
            <div className="flex justify-center py-10">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-theme-1"></div>
            </div>
          ) : (
            <ul className="divide-y divide-gray-50">
              {roles.map(role => (
                <li
                  key={role.id}
                  className={`flex items-center px-5 py-3 cursor-pointer hover:bg-gray-50 transition-colors ${selectedRole?.id === role.id ? 'bg-theme-36' : ''}`}
                  onClick={() => setSelectedRole(role)}
                >
                  <div className="w-9 h-9 rounded-full bg-theme-1 flex items-center justify-center text-white flex-none mr-3">
                    <Shield className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-800 truncate">{role.libelleRole}</p>
                    <p className="text-xs text-gray-400">
                      {role.permissions?.length || 0} permission(s)
                      {role.casaId ? ` · Casa #${role.casaId}` : ' · Système'}
                    </p>
                  </div>
                  <div className="flex gap-2 ml-2">
                    {(hasPermission('ROLE_UPDATE') || isSuperAdmin()) && (
                      <button
                        onClick={e => { e.stopPropagation(); openEdit(role); }}
                        className="text-theme-1 hover:text-theme-2 p-1"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                    )}
                    {(hasPermission('ROLE_DELETE') || isSuperAdmin()) && (
                      <button
                        onClick={e => { e.stopPropagation(); handleDelete(role); }}
                        className="text-red-400 hover:text-red-600 p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </li>
              ))}
              {roles.length === 0 && (
                <li className="text-center py-10 text-gray-400">Aucun rôle</li>
              )}
            </ul>
          )}
        </div>
      </div>

      {/* Détail permissions du rôle sélectionné */}
      <div className="col-span-12 lg:col-span-7 intro-y">
        <div className="box overflow-hidden h-full">
          {selectedRole ? (
            <>
              <div className="p-5 border-b border-gray-100 flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-theme-1 flex items-center justify-center text-white flex-none">
                  <Shield className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-800">{selectedRole.libelleRole}</h3>
                  <p className="text-xs text-gray-400">{selectedRole.permissions?.length || 0} permissions assignées</p>
                </div>
              </div>
              <div className="p-5 overflow-y-auto max-h-96">
                {Object.entries(groupPermissions(selectedRole.permissions || [])).map(([module, perms]) => (
                  <div key={module} className="mb-4">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">{module}</p>
                    <div className="flex flex-wrap gap-2">
                      {perms.map(p => (
                        <span key={p.id} className={`badge text-xs ${TYPE_COLORS[p.typePermission] || 'bg-gray-100 text-gray-600'}`}>
                          {p.typePermission}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
                {(!selectedRole.permissions || selectedRole.permissions.length === 0) && (
                  <p className="text-gray-400 text-sm">Aucune permission assignée.</p>
                )}
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-48 text-gray-400">
              <Shield className="w-10 h-10 mb-3 opacity-30" />
              <p className="text-sm">Sélectionnez un rôle pour voir ses permissions</p>
            </div>
          )}
        </div>
      </div>

      {/* Modal formulaire */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black bg-opacity-50 backdrop-blur-sm" onClick={() => setShowForm(false)} />
          <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col animate-fadeIn">

            {/* Header */}
            <div className="flex items-center gap-4 px-6 py-5 border-b border-gray-100 bg-gradient-to-r from-theme-1/5 to-transparent flex-none">
              <div className="w-10 h-10 rounded-lg bg-theme-1 flex items-center justify-center text-white shadow-sm">
                <Shield className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-800">
                  {editingRole ? 'Modifier le rôle' : 'Nouveau rôle'}
                </h3>
                <p className="text-xs text-gray-400">
                  {editingRole ? 'Modifiez les informations et permissions du rôle' : 'Créez un nouveau rôle et assignez-lui des permissions'}
                </p>
              </div>
              <button onClick={() => setShowForm(false)} className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
              <div className="p-6 space-y-5 overflow-y-auto flex-1">
                {error && (
                  <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
                    <div className="w-2 h-2 rounded-full bg-red-500 flex-none"></div>
                    {error}
                  </div>
                )}

                {/* Infos générales */}
                <div className="bg-gray-50 rounded-lg p-4 space-y-4">
                  <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                    <span className="w-1 h-4 bg-theme-1 rounded-full"></span>
                    Informations générales
                  </h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-600 mb-1.5">
                        Libellé du rôle <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <Shield className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          className="input pl-10 focus:border-theme-1 focus:ring-1 focus:ring-theme-1/20 transition-all"
                          value={form.libelleRole}
                          onChange={e => setForm(p => ({...p, libelleRole: e.target.value}))}
                          placeholder="ex: GESTIONNAIRE_STOCK"
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-600 mb-1.5">Entreprise (optionnel)</label>
                      <div className="relative">
                        <select
                          className="input focus:border-theme-1 focus:ring-1 focus:ring-theme-1/20 transition-all appearance-none"
                          value={form.casaId}
                          onChange={e => setForm(p => ({...p, casaId: e.target.value}))}
                        >
                          <option value="">Système (tous)</option>
{Array.isArray(casas) && casas.map(c => (
  <option key={c.id} value={c.id}>{c.intituleCasa || c.nom}</option>
))}
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Permissions */}
                <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                      <span className="w-1 h-4 bg-theme-1 rounded-full"></span>
                      Permissions
                    </h4>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-medium text-gray-500 bg-white border border-gray-200 rounded-lg px-3 py-1">
                        {form.permissions.length} sélectionnée{form.permissions.length !== 1 ? 's' : ''}
                      </span>
                      <div className="relative">
                        <input
                          type="text"
                          className="input w-44 text-xs pl-8 focus:border-theme-1 focus:ring-1 focus:ring-theme-1/20 transition-all"
                          placeholder="Filtrer les permissions..."
                          value={searchPerm}
                          onChange={e => setSearchPerm(e.target.value)}
                        />
                        <svg className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white border border-gray-200 rounded-lg overflow-y-auto max-h-64 divide-y divide-gray-100">
                    {Object.entries(filteredGrouped).map(([module, perms]) => {
                      const allSelected = perms.every(p => form.permissions.some(pp => pp.id === p.id));
                      const someSelected = perms.some(p => form.permissions.some(pp => pp.id === p.id));
                      return (
                        <div key={module} className="px-4 py-3 hover:bg-gray-50/50 transition-colors">
                          <div className="flex items-center gap-3 mb-2">
                            <button
                              type="button"
                              onClick={() => toggleAllModule(perms)}
                              className={`w-5 h-5 rounded flex items-center justify-center border-2 transition-all ${
                                allSelected
                                  ? 'bg-theme-1 border-theme-1 text-white'
                                  : someSelected
                                    ? 'border-theme-1/50 bg-theme-1/10'
                                    : 'border-gray-300 hover:border-theme-1'
                              }`}
                            >
                              {allSelected && (
                                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                </svg>
                              )}
                              {someSelected && !allSelected && (
                                <span className="w-2 h-0.5 bg-theme-1 rounded"></span>
                              )}
                            </button>
                            <span className="text-xs font-semibold text-gray-600 uppercase tracking-wider">{module}</span>
                            <span className="text-[10px] text-gray-400">({perms.length})</span>
                          </div>
                          <div className="flex flex-wrap gap-1.5 pl-7">
                            {perms.map(p => {
                              const selected = form.permissions.some(pp => pp.id === p.id);
                              return (
                                <button
                                  type="button"
                                  key={p.id}
                                  onClick={() => togglePerm(p)}
                                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border transition-all ${
                                    selected
                                      ? 'bg-theme-1/10 border-theme-1/30 text-theme-1 shadow-sm'
                                      : 'bg-white border-gray-200 text-gray-500 hover:border-gray-300 hover:bg-gray-50'
                                  }`}
                                >
                                  {selected && (
                                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                    </svg>
                                  )}
                                  {p.typePermission}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                    {Object.keys(filteredGrouped).length === 0 && (
                      <div className="flex flex-col items-center justify-center py-10 text-gray-400">
                        <svg className="w-8 h-8 mb-2 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                        <p className="text-sm">Aucune permission trouvée</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 bg-gray-50/50 flex-none">
                <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors">
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2 text-sm font-medium text-white bg-theme-1 hover:bg-theme-2 rounded-lg shadow-sm transition-all disabled:opacity-60 disabled:cursor-not-allowed inline-flex items-center gap-2"
                >
                  {saving ? (
                    <>
                      <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Enregistrement...
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                      {editingRole ? 'Mettre à jour' : 'Créer le rôle'}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
