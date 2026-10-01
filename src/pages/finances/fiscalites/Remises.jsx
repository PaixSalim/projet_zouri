import React, { useState, useEffect } from 'react';

const Remises = () => {
  const { casaId, casa } = useCasa();
  const { load } = useLoadByCasa();
  const toast = useToast();
  const [remises, setRemises] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingRemise, setEditingRemise] = useState(null);
  const [confirm, setConfirm] = useState({ open: false, item: null });

  const loadRemises = async () => {
    setLoading(true);
    try {
      const data = await load(() => apiService.getRemises(), (id) => apiService.getRemisesByCasa(id));
      setRemises(data);
    } catch (error) { toast.error('Impossible de charger les remises');
    } finally { setLoading(false); }
  };

  useEffect(() => { loadRemises(); }, [casaId]);
  useEffect(() => { if (window.feather) window.feather.replace(); }, [showForm, remises]);

  const columns = [
    { key: 'id', title: 'ID', width: '60px' },
    { key: 'casa', title: 'Entreprise', render: (v) => v?.intituleCasa || '-', width: '150px' },
    { key: 'nomRemise', title: 'Nom', width: '200px' },
    { key: 'pourcentage', title: '%', width: '80px', render: (v) => v != null ? `${v}%` : '-' },
    { key: 'dateDebut', title: 'Début', type: 'date', width: '120px' },
    { key: 'dateFin', title: 'Fin', type: 'date', width: '120px' },
  ];

  const formFields = [
    { name: 'nomRemise', label: 'Nom de la remise', type: 'text', required: true, placeholder: 'Ex: Soldes été', fullWidth: true },
    { name: 'pourcentage', label: 'Pourcentage (%)', type: 'number', required: true, min: '0', max: '100', step: '0.1', placeholder: '10' },
    { name: 'dateDebut', label: 'Date début', type: 'date', required: true },
    { name: 'dateFin', label: 'Date fin', type: 'date', required: true },
  ];

  const handleCreate = () => {
    if (!casaId) { toast.warning('Sélectionnez une entreprise'); return; }
    setEditingRemise(null); setShowForm(true);
  };
  const handleEdit = (r) => { setEditingRemise(r); setShowForm(true); };
  const handleDelete = (r) => setConfirm({ open: true, item: r });

  const handleConfirmDelete = async () => {
    try {
      await apiService.deleteRemise(confirm.item.id);
      toast.success('Remise supprimée');
      loadRemises();
    } catch (error) { toast.error('Erreur');
    } finally { setConfirm({ open: false, item: null }); }
  };

  const handleFormSubmit = async (formData) => {
    try {
      const payload = {
        nomRemise: formData.nomRemise,
        pourcentage: parseFloat(formData.pourcentage) || 0,
        dateDebut: formData.dateDebut ? new Date(formData.dateDebut).toISOString() : null,
        dateFin: formData.dateFin ? new Date(formData.dateFin).toISOString() : null,
        casa: casa ? { id: casaId } : null,
      };
      if (editingRemise) {
        await apiService.updateRemise(editingRemise.id, payload);
        toast.success('Remise mise à jour');
      } else {
        await apiService.createRemise(payload);
        toast.success('Remise créée');
      }
      setShowForm(false); setEditingRemise(null); loadRemises();
    } catch (error) { toast.error("Erreur lors de l'enregistrement"); }
  };

  const handleFormCancel = () => { setShowForm(false); setEditingRemise(null); };

  return (
    <div className="grid grid-cols-12 gap-6">
      {!casaId && <NoCasaWarning />}
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Gestion des Remises</h2>
          <button onClick={handleCreate} className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto">
            <i data-feather="plus" className="w-4 h-4 mr-2"></i>Nouvelle Remise
          </button>
        </div>
      </div>
      {showForm && (
        <div className="col-span-12">
          <Form title={editingRemise ? 'Modifier la remise' : 'Ajouter une remise'} fields={formFields}
            initialData={editingRemise ? { ...editingRemise, dateDebut: editingRemise.dateDebut?.split('T')[0] || '', dateFin: editingRemise.dateFin?.split('T')[0] || '' } : {}}
            onSubmit={handleFormSubmit} onCancel={handleFormCancel} submitText={editingRemise ? 'Mettre à jour' : 'Ajouter'} />
        </div>
      )}
      <ConfirmDialog isOpen={confirm.open} title="Supprimer la remise" message="Confirmer la suppression ?" onConfirm={handleConfirmDelete} onCancel={() => setConfirm({ open: false, item: null })} />
      <div className="col-span-12">
        <Table data={remises} columns={columns} loading={loading} title="Liste des remises" onEdit={handleEdit} onDelete={handleDelete} searchable={true} searchPlaceholder="Rechercher..." emptyMessage="Aucune remise" pagination={true} pageSize={10} />
      </div>
    </div>
  );
};

export default Remises;
