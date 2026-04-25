import React, { useState, useEffect } from 'react';
import Table from '../components/Table';
import Form from '../components/Form';
import ConfirmDialog from '../components/ConfirmDialog';
import NoCasaWarning from '../components/NoCasaWarning';
import apiService from '../services/api';
import { useCasa } from '../hooks/useCasa';
import { useLoadByCasa } from '../hooks/useLoadByCasa';
import { useToast } from '../contexts/ToastContext';

const Clients = () => {
  const { casaId, casa } = useCasa();
  const { load } = useLoadByCasa();
  const toast = useToast();
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [confirm, setConfirm] = useState({ open: false, item: null });

  // Charger les clients
  const loadClients = async () => {
    setLoading(true);
    try {
      const data = await load(
        () => apiService.getClients(),
        (id) => apiService.getClientsByCasa(id)
      );
      setClients(data);
    } catch (error) {
      toast.error('Impossible de charger les clients');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadClients(); }, [casaId]);

  // Configuration des colonnes du tableau
  const columns = [
    {
      key: 'id',
      title: 'ID',
      width: '80px',
    },
    {
      key: 'nomClient',
      title: 'Nom du client',
      width: '200px',
    },
    {
      key: 'emailClient',
      title: 'Email',
      width: '200px',
    },
    {
      key: 'phoneClient',
      title: 'Téléphone',
      width: '150px',
    },
    {
      key: 'adresseClient',
      title: 'Adresse',
      width: '250px',
    },
    {
      key: 'statut',
      title: 'Statut',
      width: '120px',
      render: (value) => {
        const statutMap = {
          'ACTIF': { color: 'bg-green-100 text-green-800', label: 'Actif' },
          'INACTIF': { color: 'bg-red-100 text-red-800', label: 'Inactif' },
          'SUSPENDU': { color: 'bg-yellow-100 text-yellow-800', label: 'Suspendu' }
        };
        const statut = statutMap[value] || { color: 'bg-gray-100 text-gray-800', label: value };
        return (
          <span className={`px-2 py-1 text-xs rounded-full ${statut.color}`}>
            {statut.label}
          </span>
        );
      },
    },
    {
      key: 'casaDTO',
      title: 'Entreprise',
      width: '120px',
      render: (value) => value?.intituleCasa || '-',
    },
    // {
    //   key: 'createdAt',
    //   title: 'Date création',
    //   type: 'datetime',
    //   width: '150px',
    // },
  ];

  // Configuration des champs du formulaire
  const formFields = [
    {
      name: 'nomClient',
      label: 'Nom du client',
      type: 'text',
      required: true,
      placeholder: 'Entrez le nom du client',
      fullWidth: true,
    },
    {
      name: 'emailClient',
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
      name: 'phoneClient',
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
      name: 'adresseClient',
      label: 'Adresse',
      type: 'text',
      placeholder: 'Entrez l\'adresse complète',
      fullWidth: true,
    },
    {
      name: 'statut',
      label: 'Statut',
      type: 'select',
      required: true,
      options: [
        { value: 'ACTIF', label: 'Actif' },
        { value: 'INACTIF', label: 'Inactif' },
        { value: 'SUSPENDU', label: 'Suspendu' },
      ],
    },
  ];

  // Gestionnaires d'événements
  const handleCreate = () => {
    if (!casaId) { toast.warning('Sélectionnez une entreprise avant de créer un client'); return; }
    setEditingClient(null);
    setShowForm(true);
  };

  const handleEdit = (client) => {
    setEditingClient(client);
    setShowForm(true);
  };

  const handleDelete = (client) => setConfirm({ open: true, item: client });

  const handleConfirmDelete = async () => {
    try {
      await apiService.deleteClient(confirm.item.id);
      toast.success(`Client "${confirm.item.nomClient}" supprimé`);
      loadClients();
    } catch (error) {
      toast.error('Erreur lors de la suppression du client');
    } finally {
      setConfirm({ open: false, item: null });
    }
  };

  const handleFormSubmit = async (formData) => {
    try {
      const payload = { ...formData, casaDTO: casa ? { id: casaId } : null };
      if (editingClient) {
        await apiService.updateClient(editingClient.id, payload);
        toast.success('Client mis à jour avec succès');
      } else {
        await apiService.createClient(payload);
        toast.success('Client créé avec succès');
      }
      setShowForm(false);
      setEditingClient(null);
      loadClients();
    } catch (error) {
      toast.error('Erreur lors de l\'enregistrement du client');
    }
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingClient(null);
  };

  // Initialisation des icônes Feather
  useEffect(() => {
    if (window.feather) {
      window.feather.replace();
    }
  }, [showForm, clients]);

  return (
    <div className="grid grid-cols-12 gap-6">
      {!casaId && <NoCasaWarning />}

      {/* Header */}
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Gestion des Clients</h2>
          <button
            onClick={handleCreate}
            className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto"
          >
            <i data-feather="plus" className="w-4 h-4 mr-2"></i>
            Nouveau Client
          </button>
        </div>
      </div>

      {/* Formulaire */}
      {showForm && (
        <div className="col-span-12">
          <Form
            title={editingClient ? 'Modifier le client' : 'Ajouter un client'}
            fields={formFields}
            initialData={editingClient || {}}
            onSubmit={handleFormSubmit}
            onCancel={handleFormCancel}
            submitText={editingClient ? 'Mettre à jour' : 'Ajouter'}
          />
        </div>
      )}

      <ConfirmDialog
        isOpen={confirm.open}
        title="Supprimer le client"
        message={`Êtes-vous sûr de vouloir supprimer "${confirm.item?.nomClient}" ? Cette action est irréversible.`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirm({ open: false, item: null })}
      />

      {/* Tableau */}
      <div className="col-span-12">
        <Table
          data={clients}
          columns={columns}
          loading={loading}
          title="Liste des clients"
          onEdit={handleEdit}
          onDelete={handleDelete}
          searchable={true}
          searchPlaceholder="Rechercher un client..."
          emptyMessage="Aucun client trouvé"
          pagination={true}
          pageSize={15}
        />
      </div>
    </div>
  );
};

export default Clients;
