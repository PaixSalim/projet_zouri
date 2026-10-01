import React, { useState, useEffect } from 'react';

const STATUTS = ['EN_ATTENTE', 'APPROUVE', 'REFUSE'];

const CategorieDepenses = () => {
  const { casaId, casa } = useCasa();
  const { load } = useLoadByCasa();
  const toast = useToast();
  const [conges, setCategorieDepenses] = useState([]);
  const [employes, setEmployes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingConge, setEditingConge] = useState(null);
  const [confirm, setConfirm] = useState({ open: false, item: null });

  const loadCategorieDepenses = async () => {
    setLoading(true);
    try {
      const [data, empData] = await Promise.all([
        load(() => apiService.getCategorieDepenses(), (id) => apiService.getCategorieDepensesByCasa(id)),
        load(() => apiService.getEmployes(), (id) => apiService.getEmployesByCasa(id)),
      ]);
      setCategorieDepenses(data);
      setEmployes(empData);
    } catch (error) {
      toast.error('Impossible de charger les congés');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadCategorieDepenses(); }, [casaId]);
  useEffect(() => { if (window.feather) window.feather.replace(); }, [showForm, conges]);

  const columns = [
    { key: 'id', title: 'ID', width: '60px' },
    { key: 'casa', title: 'Entreprise', render: (v) => v?.intituleCasa || '-', width: '150px' },
    { key: 'employe', title: 'Employé', width: '200px', render: (v) => v?.prenom && v?.nom ? `${v.prenom} ${v.nom}` : v?.nom || '-' },
    { key: 'dateDebut', title: 'Début', type: 'date', width: '120px' },
    { key: 'dateFin', title: 'Fin', type: 'date', width: '120px' },
    { key: 'motif', title: 'Motif', width: '250px' },
    { key: 'statut', title: 'Statut', width: '120px', render: (v) => {
        const colors = { EN_ATTENTE: 'text-yellow-600', APPROUVE: 'text-green-600', REFUSE: 'text-red-500' };
        return <span className={colors[v] || ''}>{v || '-'}</span>;
      }
    },
  ];

  const formFields = [
    { name: 'employeId', label: 'Employé', type: 'select', required: true, options: employes.map(e => ({ value: e.id, label: `${e.prenom || ''} ${e.nom || ''}`.trim() || e.nom })) },
    { name: 'dateDebut', label: 'Date début', type: 'date', required: true },
    { name: 'dateFin', label: 'Date fin', type: 'date', required: true },
    { name: 'motif', label: 'Motif', type: 'textarea', required: true, placeholder: 'Raison du congé...', rows: 3, fullWidth: true },
    { name: 'statut', label: 'Statut', type: 'select', required: true, options: STATUTS.map(s => ({ value: s, label: s })) },
  ];

  const handleCreate = () => {
    if (!casaId) { toast.warning('Sélectionnez une entreprise'); return; }
    setEditingConge(null); setShowForm(true);
  };
  const handleEdit = (c) => { setEditingConge(c); setShowForm(true); };
  const handleDelete = (c) => setConfirm({ open: true, item: c });

  const handleConfirmDelete = async () => {
    try {
      await apiService.deleteConge(confirm.item.id);
      toast.success('Congé supprimé');
      loadCategorieDepenses();
    } catch (error) { toast.error('Erreur');
    } finally { setConfirm({ open: false, item: null }); }
  };

  const getInitialData = () => {
    if (editingConge) {
      return {
        ...editingConge,
        employeId: editingConge.employe?.id || '',
        dateDebut: editingConge.dateDebut ? new Date(editingConge.dateDebut).toISOString().split('T')[0] : '',
        dateFin: editingConge.dateFin ? new Date(editingConge.dateFin).toISOString().split('T')[0] : '',
      };
    }
    return { dateDebut: '', dateFin: '', motif: '', statut: 'EN_ATTENTE', employeId: '' };
  };

  const handleFormSubmit = async (formData) => {
    try {
      const payload = {
        dateDebut: formData.dateDebut,
        dateFin: formData.dateFin,
        motif: formData.motif,
        statut: formData.statut,
        employe: formData.employeId ? { id: formData.employeId } : null,
        casa: casa ? { id: casaId } : null,
      };
      if (editingConge) {
        await apiService.updateConge(editingConge.id, payload);
        toast.success('Congé mis à jour');
      } else {
        await apiService.createConge(payload);
        toast.success('Congé créé');
      }
      setShowForm(false); setEditingConge(null); loadCategorieDepenses();
    } catch (error) { toast.error("Erreur lors de l'enregistrement"); }
  };

  const handleFormCancel = () => { setShowForm(false); setEditingConge(null); };

  return (
    <div className="grid grid-cols-12 gap-6">
      {!casaId && <NoCasaWarning />}
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Gestion des Congés</h2>
          <button onClick={handleCreate} className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto">
            <i data-feather="plus" className="w-4 h-4 mr-2"></i>Nouveau Congé
          </button>
        </div>
      </div>
      {showForm && (
        <div className="col-span-12">
          <Form title={editingConge ? 'Modifier le congé' : 'Ajouter un congé'} fields={formFields}
            initialData={getInitialData()} onSubmit={handleFormSubmit} onCancel={handleFormCancel}
            submitText={editingConge ? 'Mettre à jour' : 'Ajouter'} />
        </div>
      )}
      <ConfirmDialog isOpen={confirm.open} title="Supprimer le congé" message="Confirmer la suppression ?" onConfirm={handleConfirmDelete} onCancel={() => setConfirm({ open: false, item: null })} />
      <div className="col-span-12">
        <Table data={conges} columns={columns} loading={loading} title="Liste des congés" onEdit={handleEdit} onDelete={handleDelete} searchable={true} searchPlaceholder="Rechercher..." emptyMessage="Aucun congé" pagination={true} pageSize={10} />
      </div>
    </div>
  );
};

export default CategorieDepenses;
