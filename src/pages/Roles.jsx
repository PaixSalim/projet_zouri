import React, { useState, useEffect } from 'react';
import Table from '../components/Table';
import Form from '../components/Form';
import ProtectedRoute from '../components/ProtectedRoute';
import apiService from '../services/api';
import { useAuth } from '../contexts/AuthContext';

const Roles = () => {
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [showPermissionModal, setShowPermissionModal] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [selectedRole, setSelectedRole] = useState(null);
  const { isSuperAdmin, getUserCasa } = useAuth();

  // Charger les rôles
  const loadRoles = async () => {
    setLoading(true);
    try {
      const data = await apiService.getRoles();
      // Filtrer les rôles selon le type d'utilisateur
      const filteredRoles = isSuperAdmin()
        ? data
        : data.filter(r => r.casa?.id === getUserCasa()?.id);
      setRoles(filteredRoles);
    } catch (error) {
      console.error('Erreur lors du chargement des rôles:', error);
    } finally {
      setLoading(false);
    }
  };

  // Charger les permissions
  const loadPermissions = async () => {
    try {
      const data = await apiService.getPermissions();
      setPermissions(data);
    } catch (error) {
      console.error('Erreur lors du chargement des permissions:', error);
    }
  };

  useEffect(() => {
    loadRoles();
    loadPermissions();
  }, []);

  // Configuration des colonnes du tableau
  const columns = [
    {
      key: 'id',
      title: 'ID',
      width: '80px',
    },
    {
      key: 'libelleRole',
      title: 'Nom du rôle',
      width: '200px',
    },
    {
      key: 'permissions',
      title: 'Permissions',
      width: '400px',
      render: (value) => {
        if (!value || value.length === 0) return '-';
        return (
          <div className="flex flex-wrap gap-1">
            {value.slice(0, 3).map(permission => (
              <span
                key={permission.id}
                className="px-2 py-1 text-xs bg-theme-2 text-theme-7 rounded"
              >
                {permission.codePermission}
              </span>
            ))}
            {value.length > 3 && (
              <span className="px-2 py-1 text-xs bg-theme-8 text-theme-13 rounded">
                +{value.length - 3}
              </span>
            )}
          </div>
        );
      },
    },
    {
      key: 'casa',
      title: 'Maison',
      width: '120px',
      render: (value) => value?.nom || 'Global',
    },
    {
      key: 'createdAt',
      title: 'Date création',
      type: 'datetime',
      width: '150px',
    },
  ];

  // Configuration des champs du formulaire
  const formFields = [
    {
      name: 'libelleRole',
      label: 'Nom du rôle',
      type: 'text',
      required: true,
      placeholder: 'Entrez le nom du rôle',
      validate: (value) => {
        if (!/^[a-zA-Z0-9_\s]{3,50}$/.test(value)) {
          return 'Le nom du rôle doit contenir 3-50 caractères alphanumériques';
        }
        return null;
      },
    },
    {
      name: 'casaId',
      label: 'Maison',
      type: 'select',
      required: false,
      helper: 'Laissez vide pour un rôle global (Super Admin uniquement)',
      options: [
        { value: '', label: 'Global' },
        // Les maisons seront chargées dynamiquement
      ],
    },
  ];

  // Gestionnaires d'événements
  const handleCreate = () => {
    setEditingRole(null);
    setShowForm(true);
  };

  const handleEdit = (role) => {
    setEditingRole(role);
    setShowForm(true);
  };

  const handleDelete = async (role) => {
    if (window.confirm(`Êtes-vous sûr de vouloir supprimer le rôle "${role.libelleRole}" ?`)) {
      try {
        await apiService.deleteRole(role.id);
        loadRoles();
      } catch (error) {
        console.error('Erreur lors de la suppression:', error);
        alert('Erreur lors de la suppression du rôle');
      }
    }
  };

  const handleManagePermissions = (role) => {
    setSelectedRole(role);
    setShowPermissionModal(true);
  };

  const handleFormSubmit = async (formData) => {
    try {
      // Préparer les données
      const submitData = {
        ...formData,
        casa: formData.casaId ? { id: formData.casaId } : null,
      };

      if (editingRole) {
        await apiService.updateRole(editingRole.id, submitData);
      } else {
        await apiService.createRole(submitData);
      }
      setShowForm(false);
      setEditingRole(null);
      loadRoles();
    } catch (error) {
      console.error('Erreur lors de l\'enregistrement:', error);
      alert('Erreur lors de l\'enregistrement du rôle');
    }
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingRole(null);
  };

  const handlePermissionToggle = async (permissionId, isChecked) => {
    if (!selectedRole) return;

    try {
      if (isChecked) {
        await apiService.assignPermissionToRole(selectedRole.id, permissionId);
      } else {
        await apiService.removePermissionFromRole(selectedRole.id, permissionId);
      }
      // Recharger les rôles pour mettre à jour l'affichage
      loadRoles();
      // Recharger le rôle sélectionné pour mettre à jour le modal
      const updatedRole = await apiService.getRoleById(selectedRole.id);
      setSelectedRole(updatedRole);
    } catch (error) {
      console.error('Erreur lors de la mise à jour des permissions:', error);
      alert('Erreur lors de la mise à jour des permissions');
    }
  };

  // Grouper les permissions par type
  const groupedPermissions = permissions.reduce((groups, permission) => {
    const resource = permission.codePermission.split('_')[0];
    if (!groups[resource]) {
      groups[resource] = [];
    }
    groups[resource].push(permission);
    return groups;
  }, {});

  // Initialisation des icônes Feather
  useEffect(() => {
    if (window.feather) {
      window.feather.replace();
    }
  }, [showForm, showPermissionModal, roles]);

  return (
    <ProtectedRoute requiredPermission="ROLE_READ">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-medium text-theme-7">Gestion des Rôles</h2>
          <ProtectedRoute requiredPermission="ROLE_CREATE">
            <button
              onClick={handleCreate}
              className="bg-theme-1 text-white px-4 py-2 rounded-lg hover:bg-theme-3 transition-colors flex items-center"
            >
              <i data-feather="plus" className="w-4 h-4 mr-2"></i>
              Nouveau Rôle
            </button>
          </ProtectedRoute>
        </div>

        {/* Formulaire */}
        {showForm && (
          <div className="mb-6">
            <Form
              title={editingRole ? 'Modifier le rôle' : 'Ajouter un rôle'}
              fields={formFields}
              initialData={editingRole || {}}
              onSubmit={handleFormSubmit}
              onCancel={handleFormCancel}
              submitText={editingRole ? 'Mettre à jour' : 'Ajouter'}
            />
          </div>
        )}

        {/* Tableau */}
        <Table
          data={roles}
          columns={columns}
          loading={loading}
          title="Liste des rôles"
          onEdit={hasPermission => hasPermission('ROLE_UPDATE') ? handleEdit : null}
          onDelete={hasPermission => hasPermission('ROLE_DELETE') ? handleDelete : null}
          searchable={true}
          searchPlaceholder="Rechercher un rôle..."
          emptyMessage="Aucun rôle trouvé"
          pagination={true}
          pageSize={15}
          customActions={(role) => (
            <ProtectedRoute requiredPermission="ROLE_UPDATE">
              <button
                onClick={() => handleManagePermissions(role)}
                className="p-1 text-theme-1 hover:text-theme-3"
                title="Gérer les permissions"
              >
                <i data-feather="settings" className="w-4 h-4"></i>
              </button>
            </ProtectedRoute>
          )}
        />

        {/* Modal de gestion des permissions */}
        {showPermissionModal && selectedRole && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[80vh] overflow-y-auto">
              <div className="p-6 border-b border-theme-8">
                <h3 className="text-xl font-medium text-theme-7">
                  Gérer les permissions - {selectedRole.libelleRole}
                </h3>
              </div>
              
              <div className="p-6">
                {Object.entries(groupedPermissions).map(([resource, resourcePermissions]) => (
                  <div key={resource} className="mb-6">
                    <h4 className="text-lg font-medium text-theme-7 mb-3 capitalize">
                      {resource}
                    </h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {resourcePermissions.map(permission => {
                        const isChecked = selectedRole.permissions?.some(p => p.id === permission.id);
                        return (
                          <label
                            key={permission.id}
                            className="flex items-center p-3 border border-theme-8 rounded-lg hover:bg-theme-2 cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={(e) => handlePermissionToggle(permission.id, e.target.checked)}
                              className="w-4 h-4 text-theme-1 border-theme-8 rounded focus:ring-theme-1 mr-3"
                            />
                            <div>
                              <div className="text-sm font-medium text-theme-7">
                                {permission.codePermission}
                              </div>
                              <div className="text-xs text-theme-13">
                                {permission.description}
                              </div>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="p-6 border-t border-theme-8 flex justify-end">
                <button
                  onClick={() => setShowPermissionModal(false)}
                  className="px-4 py-2 bg-theme-1 text-white rounded-lg hover:bg-theme-3"
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
};

export default Roles;
