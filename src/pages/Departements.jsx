import React, { useState, useEffect } from 'react';
import Table from '../components/Table';
import Form from '../components/Form';
import ConfirmDialog from '../components/ConfirmDialog';
import NoCasaWarning from '../components/NoCasaWarning';
import apiService from '../services/api';
import { useCasa } from '../hooks/useCasa';
import { useLoadByCasa } from '../hooks/useLoadByCasa';
import { useToast } from '../contexts/ToastContext';

const Departements = () => {
  const { casaId, casa } = useCasa();
  const { load } = useLoadByCasa();
  const toast = useToast();
  const [departements, setDepartements] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingDepartement, setEditingDepartement] = useState(null);
  const [confirm, setConfirm] = useState({ open: false, item: null });

  const loadDepartements = async () => {
    setLoading(true);
    try {
      const data = await load(
        () => apiService.getDepartements(),
        (id) => apiService.getDepartementsByCasa(id)
      );
      setDepartements(data);
    } catch (error) {
      toast.error('Impossible de charger les départements');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadDepartements(); }, [casaId]);
  useEffect(() => { if (window.feather) window.feather.replace(); }, [showForm, departements]);

  const columns = [
    { key: 'id', title: 'ID', width: '80px' },
    { key: 'nomDepartement', title: 'Nom du département', width: '250px' },
    { key: 'employeDTOS', title: 'Nb. Employés', width: '130px', render: (v) => v?.length ?? 0 },
    { key: 'casaDTO', title: 'Entreprise', width: '150px', render: (v) => v?.nom || '-' },
  ];

  const formFields = [
    { name: 'nomDepartement', label: 'Nom du département', type: 'text', required: true, placeholder: 'Ex: Ressources Humaines', fullWidth: true },
  ];

  const handleCreate = () => {
    if (!casaId) { toast.warning('Sélectionnez une entreprise avant de créer un département'); return; }
    setEditingDepartement(null); setShowForm(true);
  };
  const handleEdit = (dept) => { setEditingDepartement(dept); setShowForm(true); };
  const handleDelete = (dept) => setConfirm({ open: true, item: dept });

  const handleConfirmDelete = async () => {
    try {
      await apiService.deleteDepartement(confirm.item.id);
      toast.success(`Département "${confirm.item.nomDepartement}" supprimé`);
      loadDepartements();
    } catch (error) {
      toast.error('Erreur lors de la suppression du département');
    } finally {
      setConfirm({ open: false, item: null });
    }
  };

  const handleFormSubmit = async (formData) => {
    try {
      const payload = { ...formData, casaDTO: casa ? { id: casaId } : null };
      if (editingDepartement) {
        await apiService.updateDepartement(editingDepartement.id, payload);
        toast.success('Département mis à jour avec succès');
      } else {
        await apiService.createDepartement(payload);
        toast.success('Département créé avec succès');
      }
      setShowForm(false);
      setEditingDepartement(null);
      loadDepartements();
    } catch (error) {
      toast.error("Erreur lors de l'enregistrement du département");
    }
  };

  const handleFormCancel = () => { setShowForm(false); setEditingDepartement(null); };

  return (
    <div className="grid grid-cols-12 gap-6">
      {!casaId && <NoCasaWarning />}

      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Gestion des Départements</h2>
          <button onClick={handleCreate} className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto">
            <i data-feather="plus" className="w-4 h-4 mr-2"></i>
            Nouveau Département
          </button>
        </div>
      </div>

      {showForm && (
        <div className="col-span-12">
          <Form
            title={editingDepartement ? 'Modifier le département' : 'Ajouter un département'}
            fields={formFields}
            initialData={editingDepartement || {}}
            onSubmit={handleFormSubmit}
            onCancel={handleFormCancel}
            submitText={editingDepartement ? 'Mettre à jour' : 'Ajouter'}
          />
        </div>
      )}

      <ConfirmDialog
        isOpen={confirm.open}
        title="Supprimer le département"
        message={`Êtes-vous sûr de vouloir supprimer "${confirm.item?.nomDepartement}" ? Cette action est irréversible.`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirm({ open: false, item: null })}
      />

      <div className="col-span-12">
        <Table
          data={departements}
          columns={columns}
          loading={loading}
          title="Liste des départements"
          onEdit={handleEdit}
          onDelete={handleDelete}
          searchable={true}
          searchPlaceholder="Rechercher un département..."
          emptyMessage="Aucun département trouvé"
          pagination={true}
          pageSize={10}
        />
      </div>
    </div>
  );
};

export default Departements;
