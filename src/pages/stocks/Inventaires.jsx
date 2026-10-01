import React, { useState, useEffect } from 'react';

const Inventaires = () => {
  const { casaId, casa } = useCasa();
  const { load } = useLoadByCasa();
  const toast = useToast();
  const [inventaires, setInventaires] = useState([]);
  const [entrepots, setEntrepots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingInventaire, setEditingInventaire] = useState(null);
  const [confirm, setConfirm] = useState({ open: false, item: null });

  const loadInventaires = async () => {
    setLoading(true);
    try {
      const data = await load(() => apiService.getInventaires(), (id) => apiService.getInventairesByCasa(id));
      setInventaires(data);
    } catch (error) { toast.error('Impossible de charger les inventaires');
    } finally { setLoading(false); }
  };

  const loadEntrepots = async () => {
    try {
      const data = await load(() => apiService.getEntrepots(), (id) => apiService.getEntrepotsByCasa(id));
      setEntrepots(data);
    } catch (error) { /* silent */ }
  };

  useEffect(() => { loadInventaires(); loadEntrepots(); }, [casaId]);
  useEffect(() => { if (window.feather) window.feather.replace(); }, [showForm, inventaires]);

  const entrepotOptions = entrepots.map((e) => ({ value: e.id, label: e.nomEntrepot }));

  const columns = [
    { key: 'id', title: 'ID', width: '60px' },
    { key: 'casaDTO', title: 'Entreprise', render: (v) => v?.intituleCasa || '-', width: '150px' },
    { key: 'dateInventaire', title: 'Date', type: 'datetime', width: '160px' },
    { key: 'entrepotDTO', title: 'Entrepôt', width: '200px', render: (v) => v?.nomEntrepot || '-' },
    { key: 'nbLignes', title: 'Nb lignes', width: '100px' },
  ];

  const formFields = [
    { name: 'dateInventaire', label: 'Date inventaire', type: 'datetime-local', required: true },
    { name: 'entrepotDTO', label: 'Entrepôt', type: 'select', required: true, options: entrepotOptions },
  ];

  const handleCreate = () => {
    if (!casaId) { toast.warning('Sélectionnez une entreprise'); return; }
    setEditingInventaire(null); setShowForm(true);
  };
  const handleEdit = (i) => { setEditingInventaire(i); setShowForm(true); };
  const handleDelete = (i) => setConfirm({ open: true, item: i });

  const handleConfirmDelete = async () => {
    try {
      await apiService.deleteInventaire(confirm.item.id);
      toast.success('Inventaire supprimé');
      loadInventaires();
    } catch (error) { toast.error('Erreur');
    } finally { setConfirm({ open: false, item: null }); }
  };

  const handleFormSubmit = async (formData) => {
    try {
      const payload = {
        dateInventaire: formData.dateInventaire ? new Date(formData.dateInventaire).toISOString() : null,
        entrepotDTO: formData.entrepotDTO ? { id: formData.entrepotDTO } : null,
        casaDTO: casa ? { id: casaId } : null,
      };
      if (editingInventaire) {
        await apiService.updateInventaire(editingInventaire.id, payload);
        toast.success('Inventaire mis à jour');
      } else {
        await apiService.createInventaire(payload);
        toast.success('Inventaire créé');
      }
      setShowForm(false); setEditingInventaire(null); loadInventaires();
    } catch (error) { toast.error("Erreur lors de l'enregistrement"); }
  };

  const handleFormCancel = () => { setShowForm(false); setEditingInventaire(null); };

  return (
    <div className="grid grid-cols-12 gap-6">
      {!casaId && <NoCasaWarning />}
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Gestion des Inventaires</h2>
          <button onClick={handleCreate} className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto">
            <i data-feather="plus" className="w-4 h-4 mr-2"></i>Nouvel Inventaire
          </button>
        </div>
      </div>
      {showForm && (
        <div className="col-span-12">
          <Form title={editingInventaire ? "Modifier l'inventaire" : 'Ajouter un inventaire'} fields={formFields}
            initialData={editingInventaire ? { ...editingInventaire, dateInventaire: editingInventaire.dateInventaire ? editingInventaire.dateInventaire.slice(0, 16) : '', entrepotDTO: editingInventaire.entrepotDTO?.id || '' } : {}}
            onSubmit={handleFormSubmit} onCancel={handleFormCancel} submitText={editingInventaire ? 'Mettre à jour' : 'Ajouter'} />
        </div>
      )}
      <ConfirmDialog isOpen={confirm.open} title="Supprimer l'inventaire" message="Confirmer la suppression ?" onConfirm={handleConfirmDelete} onCancel={() => setConfirm({ open: false, item: null })} />
      <div className="col-span-12">
        <Table data={inventaires} columns={columns} loading={loading} title="Liste des inventaires" onEdit={handleEdit} onDelete={handleDelete} searchable={true} searchPlaceholder="Rechercher..." emptyMessage="Aucun inventaire" pagination={true} pageSize={10} />
      </div>
    </div>
  );
};

export default Inventaires;
