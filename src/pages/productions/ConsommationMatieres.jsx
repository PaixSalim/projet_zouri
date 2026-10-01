import React, { useState, useEffect } from 'react';
import Table from '../components/Table';
import Form from '../components/Form';
import ConfirmDialog from '../components/ConfirmDialog';
import NoCasaWarning from '../components/NoCasaWarning';
import apiService from '../services/api';
import { useCasa } from '../hooks/useCasa';
import { useLoadByCasa } from '../hooks/useLoadByCasa';
import { useToast } from '../contexts/ToastContext';

const ConsommationMatieres = () => {
  const { casaId, casa } = useCasa();
  const { load } = useLoadByCasa();
  const toast = useToast();
  const [avoirs, setConsommationMatieres] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingAvoir, setEditingAvoir] = useState(null);
  const [confirm, setConfirm] = useState({ open: false, item: null });

  const loadConsommationMatieres = async () => {
    setLoading(true);
    try {
      const data = await load(() => apiService.getConsommationMatieres(), (id) => apiService.getConsommationMatieresByCasa(id));
      setConsommationMatieres(data);
    } catch (error) { toast.error('Impossible de charger les avoirs');
    } finally { setLoading(false); }
  };

  useEffect(() => { loadConsommationMatieres(); }, [casaId]);
  useEffect(() => { if (window.feather) window.feather.replace(); }, [showForm, avoirs]);

  const columns = [
    { key: 'id', title: 'ID', width: '60px' },
    { key: 'casaDTO', title: 'Entreprise', render: (v) => v?.intituleCasa || '-', width: '150px' },
    { key: 'numeroAvoir', title: 'Numero Avoir', width: '200px' },
    { key: 'dateAvoir', title: 'Date Avoir', type: 'datetime', width: '180px' },
    { key: 'montant', title: 'Montant', type: 'currency', width: '120px' },
    { key: 'vente', title: 'Vente', render: (v) => v?.numeroVente || '-', width: '150px' },
  ];

  const formFields = [
    { name: 'numeroAvoir', label: 'Numero Avoir', type: 'text', required: true, placeholder: 'Ex: AVR-001', fullWidth: true },
    { name: 'dateAvoir', label: 'Date Avoir', type: 'datetime-local', required: true },
    { name: 'montant', label: 'Montant', type: 'number', required: true, min: '0', step: '0.01', placeholder: '0.00' },
  ];

  const handleCreate = () => {
    if (!casaId) { toast.warning('Sélectionnez une entreprise'); return; }
    setEditingAvoir(null); setShowForm(true);
  };
  const handleEdit = (a) => { setEditingAvoir(a); setShowForm(true); };
  const handleDelete = (a) => setConfirm({ open: true, item: a });

  const handleConfirmDelete = async () => {
    try {
      await apiService.deleteAvoir(confirm.item.id);
      toast.success('Avoir supprimé');
      loadConsommationMatieres();
    } catch (error) { toast.error('Erreur');
    } finally { setConfirm({ open: false, item: null }); }
  };

  const formatDateTimeLocal = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  const handleFormSubmit = async (formData) => {
    try {
      const payload = {
        numeroAvoir: formData.numeroAvoir,
        dateAvoir: formData.dateAvoir ? new Date(formData.dateAvoir).toISOString() : null,
        montant: parseFloat(formData.montant) || 0,
        casaDTO: casa ? { id: casaId } : null,
      };
      if (editingAvoir) {
        await apiService.updateAvoir(editingAvoir.id, payload);
        toast.success('Avoir mis à jour');
      } else {
        await apiService.createAvoir(payload);
        toast.success('Avoir créé');
      }
      setShowForm(false); setEditingAvoir(null); loadConsommationMatieres();
    } catch (error) { toast.error("Erreur lors de l'enregistrement"); }
  };

  const handleFormCancel = () => { setShowForm(false); setEditingAvoir(null); };

  return (
    <div className="grid grid-cols-12 gap-6">
      {!casaId && <NoCasaWarning />}
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Gestion des ConsommationMatieres</h2>
          <button onClick={handleCreate} className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto">
            <i data-feather="plus" className="w-4 h-4 mr-2"></i>Nouvel Avoir
          </button>
        </div>
      </div>
      {showForm && (
        <div className="col-span-12">
          <Form title={editingAvoir ? "Modifier l'avoir" : 'Ajouter un avoir'} fields={formFields}
            initialData={editingAvoir ? { ...editingAvoir, dateAvoir: formatDateTimeLocal(editingAvoir.dateAvoir) } : {}}
            onSubmit={handleFormSubmit} onCancel={handleFormCancel} submitText={editingAvoir ? 'Mettre à jour' : 'Ajouter'} />
        </div>
      )}
      <ConfirmDialog isOpen={confirm.open} title="Supprimer l'avoir" message="Confirmer la suppression ?" onConfirm={handleConfirmDelete} onCancel={() => setConfirm({ open: false, item: null })} />
      <div className="col-span-12">
        <Table data={avoirs} columns={columns} loading={loading} title="Liste des avoirs" onEdit={handleEdit} onDelete={handleDelete} searchable={true} searchPlaceholder="Rechercher..." emptyMessage="Aucun avoir" pagination={true} pageSize={10} />
      </div>
    </div>
  );
};

export default ConsommationMatieres;
