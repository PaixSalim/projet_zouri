import React, { useState, useEffect } from 'react';
import Table from '../components/Table';
import Form from '../components/Form';
import ConfirmDialog from '../components/ConfirmDialog';
import NoCasaWarning from '../components/NoCasaWarning';
import apiService from '../services/api';
import { useCasa } from '../hooks/useCasa';
import { useLoadByCasa } from '../hooks/useLoadByCasa';
import { useToast } from '../contexts/ToastContext';

const Taxes = () => {
  const { casaId, casa } = useCasa();
  const { load } = useLoadByCasa();
  const toast = useToast();
  const [taxes, setTaxes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingTaxe, setEditingTaxe] = useState(null);
  const [confirm, setConfirm] = useState({ open: false, item: null });

  const loadTaxes = async () => {
    setLoading(true);
    try {
      const data = await load(
        () => apiService.getTaxes(),
        (id) => apiService.getTaxesByCasa(id)
      );
      setTaxes(data);
    } catch (error) {
      toast.error('Impossible de charger les taxes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadTaxes(); }, [casaId]);
  useEffect(() => { if (window.feather) window.feather.replace(); }, [showForm, taxes]);

  const columns = [
    { key: 'id', title: 'ID', width: '80px' },
    { key: 'nomTaxe', title: 'Nom de la taxe', width: '250px' },
    { key: 'taux', title: 'Taux', width: '120px', render: (v) => v != null ? `${v} %` : '-' },
    { key: 'casaDTO.intituleCasa', title: 'Entreprise', width: '150px', render: (v) => v || '-' },
  ];

  const formFields = [
    { name: 'nomTaxe', label: 'Nom de la taxe', type: 'text', required: true, placeholder: 'Ex: TVA 20%', fullWidth: true },
    { name: 'taux', label: 'Taux (%)', type: 'number', required: true, placeholder: '0.00', step: '0.01', min: '0', max: '100', validate: (v) => (v < 0 || v > 100) ? 'Le taux doit être entre 0 et 100' : null },
  ];

  const handleCreate = () => {
    if (!casaId) { toast.warning('Sélectionnez une entreprise avant de créer une taxe'); return; }
    setEditingTaxe(null); setShowForm(true);
  };
  const handleEdit = (taxe) => { setEditingTaxe(taxe); setShowForm(true); };
  const handleDelete = (taxe) => setConfirm({ open: true, item: taxe });

  const handleConfirmDelete = async () => {
    try {
      await apiService.deleteTaxe(confirm.item.id);
      toast.success(`Taxe "${confirm.item.nomTaxe}" supprimée`);
      loadTaxes();
    } catch (error) {
      toast.error('Erreur lors de la suppression de la taxe');
    } finally {
      setConfirm({ open: false, item: null });
    }
  };

  const handleFormSubmit = async (formData) => {
    try {
      const payload = { ...formData, casaDTO: casa ? { id: casaId } : null };
      if (editingTaxe) {
        await apiService.updateTaxe(editingTaxe.id, payload);
        toast.success('Taxe mise à jour avec succès');
      } else {
        await apiService.createTaxe(payload);
        toast.success('Taxe créée avec succès');
      }
      setShowForm(false);
      setEditingTaxe(null);
      loadTaxes();
    } catch (error) {
      toast.error("Erreur lors de l'enregistrement de la taxe");
    }
  };

  const handleFormCancel = () => { setShowForm(false); setEditingTaxe(null); };

  return (
    <div className="grid grid-cols-12 gap-6">
      {!casaId && <NoCasaWarning />}

      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Gestion des Taxes</h2>
          <button onClick={handleCreate} className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto">
            <i data-feather="plus" className="w-4 h-4 mr-2"></i>
            Nouvelle Taxe
          </button>
        </div>
      </div>

      {showForm && (
        <div className="col-span-12">
          <Form
            title={editingTaxe ? 'Modifier la taxe' : 'Ajouter une taxe'}
            fields={formFields}
            initialData={editingTaxe || {}}
            onSubmit={handleFormSubmit}
            onCancel={handleFormCancel}
            submitText={editingTaxe ? 'Mettre à jour' : 'Ajouter'}
          />
        </div>
      )}

      <ConfirmDialog
        isOpen={confirm.open}
        title="Supprimer la taxe"
        message={`Êtes-vous sûr de vouloir supprimer "${confirm.item?.nomTaxe}" ? Cette action est irréversible.`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirm({ open: false, item: null })}
      />

      <div className="col-span-12">
        <Table
          data={taxes}
          columns={columns}
          loading={loading}
          title="Liste des taxes"
          onEdit={handleEdit}
          onDelete={handleDelete}
          searchable={true}
          searchPlaceholder="Rechercher une taxe..."
          emptyMessage="Aucune taxe trouvée"
          pagination={true}
          pageSize={10}
        />
      </div>
    </div>
  );
};

export default Taxes;
