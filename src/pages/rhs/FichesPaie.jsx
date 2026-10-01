import React, { useState, useEffect } from 'react';

const FichesPaie = () => {
  const { casaId, casa } = useCasa();
  const { load } = useLoadByCasa();
  const toast = useToast();
  const [fiches, setFiches] = useState([]);
  const [employes, setEmployes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingFiche, setEditingFiche] = useState(null);
  const [confirm, setConfirm] = useState({ open: false, item: null });

  const loadFiches = async () => {
    setLoading(true);
    try {
      const data = await load(() => apiService.getFichesPaie(), (id) => apiService.getFichesPaieByCasa(id));
      setFiches(data);
    } catch (error) {
      toast.error('Impossible de charger les fiches de paie');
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

  useEffect(() => { loadFiches(); loadEmployes(); }, [casaId]);
  useEffect(() => { if (window.feather) window.feather.replace(); }, [showForm, fiches]);

  const columns = [
    { key: 'id', title: 'ID', width: '60px' },
    { key: 'casa', title: 'Entreprise', render: (v) => v?.intituleCasa || '-', width: '150px' },
    { key: 'employe', title: 'Employé', width: '150px', render: (v) => v ? `${v.prenom || ''} ${v.nom || ''}`.trim() || '-' : '-' },
    { key: 'mois', title: 'Mois', width: '70px', render: (v) => v || '-' },
    { key: 'annee', title: 'Année', width: '70px', render: (v) => v || '-' },
    { key: 'salaireBase', title: 'Base', type: 'currency', width: '110px' },
    { key: 'primes', title: 'Primes', type: 'currency', width: '100px' },
    { key: 'retenues', title: 'Retenues', type: 'currency', width: '100px' },
    { key: 'salaireNet', title: 'Net', type: 'currency', width: '110px' },
  ];

  const formFields = [
    { name: 'employeId', label: 'Employé', type: 'select', required: true, options: employes.map(e => ({ value: e.id, label: `${e.prenom || ''} ${e.nom || ''}`.trim() || `#${e.id}` })) },
    { name: 'mois', label: 'Mois', type: 'number', required: true, min: '1', max: '12', placeholder: '1-12' },
    { name: 'annee', label: 'Année', type: 'number', required: true, min: '2020', max: '2100', placeholder: '2024' },
    { name: 'salaireBase', label: 'Salaire de base', type: 'number', required: true, step: '0.01', min: '0', placeholder: '0.00' },
    { name: 'primes', label: 'Primes', type: 'number', step: '0.01', min: '0', placeholder: '0.00' },
    { name: 'retenues', label: 'Retenues', type: 'number', step: '0.01', min: '0', placeholder: '0.00' },
    { name: 'salaireNet', label: 'Salaire net', type: 'number', required: true, step: '0.01', min: '0', placeholder: '0.00' },
  ];

  const handleCreate = () => {
    if (!casaId) { toast.warning('Sélectionnez une entreprise'); return; }
    setEditingFiche(null); setShowForm(true);
  };
  const handleEdit = (f) => { setEditingFiche(f); setShowForm(true); };
  const handleDelete = (f) => setConfirm({ open: true, item: f });

  const handleConfirmDelete = async () => {
    try {
      await apiService.deleteFichePaie(confirm.item.id);
      toast.success('Fiche de paie supprimée');
      loadFiches();
    } catch (error) { toast.error('Erreur');
    } finally { setConfirm({ open: false, item: null }); }
  };

  const handleFormSubmit = async (formData) => {
    try {
      const payload = {
        mois: parseInt(formData.mois) || 0,
        annee: parseInt(formData.annee) || 0,
        salaireBase: parseFloat(formData.salaireBase) || 0,
        primes: parseFloat(formData.primes) || 0,
        retenues: parseFloat(formData.retenues) || 0,
        salaireNet: parseFloat(formData.salaireNet) || 0,
        employe: formData.employeId ? { id: formData.employeId } : null,
        casa: casa ? { id: casaId } : null,
      };
      if (editingFiche) {
        await apiService.updateFichePaie(editingFiche.id, payload);
        toast.success('Fiche mise à jour');
      } else {
        await apiService.createFichePaie(payload);
        toast.success('Fiche de paie créée');
      }
      setShowForm(false); setEditingFiche(null); loadFiches();
    } catch (error) { toast.error("Erreur lors de l'enregistrement"); }
  };

  const handleFormCancel = () => { setShowForm(false); setEditingFiche(null); };

  return (
    <div className="grid grid-cols-12 gap-6">
      {!casaId && <NoCasaWarning />}
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Fiches de Paie</h2>
          <button onClick={handleCreate} className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto">
            <i data-feather="plus" className="w-4 h-4 mr-2"></i>Nouvelle Fiche
          </button>
        </div>
      </div>
      {showForm && (
        <div className="col-span-12">
          <Form title={editingFiche ? 'Modifier la fiche' : 'Ajouter une fiche de paie'} fields={formFields}
            initialData={editingFiche ? { ...editingFiche, employeId: editingFiche.employe?.id || '' } : {}}
            onSubmit={handleFormSubmit} onCancel={handleFormCancel} submitText={editingFiche ? 'Mettre à jour' : 'Ajouter'} />
        </div>
      )}
      <ConfirmDialog isOpen={confirm.open} title="Supprimer" message="Confirmer la suppression ?" onConfirm={handleConfirmDelete} onCancel={() => setConfirm({ open: false, item: null })} />
      <div className="col-span-12">
        <Table data={fiches} columns={columns} loading={loading} title="Liste des fiches de paie" onEdit={handleEdit} onDelete={handleDelete} searchable={true} searchPlaceholder="Rechercher..." emptyMessage="Aucune fiche" pagination={true} pageSize={15} />
      </div>
    </div>
  );
};

export default FichesPaie;
