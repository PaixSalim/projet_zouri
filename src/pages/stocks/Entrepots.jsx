/* import React, { useState, useEffect } from 'react';

const Entrepots = () => {
  const { casaId, casa } = useCasa();
  const { load } = useLoadByCasa();
  const toast = useToast();
  const [entrepots, setEntrepots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingEntrepot, setEditingEntrepot] = useState(null);
  const [confirm, setConfirm] = useState({ open: false, item: null });

  const loadEntrepots = async () => {
    setLoading(true);
    try {
      const data = await load(
        () => apiService.getEntrepots(),
        (id) => apiService.getEntrepotsByCasa(id)
      );
      setEntrepots(data);
    } catch (error) {
      toast.error('Impossible de charger les entrepôts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadEntrepots(); }, [casaId]);
  useEffect(() => { if (window.feather) window.feather.replace(); }, [showForm, entrepots]);

  const columns = [
    { key: 'id', title: 'ID', width: '80px' },
    { key: 'nomEntrepot', title: 'Nom', width: '200px' },
    { key: 'localisation', title: 'Localisation', width: '250px' },
    { key: 'casaDTO', title: 'Entreprise', width: '150px', render: (v) => v?.nom || '-' },
  ];

  const formFields = [
    { name: 'nomEntrepot', label: "Nom de l'entrepôt", type: 'text', required: true, placeholder: 'Ex: Entrepôt principal', fullWidth: true },
    { name: 'localisation', label: 'Localisation', type: 'text', required: true, placeholder: 'Ex: Zone industrielle, Dakar', fullWidth: true },
  ];

  const handleCreate = () => {
    if (!casaId) { toast.warning('Sélectionnez une entreprise avant de créer un entrepôt'); return; }
    setEditingEntrepot(null); setShowForm(true);
  };
  const handleEdit = (ep) => { setEditingEntrepot(ep); setShowForm(true); };
  const handleDelete = (ep) => setConfirm({ open: true, item: ep });

  const handleConfirmDelete = async () => {
    try {
      await apiService.deleteEntrepot(confirm.item.id);
      toast.success(`Entrepôt "${confirm.item.nomEntrepot}" supprimé`);
      loadEntrepots();
    } catch (error) {
      toast.error("Erreur lors de la suppression de l'entrepôt");
    } finally {
      setConfirm({ open: false, item: null });
    }
  };

  const handleFormSubmit = async (formData) => {
    try {
      const payload = { ...formData, casaDTO: casa ? { id: casaId } : null };
      if (editingEntrepot) {
        await apiService.updateEntrepot(editingEntrepot.id, payload);
        toast.success('Entrepôt mis à jour avec succès');
      } else {
        await apiService.createEntrepot(payload);
        toast.success('Entrepôt créé avec succès');
      }
      setShowForm(false);
      setEditingEntrepot(null);
      loadEntrepots();
    } catch (error) {
      toast.error("Erreur lors de l'enregistrement de l'entrepôt");
    }
  };

  const handleFormCancel = () => { setShowForm(false); setEditingEntrepot(null); };

  return (
    <div className="grid grid-cols-12 gap-6">
      {!casaId && <NoCasaWarning />}

      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Gestion des Entrepôts</h2>
          <button onClick={handleCreate} className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto">
            <i data-feather="plus" className="w-4 h-4 mr-2"></i>
            Nouvel Entrepôt
          </button>
        </div>
      </div>

      {showForm && (
        <div className="col-span-12">
          <Form
            title={editingEntrepot ? "Modifier l'entrepôt" : "Ajouter un entrepôt"}
            fields={formFields}
            initialData={editingEntrepot || {}}
            onSubmit={handleFormSubmit}
            onCancel={handleFormCancel}
            submitText={editingEntrepot ? 'Mettre à jour' : 'Ajouter'}
          />
        </div>
      )}

      <ConfirmDialog
        isOpen={confirm.open}
        title="Supprimer l'entrepôt"
        message={`Êtes-vous sûr de vouloir supprimer "${confirm.item?.nomEntrepot}" ? Cette action est irréversible.`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirm({ open: false, item: null })}
      />

      <div className="col-span-12">
        <Table
          data={entrepots}
          columns={columns}
          loading={loading}
          title="Liste des entrepôts"
          onEdit={handleEdit}
          onDelete={handleDelete}
          searchable={true}
          searchPlaceholder="Rechercher un entrepôt..."
          emptyMessage="Aucun entrepôt trouvé"
          pagination={true}
          pageSize={10}
        />
      </div>
    </div>
  );
};

export default Entrepots;
 */