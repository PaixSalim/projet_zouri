import React, { useState, useEffect } from 'react';

const Presences = () => {
  const { casaId, casa } = useCasa();
  const { load } = useLoadByCasa();
  const toast = useToast();
  const [presences, setPresences] = useState([]);
  const [employes, setEmployes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingPresence, setEditingPresence] = useState(null);
  const [confirm, setConfirm] = useState({ open: false, item: null });

  const loadPresences = async () => {
    setLoading(true);
    try {
      const data = await load(() => apiService.getPresences(), (id) => apiService.getPresencesByCasa(id));
      setPresences(data);
    } catch (error) {
      toast.error('Impossible de charger les présences');
    } finally {
      setLoading(false);
    }
  };

  const loadEmployes = async () => {
    try {
      const data = await load(() => apiService.getEmployes(), (id) => apiService.getEmployesByCasa(id));
      setEmployes(data);
    } catch {}
  };

  useEffect(() => { loadPresences(); loadEmployes(); }, [casaId]);
  useEffect(() => { if (window.feather) window.feather.replace(); }, [showForm, presences]);

  const columns = [
    { key: 'id', title: 'ID', width: '60px' },
    { key: 'casa', title: 'Entreprise', render: (v) => v?.intituleCasa || '-', width: '150px' },
    { key: 'date', title: 'Date', type: 'date', width: '120px' },
    { key: 'heureArrivee', title: 'Arrivée', width: '100px', render: (v) => v || '-' },
    { key: 'heureDepart', title: 'Départ', width: '100px', render: (v) => v || '-' },
    { key: 'employe', title: 'Employé', width: '180px', render: (v) => v ? `${v.prenom || ''} ${v.nom || ''}`.trim() || '-' : '-' },
  ];

  const formFields = [
    { name: 'date', label: 'Date', type: 'date', required: true },
    { name: 'heureArrivee', label: 'Heure arrivée', type: 'time', required: true },
    { name: 'heureDepart', label: 'Heure départ', type: 'time' },
    { name: 'employeId', label: 'Employé', type: 'select', required: true, options: employes.map(e => ({ value: e.id, label: `${e.prenom || ''} ${e.nom || ''}`.trim() || `#${e.id}` })) },
  ];

  const handleCreate = () => {
    if (!casaId) { toast.warning('Sélectionnez une entreprise'); return; }
    setEditingPresence(null); setShowForm(true);
  };
  const handleEdit = (p) => { setEditingPresence(p); setShowForm(true); };
  const handleDelete = (p) => setConfirm({ open: true, item: p });

  const handleConfirmDelete = async () => {
    try {
      await apiService.deletePresence(confirm.item.id);
      toast.success('Présence supprimée');
      loadPresences();
    } catch (error) { toast.error('Erreur');
    } finally { setConfirm({ open: false, item: null }); }
  };

  const handleFormSubmit = async (formData) => {
    try {
      const payload = {
        date: formData.date,
        heureArrivee: formData.heureArrivee,
        heureDepart: formData.heureDepart || null,
        employe: formData.employeId ? { id: formData.employeId } : null,
        casa: casa ? { id: casaId } : null,
      };
      if (editingPresence) {
        await apiService.updatePresence(editingPresence.id, payload);
        toast.success('Présence mise à jour');
      } else {
        await apiService.createPresence(payload);
        toast.success('Présence enregistrée');
      }
      setShowForm(false); setEditingPresence(null); loadPresences();
    } catch (error) { toast.error("Erreur lors de l'enregistrement"); }
  };

  const handleFormCancel = () => { setShowForm(false); setEditingPresence(null); };

  return (
    <div className="grid grid-cols-12 gap-6">
      {!casaId && <NoCasaWarning />}
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Gestion des Présences</h2>
          <button onClick={handleCreate} className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto">
            <i data-feather="plus" className="w-4 h-4 mr-2"></i>Nouvelle Présence
          </button>
        </div>
      </div>
      {showForm && (
        <div className="col-span-12">
          <Form title={editingPresence ? 'Modifier la présence' : 'Ajouter une présence'} fields={formFields}
            initialData={editingPresence ? { ...editingPresence, employeId: editingPresence.employe?.id || '' } : {}}
            onSubmit={handleFormSubmit} onCancel={handleFormCancel} submitText={editingPresence ? 'Mettre à jour' : 'Ajouter'} />
        </div>
      )}
      <ConfirmDialog isOpen={confirm.open} title="Supprimer" message="Confirmer la suppression ?" onConfirm={handleConfirmDelete} onCancel={() => setConfirm({ open: false, item: null })} />
      <div className="col-span-12">
        <Table data={presences} columns={columns} loading={loading} title="Liste des présences" onEdit={handleEdit} onDelete={handleDelete} searchable={true} searchPlaceholder="Rechercher..." emptyMessage="Aucune présence" pagination={true} pageSize={15} />
      </div>
    </div>
  );
};

export default Presences;
