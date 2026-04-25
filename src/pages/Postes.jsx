import React, { useState, useEffect } from 'react';
import Table from '../components/Table';
import Form from '../components/Form';
import ConfirmDialog from '../components/ConfirmDialog';
import NoCasaWarning from '../components/NoCasaWarning';
import apiService from '../services/api';
import { useCasa } from '../hooks/useCasa';
import { useLoadByCasa } from '../hooks/useLoadByCasa';
import { useToast } from '../contexts/ToastContext';

const Postes = () => {
  const { casaId, casa } = useCasa();
  const { load } = useLoadByCasa();
  const toast = useToast();
  const [postes, setPostes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingPoste, setEditingPoste] = useState(null);
  const [confirm, setConfirm] = useState({ open: false, item: null });

  const loadPostes = async () => {
    setLoading(true);
    try {
      const data = await load(
        () => apiService.getPostes(),
        (id) => apiService.getPostesByCasa(id)
      );
      setPostes(data);
    } catch (error) {
      toast.error('Impossible de charger les postes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadPostes(); }, [casaId]);
  useEffect(() => { if (window.feather) window.feather.replace(); }, [showForm, postes]);

  const columns = [
    { key: 'id', title: 'ID', width: '80px' },
    { key: 'designationPoste', title: 'Désignation du poste', width: '250px' },
    { key: 'salaireMin', title: 'Salaire min', type: 'currency', width: '130px' },
    { key: 'salaireMax', title: 'Salaire max', type: 'currency', width: '130px' },
    { key: 'casaDTO', title: 'Maison', width: '150px', render: (v) => v?.nom || '-' },
  ];

  const formFields = [
    { name: 'designationPoste', label: 'Désignation du poste', type: 'text', required: true, placeholder: 'Ex: Développeur Senior', fullWidth: true },
    { name: 'salaireMin', label: 'Salaire minimum', type: 'number', required: true, placeholder: '0.00', step: '0.01', min: '0', validate: (v) => v < 0 ? 'Le salaire doit être positif' : null },
    { name: 'salaireMax', label: 'Salaire maximum', type: 'number', required: true, placeholder: '0.00', step: '0.01', min: '0', validate: (v) => v < 0 ? 'Le salaire doit être positif' : null },
  ];

  const handleCreate = () => {
    if (!casaId) { toast.warning('Sélectionnez une entreprise avant de créer un poste'); return; }
    setEditingPoste(null); setShowForm(true);
  };
  const handleEdit = (poste) => { setEditingPoste(poste); setShowForm(true); };
  const handleDelete = (poste) => setConfirm({ open: true, item: poste });

  const handleConfirmDelete = async () => {
    try {
      await apiService.deletePoste(confirm.item.id);
      toast.success(`Poste "${confirm.item.designationPoste}" supprimé`);
      loadPostes();
    } catch (error) {
      toast.error('Erreur lors de la suppression du poste');
    } finally {
      setConfirm({ open: false, item: null });
    }
  };

  const handleFormSubmit = async (formData) => {
    try {
      const payload = { ...formData, casaDTO: casa ? { id: casaId } : null };
      if (editingPoste) {
        await apiService.updatePoste(editingPoste.id, payload);
        toast.success('Poste mis à jour avec succès');
      } else {
        await apiService.createPoste(payload);
        toast.success('Poste créé avec succès');
      }
      setShowForm(false);
      setEditingPoste(null);
      loadPostes();
    } catch (error) {
      toast.error("Erreur lors de l'enregistrement du poste");
    }
  };

  const handleFormCancel = () => { setShowForm(false); setEditingPoste(null); };

  return (
    <div className="grid grid-cols-12 gap-6">
      {!casaId && <NoCasaWarning />}

      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Gestion des Postes</h2>
          <button onClick={handleCreate} className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto">
            <i data-feather="plus" className="w-4 h-4 mr-2"></i>
            Nouveau Poste
          </button>
        </div>
      </div>

      {showForm && (
        <div className="col-span-12">
          <Form
            title={editingPoste ? 'Modifier le poste' : 'Ajouter un poste'}
            fields={formFields}
            initialData={editingPoste || {}}
            onSubmit={handleFormSubmit}
            onCancel={handleFormCancel}
            submitText={editingPoste ? 'Mettre à jour' : 'Ajouter'}
          />
        </div>
      )}

      <ConfirmDialog
        isOpen={confirm.open}
        title="Supprimer le poste"
        message={`Êtes-vous sûr de vouloir supprimer "${confirm.item?.designationPoste}" ? Cette action est irréversible.`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirm({ open: false, item: null })}
      />

      <div className="col-span-12">
        <Table
          data={postes}
          columns={columns}
          loading={loading}
          title="Liste des postes"
          onEdit={handleEdit}
          onDelete={handleDelete}
          searchable={true}
          searchPlaceholder="Rechercher un poste..."
          emptyMessage="Aucun poste trouvé"
          pagination={true}
          pageSize={10}
        />
      </div>
    </div>
  );
};

export default Postes;
