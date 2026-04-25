import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import ConfirmDialog from '../components/ConfirmDialog';
import apiService from '../services/api';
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
        apiService.getCasas(),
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
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black bg-opacity-40" onClick={() => setShowForm(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col intro-y">

            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-100 flex-none">
              <h3 className="text-lg font-medium text-gray-800">
                {editingRole ? 'Modifier le rôle' : 'Nouveau rôle'}
              </h3>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
              <div className="p-6 space-y-4 overflow-y-auto flex-1">
                {error && (
                  <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">{error}</div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Libellé du rôle <span className="text-theme-6">*</span>
                    </label>
                    <input
                      className="input"
                      value={form.libelleRole}
                      onChange={e => setForm(p => ({...p, libelleRole: e.target.value}))}
                      placeholder="ex: GESTIONNAIRE_STOCK"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">Entreprise (optionnel)</label>
                    <select
                      className="input"
                      value={form.casaId}
                      onChange={e => setForm(p => ({...p, casaId: e.target.value}))}
                    >
                      <option value="">Système (tous)</option>
                      {casas.map(c => (
                        <option key={c.id} value={c.id}>{c.intituleCasa || c.nom}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Permissions */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-medium text-gray-600">
                      Permissions ({form.permissions.length} sélectionnées)
                    </label>
                    <input
                      type="text"
                      className="input w-48 text-xs"
                      placeholder="Filtrer..."
                      value={searchPerm}
                      onChange={e => setSearchPerm(e.target.value)}
                    />
                  </div>
                  <div className="border border-gray-200 rounded-lg overflow-y-auto max-h-64 p-3 space-y-3">
                    {Object.entries(filteredGrouped).map(([module, perms]) => {
                      const allSelected = perms.every(p => form.permissions.some(pp => pp.id === p.id));
                      return (
                        <div key={module}>
                          <div className="flex items-center gap-2 mb-1">
                            <input
                              type="checkbox"
                              checked={allSelected}
                              onChange={() => toggleAllModule(perms)}
                              className="w-4 h-4 text-theme-1"
                            />
                            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{module}</span>
                          </div>
                          <div className="flex flex-wrap gap-2 pl-6">
                            {perms.map(p => (
                              <label key={p.id} className="flex items-center gap-1.5 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={form.permissions.some(pp => pp.id === p.id)}
                                  onChange={() => togglePerm(p)}
                                  className="w-3.5 h-3.5 text-theme-1"
                                />
                                <span className={`badge text-xs ${TYPE_COLORS[p.typePermission] || 'bg-gray-100 text-gray-600'}`}>
                                  {p.typePermission}
                                </span>
                              </label>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="flex justify-end gap-3 p-6 border-t border-gray-100 flex-none">
                <button type="button" onClick={() => setShowForm(false)} className="button border border-gray-300 text-gray-700 hover:bg-gray-50">
                  Annuler
                </button>
                <button type="submit" disabled={saving} className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 disabled:opacity-60">
                  {saving ? 'Enregistrement...' : (editingRole ? 'Mettre à jour' : 'Créer')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
