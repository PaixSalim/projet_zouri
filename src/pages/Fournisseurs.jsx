import React, { useState, useEffect } from 'react';
import Table from '../components/Table';
import Form from '../components/Form';
import ConfirmDialog from '../components/ConfirmDialog';
import NoCasaWarning from '../components/NoCasaWarning';
import apiService from '../services/api';
import { useCasa } from '../hooks/useCasa';
import { useLoadByCasa } from '../hooks/useLoadByCasa';
import { useToast } from '../contexts/ToastContext';

const Fournisseurs = () => {
  const { casaId, casa } = useCasa();
  const { load } = useLoadByCasa();
  const toast = useToast();
  const [fournisseurs, setFournisseurs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingFournisseur, setEditingFournisseur] = useState(null);
  const [confirm, setConfirm] = useState({ open: false, item: null });
  const [searchTerm, setSearchTerm] = useState('');

  // Charger les fournisseurs
  const loadFournisseurs = async () => {
    setLoading(true);
    try {
      const data = await load(
        () => apiService.getFournisseurs(),
        (id) => apiService.getFournisseursByCasa(id)
      );
      setFournisseurs(data);
    } catch (error) {
      toast.error('Impossible de charger les fournisseurs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadFournisseurs(); }, [casaId]);

  // Configuration des colonnes du tableau
  const columns = [
    {
      key: 'id',
      title: 'ID',
      width: '80px',
    },
    {
      key: 'nomFournisseur',
      title: 'Nom du fournisseur',
      width: '200px',
    },
    {
      key: 'phoneFournisseur',
      title: 'Téléphone',
      width: '150px',
    },
    {
      key: 'emailFournisseur',
      title: 'Email',
      width: '200px',
    },
    {
      key: 'adresseFournisseur',
      title: 'Adresse',
      width: '250px',
    },
    {
      key: 'casaDTO',
      title: 'Entreprise',
      width: '120px',
      render: (value) => value?.intituleCasa || '-',
    },
    {
      key: 'createdAt',
      title: 'Date de création',
      type: 'datetime',
      width: '180px',
    },
  ];

  // Configuration des champs du formulaire
  const formFields = [
    {
      name: 'nomFournisseur',
      label: 'Nom du fournisseur',
      type: 'text',
      required: true,
      placeholder: 'Entrez le nom du fournisseur',
    },
    {
      name: 'phoneFournisseur',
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
      name: 'emailFournisseur',
      label: 'Email',
      type: 'email',
      placeholder: 'Entrez l\'adresse email',
    },
    {
      name: 'adresseFournisseur',
      label: 'Adresse',
      type: 'text',
      placeholder: 'Entrez l\'adresse',
      fullWidth: true,
    },
  ];

  // Gestionnaires d'événements
  const handleCreate = () => {
    if (!casaId) { toast.warning('Sélectionnez une entreprise avant de créer un fournisseur'); return; }
    setEditingFournisseur(null);
    setShowForm(true);
  };

  const handleEdit = (fournisseur) => {
    setEditingFournisseur(fournisseur);
    setShowForm(true);
  };

  const handleDelete = (fournisseur) => setConfirm({ open: true, item: fournisseur });

  const handleConfirmDelete = async () => {
    try {
      await apiService.deleteFournisseur(confirm.item.id);
      toast.success(`Fournisseur "${confirm.item.nomFournisseur}" supprimé`);
      loadFournisseurs();
    } catch (error) {
      toast.error('Erreur lors de la suppression du fournisseur');
    } finally {
      setConfirm({ open: false, item: null });
    }
  };

  const handleFormSubmit = async (formData) => {
    try {
      const payload = { ...formData, casaDTO: casa ? { id: casaId } : null };
      if (editingFournisseur) {
        await apiService.updateFournisseur(editingFournisseur.id, payload);
        toast.success('Fournisseur mis à jour avec succès');
      } else {
        await apiService.createFournisseur(payload);
        toast.success('Fournisseur créé avec succès');
      }
      setShowForm(false);
      setEditingFournisseur(null);
      loadFournisseurs();
    } catch (error) {
      toast.error('Erreur lors de l\'enregistrement du fournisseur');
    }
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingFournisseur(null);
  };

  // Initialisation des icônes Feather
  useEffect(() => {
    if (window.feather) {
      window.feather.replace();
    }
  }, [showForm, fournisseurs]);

  return (
    <div className="grid grid-cols-12 gap-6">
      {!casaId && <NoCasaWarning />}

      {/* Header */}
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Gestion des Fournisseurs</h2>
          <button
            onClick={handleCreate}
            className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto"
          >
            <i data-feather="plus" className="w-4 h-4 mr-2"></i>
            Nouveau Fournisseur
          </button>
        </div>
      </div>

      {/* Formulaire */}
      {showForm && (
        <div className="col-span-12">
          <Form
            title={editingFournisseur ? 'Modifier le fournisseur' : 'Ajouter un fournisseur'}
            fields={formFields}
            initialData={editingFournisseur || {}}
            onSubmit={handleFormSubmit}
            onCancel={handleFormCancel}
            submitText={editingFournisseur ? 'Mettre à jour' : 'Ajouter'}
          />
        </div>
      )}

      <ConfirmDialog
        isOpen={confirm.open}
        title="Supprimer le fournisseur"
        message={`Êtes-vous sûr de vouloir supprimer "${confirm.item?.nomFournisseur}" ? Cette action est irréversible.`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirm({ open: false, item: null })}
      />

      {/* Tableau */}
      <div className="col-span-12">
        <Table
          data={fournisseurs}
          columns={columns}
          loading={loading}
          title="Liste des fournisseurs"
          onEdit={handleEdit}
          onDelete={handleDelete}
          searchable={true}
          searchPlaceholder="Rechercher un fournisseur..."
          emptyMessage="Aucun fournisseur trouvé"
          pagination={true}
          pageSize={10}
        />
      </div>
    </div>
  );
};

export default Fournisseurs;
