import React, { useState, useEffect } from 'react';

const Utilisateurs = () => {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [maisons, setMaisons] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const { user: currentUser, isSuperAdmin, getUserCasa } = useAuth();

  // Charger les utilisateurs
  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await apiService.getUsers();
      // Filtrer selon le type d'utilisateur
      const filteredUsers = isSuperAdmin() 
        ? data 
        : data.filter(u => u.casa?.id === getUserCasa()?.id);
      setUsers(filteredUsers);
    } catch (error) {
      console.error('Erreur lors du chargement des utilisateurs:', error);
    } finally {
      setLoading(false);
    }
  };

  // Charger les rôles
  const loadRoles = async () => {
    try {
      const data = await apiService.getRoles();
      // Filtrer les rôles selon le type d'utilisateur
      const filteredRoles = isSuperAdmin()
        ? data
        : data.filter(r => r.casa?.id === getUserCasa()?.id);
      setRoles(filteredRoles);
    } catch (error) {
      console.error('Erreur lors du chargement des rôles:', error);
    }
  };

  // Charger les maisons
  const loadMaisons = async () => {
    try {
      const data = await apiService.getMaisons();
      setMaisons(Array.isArray(data) ? data : (data?.content || []));
    } catch (error) {
      console.error('Erreur lors du chargement des maisons:', error);
    }
  };

  useEffect(() => {
    loadUsers();
    loadRoles();
    if (isSuperAdmin()) {
      loadMaisons();
    }
  }, []);

  // Configuration des colonnes du tableau
  const columns = [
    {
      key: 'id',
      title: 'ID',
      width: '80px',
    },
    {
      key: 'nom',
      title: 'Nom',
      width: '150px',
    },
    {
      key: 'username',
      title: 'Nom d\'utilisateur',
      width: '150px',
    },
    {
      key: 'email',
      title: 'Email',
      width: '200px',
    },
    {
      key: 'tel',
      title: 'Téléphone',
      width: '120px',
    },
    {
      key: 'superAdmin',
      title: 'Type',
      width: '120px',
      render: (value) => (
        <span className={`px-2 py-1 text-xs rounded-full ${
          value ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'
        }`}>
          {value ? 'Super Admin' : 'Admin Casa'}
        </span>
      ),
    },
    {
      key: 'actif',
      title: 'Statut',
      width: '100px',
      render: (value) => (
        <span className={`px-2 py-1 text-xs rounded-full ${
          value ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
        }`}>
          {value ? 'Actif' : 'Inactif'}
        </span>
      ),
    },
    {
      key: 'roles',
      title: 'Rôles',
      width: '200px',
      render: (value) => {
        if (!value || value.length === 0) return '-';
        return value.map(role => role.libelleRole).join(', ');
      },
    },
    {
      key: 'casa',
      title: 'Maison',
      width: '120px',
      render: (value) => value?.intituleCasa || value?.nom || '-',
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
      name: 'nom',
      label: 'Nom',
      type: 'text',
      required: true,
      placeholder: 'Entrez le nom',
    },
    {
      name: 'username',
      label: 'Nom d\'utilisateur',
      type: 'text',
      required: true,
      placeholder: 'Entrez le nom d\'utilisateur',
      validate: (value) => {
        if (!/^[a-zA-Z0-9_]{3,20}$/.test(value)) {
          return 'Le nom d\'utilisateur doit contenir 3-20 caractères alphanumériques';
        }
        return null;
      },
    },
    {
      name: 'email',
      label: 'Email',
      type: 'email',
      required: true,
      placeholder: 'Entrez l\'adresse email',
      validate: (value) => {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          return 'Email invalide';
        }
        return null;
      },
    },
    {
      name: 'tel',
      label: 'Téléphone',
      type: 'tel',
      required: true,
      placeholder: 'Entrez le numéro de téléphone',
      validate: (value) => {
        if (!/^[+]?[\d\s\-\(\)]+$/.test(value)) {
          return 'Numéro de téléphone invalide';
        }
        if (value.length < 8) {
          return 'Le numéro doit contenir au moins 8 chiffres';
        }
        return null;
      },
    },
    {
      name: 'password',
      label: 'Mot de passe',
      type: 'password',
      required: !editingUser,
      placeholder: editingUser ? 'Laisser vide pour ne pas modifier' : 'Entrez le mot de passe',
      validate: (value) => {
        if (!editingUser && !value) {
          return 'Le mot de passe est requis';
        }
        if (value && value.length < 6) {
          return 'Le mot de passe doit contenir au moins 6 caractères';
        }
        return null;
      },
    },
    {
      name: 'superAdmin',
      label: 'Type d\'utilisateur',
      type: 'select',
      required: true,
      disabled: !isSuperAdmin(), // Seul le superAdmin peut créer d'autres superAdmins
      options: isSuperAdmin() ? [
        { value: false, label: 'Admin Casa' },
        { value: true, label: 'Super Admin' },
      ] : [
        { value: false, label: 'Admin Casa' },
      ],
    },
    {
      name: 'actif',
      label: 'Statut',
      type: 'select',
      required: true,
      options: [
        { value: true, label: 'Actif' },
        { value: false, label: 'Inactif' },
      ],
    },
    {
      name: 'casaId',
      label: 'Entreprise',
      type: 'select',
      required: false,
      disabled: !isSuperAdmin(),
      options: isSuperAdmin()
        ? [
            { value: '', label: 'Aucune (Super Admin)' },
            ...maisons.map(maison => ({
              value: maison.id,
              label: maison.intituleCasa || maison.nom || maison.codeCasa
            }))
          ]
        : getUserCasa()
            ? [{ value: getUserCasa().id, label: getUserCasa().intituleCasa || getUserCasa().nom || 'Mon entreprise' }]
            : [{ value: '', label: 'Aucune' }],
    },
    {
      name: 'roleIds',
      label: 'Rôles',
      type: 'checkbox',
      options: roles.map(role => ({
        value: role.id,
        label: role.libelleRole
      })),
    },
  ];

  // Gestionnaires d'événements
  const handleCreate = () => {
    setEditingUser(null);
    setShowForm(true);
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setShowForm(true);
  };

  // Valeurs initiales du formulaire
  const getInitialData = () => {
    if (editingUser) {
      return {
        ...editingUser,
        casaId: editingUser.casa?.id || '',
        roleIds: editingUser.roles?.map(r => r.id) || [],
      };
    }
    const defaults = { actif: true, casaId: '', roleIds: [] };
    if (!isSuperAdmin() && getUserCasa()) {
      defaults.casaId = getUserCasa().id;
    }
    return defaults;
  };

  const handleDelete = async (user) => {
    if (window.confirm(`Êtes-vous sûr de vouloir supprimer l'utilisateur "${user.username}" ?`)) {
      try {
        await apiService.deleteUser(user.id);
        loadUsers();
      } catch (error) {
        console.error('Erreur lors de la suppression:', error);
        alert('Erreur lors de la suppression de l\'utilisateur');
      }
    }
  };

  const handleToggleStatus = async (user) => {
    try {
      await apiService.toggleUserStatus(user.id);
      loadUsers();
    } catch (error) {
      console.error('Erreur lors du changement de statut:', error);
      alert('Erreur lors du changement de statut');
    }
  };

  const handleManageRoles = (user) => {
    setSelectedUser(user);
    setShowRoleModal(true);
  };

  const handleFormSubmit = async (formData) => {
    try {
      // Déterminer la casa à associer
      let casaId = formData.casaId;
      if (!casaId && !isSuperAdmin() && getUserCasa()) {
        casaId = getUserCasa().id;
      }
      const submitData = {
        ...formData,
        casa: casaId ? { id: casaId } : null,
      };

      if (editingUser) {
        await apiService.updateUser(editingUser.id, submitData);
      } else {
        await apiService.createUser(submitData);
      }
      setShowForm(false);
      setEditingUser(null);
      loadUsers();
    } catch (error) {
      console.error('Erreur lors de l\'enregistrement:', error);
      alert('Erreur lors de l\'enregistrement de l\'utilisateur');
    }
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingUser(null);
  };

  // Initialisation des icônes Feather
  useEffect(() => {
    if (window.feather) {
      window.feather.replace();
    }
  }, [showForm, showRoleModal, users]);

  return (
    <ProtectedRoute requiredPermission="USER_READ">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-medium text-theme-7">Gestion des Utilisateurs</h2>
          <ProtectedRoute requiredPermission="USER_CREATE">
            <button
              onClick={handleCreate}
              className="bg-theme-1 text-white px-4 py-2 rounded-lg hover:bg-theme-3 transition-colors flex items-center"
            >
              <i data-feather="plus" className="w-4 h-4 mr-2"></i>
              Nouvel Utilisateur
            </button>
          </ProtectedRoute>
        </div>

        {/* Formulaire */}
        {showForm && (
          <div className="mb-6">
            <Form
              title={editingUser ? 'Modifier l\'utilisateur' : 'Ajouter un utilisateur'}
              fields={formFields}
              initialData={getInitialData()}
              onSubmit={handleFormSubmit}
              onCancel={handleFormCancel}
              submitText={editingUser ? 'Mettre à jour' : 'Ajouter'}
            />
          </div>
        )}

        {/* Tableau */}
        <Table
          data={users}
          columns={columns}
          loading={loading}
          title="Liste des utilisateurs"
          onEdit={hasPermission('USER_UPDATE') ? handleEdit : null}
          onDelete={hasPermission('USER_DELETE') ? handleDelete : null}
          searchable={true}
          searchPlaceholder="Rechercher un utilisateur..."
          emptyMessage="Aucun utilisateur trouvé"
          pagination={true}
          pageSize={15}
          customActions={(user) => (
            <div className="flex items-center space-x-2">
              <ProtectedRoute requiredPermission="USER_UPDATE">
                <button
                  onClick={() => handleToggleStatus(user)}
                  className={`p-1 rounded ${user.actif ? 'text-yellow-600 hover:text-yellow-700' : 'text-green-600 hover:text-green-700'}`}
                  title={user.actif ? 'Désactiver' : 'Activer'}
                >
                  <i data-feather={user.actif ? 'user-x' : 'user-check'} className="w-4 h-4"></i>
                </button>
              </ProtectedRoute>
              <ProtectedRoute requiredPermission="ROLE_UPDATE">
                <button
                  onClick={() => handleManageRoles(user)}
                  className="p-1 text-theme-1 hover:text-theme-3"
                  title="Gérer les rôles"
                >
                  <i data-feather="shield" className="w-4 h-4"></i>
                </button>
              </ProtectedRoute>
            </div>
          )}
        />
      </div>
    </ProtectedRoute>
  );
};

export default Utilisateurs;
