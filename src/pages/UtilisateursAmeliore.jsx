import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import ConfirmDialog from '../components/ConfirmDialog';
import apiService from '../services/api';
import { UserPlus, Edit2, Trash2, X, Shield, Users, CheckCircle, UserCheck } from 'lucide-react';

const EMPTY_FORM = {
  nom: '', username: '', email: '', password: '',
  tel: '', superAdmin: false, actif: true,
  casa: null, roles: [],
};

export default function Utilisateurs() {
  const { hasPermission, isSuperAdmin } = useAuth();
  const toast = useToast();

  const [users, setUsers]       = useState([]);
  const [roles, setRoles]       = useState([]);
  const [casas, setCasas]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [filterActif, setFilterActif] = useState('');

  const [showForm, setShowForm]       = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm]               = useState(EMPTY_FORM);
  const [saving, setSaving]           = useState(false);
  const [error, setError]             = useState('');
  const [confirm, setConfirm]         = useState({ open: false, item: null });

  // ── Chargement ────────────────────────────────────────────────────────
  const loadData = async () => {
    setLoading(true);
    try {
      const [usersData, rolesData, casasData] = await Promise.all([
        apiService.getUsers(),
        apiService.getRoles(),
        apiService.getCasas(),
      ]);
      setUsers(usersData || []);
      setRoles(rolesData || []);
      setCasas(casasData || []);
    } catch (e) {
      toast.error('Erreur lors du chargement des données');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  useEffect(() => {
    if (window.feather) window.feather.replace();
  });

  // ── Filtrage ──────────────────────────────────────────────────────────
  const filtered = users.filter(u => {
    const matchSearch = !search ||
      u.nom?.toLowerCase().includes(search.toLowerCase()) ||
      u.username?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase());
    const matchActif = filterActif === '' ? true :
      filterActif === 'actif' ? u.actif : !u.actif;
    return matchSearch && matchActif;
  });

  // ── Ouvrir formulaire ─────────────────────────────────────────────────
  const openCreate = () => {
    setEditingUser(null);
    setForm(EMPTY_FORM);
    setError('');
    setShowForm(true);
  };

  const openEdit = (user) => {
    setEditingUser(user);
    setForm({
      nom: user.nom || '',
      username: user.username || '',
      email: user.email || '',
      password: '',
      tel: user.tel || '',
      superAdmin: user.superAdmin || false,
      actif: user.actif ?? true,
      casa: user.casa || null,
      roles: user.roles || [],
    });
    setError('');
    setShowForm(true);
  };

  // ── Soumission ────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        nom: form.nom,
        username: form.username,
        email: form.email,
        tel: form.tel,
        superAdmin: form.superAdmin,
        actif: form.actif,
        casa: form.superAdmin ? null : (form.casa || null),
        // Envoyer les rôles avec id ET libelleRole pour que le backend les reconnaisse
        roles: form.roles.map(r => ({ id: r.id, libelleRole: r.libelleRole })),
      };
      if (form.password && form.password.trim()) {
        payload.password = form.password;
      }

      if (editingUser) {
        await apiService.updateUser(editingUser.id, payload);
        toast.success('Utilisateur mis à jour avec succès');
      } else {
        await apiService.createUser(payload);
        toast.success('Utilisateur créé avec succès');
      }
      setShowForm(false);
      await loadData();
    } catch (e) {
      setError(e.message || 'Erreur lors de la sauvegarde');
    } finally {
      setSaving(false);
    }
  };

  // ── Suppression ───────────────────────────────────────────────────────
  const handleDelete = (user) => setConfirm({ open: true, item: user });

  // ── Toggle rôle dans le formulaire ────────────────────────────────────
  const toggleRole = (role) => {
    setForm(prev => {
      const exists = prev.roles.some(r => r.id === role.id);
      return {
        ...prev,
        roles: exists
          ? prev.roles.filter(r => r.id !== role.id)
          : [...prev.roles, { id: role.id, libelleRole: role.libelleRole }],
      };
    });
  };

  // ── Stats ─────────────────────────────────────────────────────────────
  const stats = [
    { label: 'Total',        value: users.length,                        icon: 'users',         color: 'text-theme-1 bg-theme-36' },
    { label: 'Actifs',       value: users.filter(u => u.actif).length,   icon: 'check-circle',  color: 'text-theme-9 bg-theme-18' },
    { label: 'Super Admins', value: users.filter(u => u.superAdmin).length, icon: 'shield',     color: 'text-purple-600 bg-purple-100' },
    { label: 'Admins Casa',  value: users.filter(u => !u.superAdmin).length, icon: 'user',      color: 'text-theme-11 bg-theme-14' },
  ];

  if (!hasPermission('USER_READ') && !isSuperAdmin()) {
    return (
      <div className="col-span-12 flex items-center justify-center h-64">
        <div className="text-center">
          <i data-feather="lock" className="w-12 h-12 mx-auto text-gray-300 mb-3"></i>
          <p className="text-gray-500">Accès non autorisé.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-12 gap-6">
      <ConfirmDialog
        isOpen={confirm.open}
        title="Supprimer l'utilisateur"
        message={`Êtes-vous sûr de vouloir supprimer "${confirm.item?.nom}" ? Cette action est irréversible.`}
        onConfirm={async () => {
          try {
            await apiService.deleteUser(confirm.item.id);
            toast.success(`Utilisateur "${confirm.item.nom}" supprimé`);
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
          <h2 className="text-lg font-medium truncate mr-5">Gestion des Utilisateurs</h2>
          <div className="ml-auto flex gap-2">
            {(hasPermission('USER_CREATE') || isSuperAdmin()) && (
              <button onClick={openCreate} className="button text-white bg-theme-1 shadow-md hover:bg-theme-2">
                <i data-feather="user-plus" className="w-4 h-4 mr-2"></i>
                Nouvel utilisateur
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Stats */}
      {stats.map((s, i) => (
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

          {/* Toolbar */}
          <div className="flex flex-wrap items-center gap-3 p-5 border-b border-gray-100">
            <h3 className="font-medium text-gray-700 mr-auto">Liste des utilisateurs</h3>
            <input
              type="text"
              className="input w-48"
              placeholder="Rechercher..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <select className="input w-36" value={filterActif} onChange={e => setFilterActif(e.target.value)}>
              <option value="">Tous</option>
              <option value="actif">Actifs</option>
              <option value="inactif">Inactifs</option>
            </select>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="table table-report w-full">
              <thead>
                <tr>
                  <th>Utilisateur</th>
                  <th>Username</th>
                  <th>Téléphone</th>
                  <th>Entreprise</th>
                  <th>Rôles</th>
                  <th className="text-center">Type</th>
                  <th className="text-center">Statut</th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={8} className="text-center py-10">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-theme-1 mx-auto"></div>
                  </td></tr>
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={8} className="text-center py-10 text-gray-400">Aucun utilisateur trouvé</td></tr>
                ) : filtered.map(user => (
                  <tr key={user.id} className="intro-x">
                    <td>
                      <div className="flex items-center">
                        <div className="w-9 h-9 rounded-full bg-theme-1 flex items-center justify-center text-white text-sm font-bold mr-3 flex-none">
                          {user.nom?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <span className="font-medium text-gray-800 block">{user.nom}</span>
                          <span className="text-xs text-gray-400">{user.email}</span>
                        </div>
                      </div>
                    </td>
                    <td className="text-gray-600">{user.username}</td>
                    <td className="text-gray-600">{user.tel || '—'}</td>
                    <td className="text-gray-600">{user.casa?.intituleCasa || user.casa?.nom || <span className="text-gray-400">Système</span>}</td>
                    <td>
                      <div className="flex flex-wrap gap-1">
                        {(user.roles || []).map(r => (
                          <span key={r.id} className="badge bg-theme-36 text-theme-1 text-xs">
                            {r.libelleRole}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="text-center">
                      <span className={`badge ${user.superAdmin ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                        {user.superAdmin ? 'Super Admin' : 'Admin Casa'}
                      </span>
                    </td>
                    <td className="text-center">
                      <span className={`badge ${user.actif ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                        {user.actif ? 'Actif' : 'Inactif'}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center justify-center gap-3">
                        {(hasPermission('USER_UPDATE') || isSuperAdmin()) && (
                          <button onClick={() => openEdit(user)} className="button button--sm text-theme-1 border border-theme-1 hover:bg-theme-1 hover:text-white">
                            <Edit2 className="w-3.5 h-3.5 mr-1" /> Modifier
                          </button>
                        )}
                        {(hasPermission('USER_DELETE') || isSuperAdmin()) && (
                          <button onClick={() => handleDelete(user)} className="button button--sm text-red-500 border border-red-400 hover:bg-red-500 hover:text-white">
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

      {/* Modal Formulaire */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black bg-opacity-40" onClick={() => setShowForm(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto intro-y">

            {/* Header modal */}
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h3 className="text-lg font-medium text-gray-800">
                {editingUser ? 'Modifier l\'utilisateur' : 'Nouvel utilisateur'}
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
                  <label className="block text-sm font-medium text-gray-600 mb-1">Nom complet <span className="text-theme-6">*</span></label>
                  <input className="input" value={form.nom} onChange={e => setForm(p => ({...p, nom: e.target.value}))} required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Nom d'utilisateur <span className="text-theme-6">*</span></label>
                  <input className="input" value={form.username} onChange={e => setForm(p => ({...p, username: e.target.value}))} required />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Email <span className="text-theme-6">*</span></label>
                <input type="email" className="input" value={form.email} onChange={e => setForm(p => ({...p, email: e.target.value}))} required />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Mot de passe {!editingUser && <span className="text-theme-6">*</span>}
                  </label>
                  <input
                    type="password" className="input"
                    value={form.password}
                    onChange={e => setForm(p => ({...p, password: e.target.value}))}
                    required={!editingUser}
                    placeholder={editingUser ? 'Laisser vide = inchangé' : ''}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Téléphone</label>
                  <input className="input" value={form.tel} onChange={e => setForm(p => ({...p, tel: e.target.value}))} />
                </div>
              </div>

              {/* Type utilisateur */}
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-2">Type</label>
                <div className="flex gap-4">
                  {[{val: false, label: 'Admin Casa'}, {val: true, label: 'Super Admin'}].map(opt => (
                    <label key={String(opt.val)} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio" name="superAdmin"
                        checked={form.superAdmin === opt.val}
                        onChange={() => setForm(p => ({...p, superAdmin: opt.val, casa: opt.val ? null : p.casa}))}
                      />
                      <span className="text-sm text-gray-700">{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Entreprise — seulement si pas superAdmin */}
              {!form.superAdmin && (
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Entreprise <span className="text-theme-6">*</span></label>
                  <select
                    className="input"
                    value={form.casa?.id || ''}
                    onChange={e => {
                      const casa = casas.find(c => c.id === Number(e.target.value));
                      setForm(p => ({...p, casa: casa || null}));
                    }}
                    required={!form.superAdmin}
                  >
                    <option value="">Sélectionner une entreprise...</option>
                    {casas.map(c => (
                      <option key={c.id} value={c.id}>{c.intituleCasa || c.nom}</option>
                    ))}
                  </select>
                </div>
              )}

              {/* Rôles */}
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-2">Rôles</label>
                <div className="space-y-2 max-h-36 overflow-y-auto border border-gray-200 rounded-lg p-3">
                  {roles.map(role => (
                    <label key={role.id} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.roles.some(r => r.id === role.id)}
                        onChange={() => toggleRole(role)}
                        className="w-4 h-4 text-theme-1"
                      />
                      <span className="text-sm text-gray-700">{role.libelleRole}</span>
                      {role.casaId && <span className="text-xs text-gray-400">(Casa #{role.casaId})</span>}
                    </label>
                  ))}
                </div>
              </div>

              {/* Statut */}
              <div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.actif}
                    onChange={e => setForm(p => ({...p, actif: e.target.checked}))}
                    className="w-4 h-4 text-theme-1"
                  />
                  <span className="text-sm font-medium text-gray-600">Compte actif</span>
                </label>
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="button border border-gray-300 text-gray-700 hover:bg-gray-50">
                  Annuler
                </button>
                <button type="submit" disabled={saving} className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 disabled:opacity-60">
                  {saving ? 'Enregistrement...' : (editingUser ? 'Mettre à jour' : 'Créer')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
