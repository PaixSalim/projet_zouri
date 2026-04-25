import React, { useState, useEffect } from 'react';
import Table from '../components/Table';
import Form from '../components/Form';
import ProtectedRoute from '../components/ProtectedRoute';
import apiService from '../services/api';
import { useAuth } from '../contexts/AuthContext';

const Maisons = () => {
  const [maisons, setMaisons] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingMaison, setEditingMaison] = useState(null);
  const { isSuperAdmin } = useAuth();

  // Charger les maisons
  const loadMaisons = async () => {
    setLoading(true);
    try {
      const data = await apiService.getMaisons();
      setMaisons(data);
    } catch (error) {
      console.error('Erreur lors du chargement des maisons:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMaisons();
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
      width: '200px',
    },
    {
      key: 'adresse',
      title: 'Adresse',
      width: '250px',
    },
    {
      key: 'telephone',
      title: 'Téléphone',
      width: '150px',
    },
    {
      key: 'email',
      title: 'Email',
      width: '200px',
    },
    {
      key: 'description',
      title: 'Description',
      width: '300px',
      render: (value) => {
        if (!value) return '-';
        return value.length > 100 ? `${value.substring(0, 100)}...` : value;
      },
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
      label: 'Nom de l\'entreprise',
      type: 'text',
      required: true,
      placeholder: 'Entrez le nom de l\'entreprise',
      validate: (value) => {
        if (!/^[a-zA-Z0-9\s\-']{2,100}$/.test(value)) {
          return 'Le nom doit contenir 2-100 caractères';
        }
        return null;
      },
    },
    {
      name: 'adresse',
      label: 'Adresse',
      type: 'text',
      required: true,
      placeholder: 'Entrez l\'adresse complète',
      fullWidth: true,
    },
    {
      name: 'telephone',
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
      name: 'email',
      label: 'Email',
      type: 'email',
      placeholder: 'Entrez l\'adresse email',
      validate: (value) => {
        if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          return 'Email invalide';
        }
        return null;
      },
    },
    {
      name: 'description',
      label: 'Description',
      type: 'textarea',
      placeholder: 'Entrez une description (optionnel)',
      rows: 4,
      fullWidth: true,
    },
    {
      name: 'logo',
      label: 'Logo',
      type: 'file',
      accept: 'image/*',
      helper: 'Format: JPG, PNG (max 2MB)',
    },
  ];

  // Gestionnaires d'événements
  const handleCreate = () => {
    setEditingMaison(null);
    setShowForm(true);
  };

  const handleEdit = (maison) => {
    setEditingMaison(maison);
    setShowForm(true);
  };

  const handleDelete = async (maison) => {
    if (window.confirm(`Êtes-vous sûr de vouloir supprimer la maison "${maison.nom}" ?`)) {
      try {
        await apiService.deleteMaison(maison.id);
        loadMaisons();
      } catch (error) {
        console.error('Erreur lors de la suppression:', error);
        alert('Erreur lors de la suppression de la maison');
      }
    }
  };

  const handleFormSubmit = async (formData) => {
    try {
      if (editingMaison) {
        await apiService.updateMaison(editingMaison.id, formData);
      } else {
        await apiService.createMaison(formData);
      }
      setShowForm(false);
      setEditingMaison(null);
      loadMaisons();
    } catch (error) {
      console.error('Erreur lors de l\'enregistrement:', error);
      alert('Erreur lors de l\'enregistrement de la maison');
    }
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingMaison(null);
  };

  // Initialisation des icônes Feather
  useEffect(() => {
    if (window.feather) {
      window.feather.replace();
    }
  }, [showForm, maisons]);

  return (
    <ProtectedRoute requireSuperAdmin={true}>
      <div>
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-medium text-theme-7">Gestion des Maisons</h2>
          <button
            onClick={handleCreate}
            className="bg-theme-1 text-white px-4 py-2 rounded-lg hover:bg-theme-3 transition-colors flex items-center"
          >
            <i data-feather="plus" className="w-4 h-4 mr-2"></i>
            Nouvelle Maison
          </button>
        </div>

        {/* Formulaire */}
        {showForm && (
          <div className="mb-6">
            <Form
              title={editingMaison ? 'Modifier la maison' : 'Ajouter une maison'}
              fields={formFields}
              initialData={editingMaison || {}}
              onSubmit={handleFormSubmit}
              onCancel={handleFormCancel}
              submitText={editingMaison ? 'Mettre à jour' : 'Ajouter'}
            />
          </div>
        )}

        {/* Tableau */}
        <Table
          data={maisons}
          columns={columns}
          loading={loading}
          title="Liste des maisons"
          onEdit={handleEdit}
          onDelete={handleDelete}
          searchable={true}
          searchPlaceholder="Rechercher une maison..."
          emptyMessage="Aucune maison trouvée"
          pagination={true}
          pageSize={15}
        />

        {/* Statistiques */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-theme-8">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-theme-1 rounded-lg flex items-center justify-center text-white">
                <i data-feather="home" className="w-6 h-6"></i>
              </div>
              <div className="ml-4">
                <div className="text-2xl font-medium text-theme-7">{maisons.length}</div>
                <div className="text-sm text-theme-13">Total des maisons</div>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-theme-8">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-theme-9 rounded-lg flex items-center justify-center text-white">
                <i data-feather="users" className="w-6 h-6"></i>
              </div>
              <div className="ml-4">
                <div className="text-2xl font-medium text-theme-7">
                  {maisons.reduce((sum, maison) => sum + (maison.nombreUtilisateurs || 0), 0)}
                </div>
                <div className="text-sm text-theme-13">Total utilisateurs</div>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-theme-8">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-theme-6 rounded-lg flex items-center justify-center text-white">
                <i data-feather="activity" className="w-6 h-6"></i>
              </div>
              <div className="ml-4">
                <div className="text-2xl font-medium text-theme-7">Actives</div>
                <div className="text-sm text-theme-13">Maisons actives</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
};

export default Maisons;
