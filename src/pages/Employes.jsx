import React, { useState, useEffect } from 'react';
import Table from '../components/Table';
import Form from '../components/Form';
import ConfirmDialog from '../components/ConfirmDialog';
import NoCasaWarning from '../components/NoCasaWarning';
import apiService from '../services/api';
import { useCasa } from '../hooks/useCasa';
import { useLoadByCasa } from '../hooks/useLoadByCasa';
import { useToast } from '../contexts/ToastContext';

const Employes = () => {
  const { casaId, casa } = useCasa();
  const { load } = useLoadByCasa();
  const toast = useToast();
  const [employes, setEmployes] = useState([]);
  const [departements, setDepartements] = useState([]);
  const [postes, setPostes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingEmploye, setEditingEmploye] = useState(null);
  const [confirm, setConfirm] = useState({ open: false, item: null });

  const loadEmployes = async () => {
    setLoading(true);
    try {
      const data = await load(
        () => apiService.getEmployes(),
        (id) => apiService.getEmployesByCasa(id)
      );
      setEmployes(data);
    } catch (error) {
      toast.error('Impossible de charger les employés');
    } finally {
      setLoading(false);
    }
  };

  const loadDepartements = async () => {
    try {
      const data = await load(
        () => apiService.getDepartements(),
        (id) => apiService.getDepartementsByCasa(id)
      );
      setDepartements(data);
    } catch (error) {
      toast.warning('Impossible de charger les départements');
    }
  };

  const loadPostes = async () => {
    try {
      const data = await load(
        () => apiService.getPostes(),
        (id) => apiService.getPostesByCasa(id)
      );
      setPostes(data);
    } catch (error) {
      toast.warning('Impossible de charger les postes');
    }
  };

  useEffect(() => {
    loadEmployes();
    loadDepartements();
    loadPostes();
  }, [casaId]);

  // Configuration des colonnes du tableau
  const columns = [
    {
      key: 'id',
      title: 'ID',
      width: '80px',
    },
    {
      key: 'matricule',
      title: 'Matricule',
      width: '120px',
    },
    {
      key: 'nom',
      title: 'Nom',
      width: '150px',
    },
    {
      key: 'prenom',
      title: 'Prénom',
      width: '150px',
    },
    {
      key: 'email',
      title: 'Email',
      width: '200px',
    },
    {
      key: 'telephone',
      title: 'Téléphone',
      width: '120px',
    },
    {
      key: 'dateEmbauche',
      title: 'Date embauche',
      type: 'date',
      width: '120px',
    },
    {
      key: 'salaireBase',
      title: 'Salaire base',
      type: 'currency',
      width: '120px',
    },
    {
      key: 'statut',
      title: 'Statut',
      width: '100px',
      render: (value) => {
        const statutMap = {
          'ACTIF': { color: 'bg-green-100 text-green-800', label: 'Actif' },
          'INACTIF': { color: 'bg-red-100 text-red-800', label: 'Inactif' },
          'CONGE': { color: 'bg-blue-100 text-blue-800', label: 'En congé' },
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
      key: 'departement',
      title: 'Département',
      width: '150px',
      render: (value) => value?.nom || '-',
    },
    {
      key: 'poste',
      title: 'Poste',
      width: '120px',
      render: (value) => value?.nom || '-',
    },
    {
      key: 'casa',
      title: 'Maison',
      width: '120px',
      render: (value) => value?.nom || '-',
    },
  ];

  // Configuration des champs du formulaire
  const formFields = [
    {
      name: 'matricule',
      label: 'Matricule',
      type: 'text',
      required: true,
      placeholder: 'Entrez le matricule',
      validate: (value) => {
        if (!/^[A-Z0-9]{3,10}$/.test(value)) {
          return 'Le matricule doit contenir 3-10 caractères alphanumériques en majuscules';
        }
        return null;
      },
    },
    {
      name: 'nom',
      label: 'Nom',
      type: 'text',
      required: true,
      placeholder: 'Entrez le nom',
      validate: (value) => {
        if (!/^[a-zA-ZÀ-ÿ\s-]{2,50}$/.test(value)) {
          return 'Le nom doit contenir uniquement des lettres';
        }
        return null;
      },
    },
    {
      name: 'prenom',
      label: 'Prénom',
      type: 'text',
      required: true,
      placeholder: 'Entrez le prénom',
      validate: (value) => {
        if (!/^[a-zA-ZÀ-ÿ\s-]{2,50}$/.test(value)) {
          return 'Le prénom doit contenir uniquement des lettres';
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
      name: 'dateEmbauche',
      label: 'Date d\'embauche',
      type: 'date',
      required: true,
      validate: (value) => {
        const date = new Date(value);
        const today = new Date();
        if (date > today) {
          return 'La date d\'embauche ne peut pas être dans le futur';
        }
        return null;
      },
    },
    {
      name: 'salaireBase',
      label: 'Salaire de base',
      type: 'number',
      required: true,
      placeholder: '0.00',
      step: '0.01',
      min: '0',
      validate: (value) => {
        if (value < 0) {
          return 'Le salaire doit être positif';
        }
        return null;
      },
    },
    {
      name: 'statut',
      label: 'Statut',
      type: 'select',
      required: true,
      options: [
        { value: 'ACTIF', label: 'Actif' },
        { value: 'INACTIF', label: 'Inactif' },
        { value: 'CONGE', label: 'En congé' },
        { value: 'SUSPENDU', label: 'Suspendu' },
      ],
    },
    {
      name: 'departementId',
      label: 'Département',
      type: 'select',
      required: true,
      options: departements.map(dept => ({
        value: dept.id,
        label: dept.nomDepartement
      })),
    },
    {
      name: 'posteId',
      label: 'Poste',
      type: 'select',
      required: true,
      options: postes.map(poste => ({
        value: poste.id,
        label: poste.designationPoste
      })),
    },
  ];

  // Gestionnaires d'événements
  const handleCreate = () => {
    if (!casaId) { toast.warning('Sélectionnez une entreprise avant de créer un employé'); return; }
    setEditingEmploye(null);
    setShowForm(true);
  };

  const handleEdit = (employe) => {
    setEditingEmploye(employe);
    setShowForm(true);
  };

  const handleDelete = (employe) => setConfirm({ open: true, item: employe });

  const handleConfirmDelete = async () => {
    try {
      await apiService.deleteEmploye(confirm.item.id);
      toast.success(`Employé "${confirm.item.nom} ${confirm.item.prenom}" supprimé`);
      loadEmployes();
    } catch (error) {
      toast.error("Erreur lors de la suppression de l'employé");
    } finally {
      setConfirm({ open: false, item: null });
    }
  };

  const handleFormSubmit = async (formData) => {
    try {
      const payload = { ...formData, casaId: casaId || null };
      if (editingEmploye) {
        await apiService.updateEmploye(editingEmploye.id, payload);
        toast.success('Employé mis à jour avec succès');
      } else {
        await apiService.createEmploye(payload);
        toast.success('Employé créé avec succès');
      }
      setShowForm(false);
      setEditingEmploye(null);
      loadEmployes();
    } catch (error) {
      toast.error("Erreur lors de l'enregistrement de l'employé");
    }
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingEmploye(null);
  };

  // Initialisation des icônes Feather
  useEffect(() => {
    if (window.feather) {
      window.feather.replace();
    }
  }, [showForm, employes]);

  return (
    <div className="grid grid-cols-12 gap-6">
      {!casaId && <NoCasaWarning />}

      {/* Header */}
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Gestion des Employés</h2>
          <button
            onClick={handleCreate}
            className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto"
          >
            <i data-feather="plus" className="w-4 h-4 mr-2"></i>
            Nouvel Employé
          </button>
        </div>
      </div>

      {/* Formulaire */}
      {showForm && (
        <div className="col-span-12">
          <Form
            title={editingEmploye ? "Modifier l'employé" : 'Ajouter un employé'}
            fields={formFields}
            initialData={editingEmploye || {}}
            onSubmit={handleFormSubmit}
            onCancel={handleFormCancel}
            submitText={editingEmploye ? 'Mettre à jour' : 'Ajouter'}
          />
        </div>
      )}

      <ConfirmDialog
        isOpen={confirm.open}
        title="Supprimer l'employé"
        message={`Êtes-vous sûr de vouloir supprimer "${confirm.item?.nom} ${confirm.item?.prenom}" ? Cette action est irréversible.`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirm({ open: false, item: null })}
      />

      {/* Tableau */}
      <div className="col-span-12">
        <Table
          data={employes}
          columns={columns}
          loading={loading}
          title="Liste des employés"
          onEdit={handleEdit}
          onDelete={handleDelete}
          searchable={true}
          searchPlaceholder="Rechercher un employé..."
          emptyMessage="Aucun employé trouvé"
          pagination={true}
          pageSize={15}
        />
      </div>
    </div>
  );
};

export default Employes;
