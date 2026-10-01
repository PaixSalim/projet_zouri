import React, { useState, useEffect } from 'react';

const MODES = ['ESPECES', 'CHEQUE', 'VIREMENT', 'CARTE_BANCAIRE', 'MOBILE_MONEY', 'STRIPE', 'PAYPAL'];

const Paiements = () => {
  const { casaId, casa } = useCasa();
  const { load } = useLoadByCasa();
  const toast = useToast();
  const [paiements, setPaiements] = useState([]);
  const [ventes, setVentes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingPaiement, setEditingPaiement] = useState(null);
  const [confirm, setConfirm] = useState({ open: false, item: null });

  const loadPaiements = async () => {
    setLoading(true);
    try {
      const data = await load(() => apiService.getPaiements(), (id) => apiService.getPaiementsByCasa(id));
      setPaiements(data);
    } catch (error) {
      toast.error('Impossible de charger les paiements');
    } finally {
      setLoading(false);
    }
  };

  const loadVentes = async () => {
    try { setVentes(await load(() => apiService.getVentes(), (id) => apiService.getVentesByCasa(id))); } catch {}
  };

  useEffect(() => { loadPaiements(); loadVentes(); }, [casaId]);
  useEffect(() => { if (window.feather) window.feather.replace(); }, [showForm, paiements]);

  const columns = [
    { key: 'id', title: 'ID', width: '60px' },
    { key: 'casa', title: 'Entreprise', render: (v) => v?.intituleCasa || '-', width: '150px' },
    { key: 'datePaiement', title: 'Date', type: 'datetime', width: '150px' },
    { key: 'montant', title: 'Montant', type: 'currency', width: '120px' },
    { key: 'modePaiement', title: 'Mode', width: '140px' },
    { key: 'vente', title: 'Vente', width: '120px', render: (v) => v?.codeVente || '-' },
  ];

  const formFields = [
    { name: 'datePaiement', label: 'Date paiement', type: 'date', required: true },
    { name: 'montant', label: 'Montant', type: 'number', required: true, step: '0.01', min: '0', placeholder: '0.00' },
    { name: 'modePaiement', label: 'Mode de paiement', type: 'select', required: true, options: MODES.map(m => ({ value: m, label: m })) },
    { name: 'venteId', label: 'Vente liée', type: 'select', required: true, options: ventes.map(v => ({ value: v.id, label: v.codeVente || `#${v.id}` })) },
  ];

  const handleCreate = () => {
    if (!casaId) { toast.warning('Sélectionnez une entreprise'); return; }
    setEditingPaiement(null); setShowForm(true);
  };
  const handleEdit = (p) => { setEditingPaiement(p); setShowForm(true); };
  const handleDelete = (p) => setConfirm({ open: true, item: p });

  const handleConfirmDelete = async () => {
    try {
      await apiService.deletePaiement(confirm.item.id);
      toast.success('Paiement supprimé');
      loadPaiements();
    } catch (error) { toast.error('Erreur lors de la suppression');
    } finally { setConfirm({ open: false, item: null }); }
  };

  const handleFormSubmit = async (formData) => {
    try {
      const payload = {
        datePaiement: formData.datePaiement ? new Date(formData.datePaiement).toISOString() : null,
        montant: parseFloat(formData.montant) || 0,
        modePaiement: formData.modePaiement,
        vente: formData.venteId ? { id: formData.venteId } : null,
        casa: casa ? { id: casaId } : null,
      };
      if (editingPaiement) {
        await apiService.updatePaiement(editingPaiement.id, payload);
        toast.success('Paiement mis à jour');
      } else {
        await apiService.createPaiement(payload);
        toast.success('Paiement enregistré');
      }
      setShowForm(false); setEditingPaiement(null); loadPaiements();
    } catch (error) { toast.error("Erreur lors de l'enregistrement"); }
  };

  const handleFormCancel = () => { setShowForm(false); setEditingPaiement(null); };

  return (
    <div className="grid grid-cols-12 gap-6">
      {!casaId && <NoCasaWarning />}
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Paiements Clients</h2>
          <button onClick={handleCreate} className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto">
            <i data-feather="plus" className="w-4 h-4 mr-2"></i>Nouveau Paiement
          </button>
        </div>
      </div>
      {showForm && (
        <div className="col-span-12">
          <Form title={editingPaiement ? 'Modifier le paiement' : 'Ajouter un paiement'} fields={formFields}
            initialData={editingPaiement ? { ...editingPaiement, datePaiement: editingPaiement.datePaiement?.split('T')[0] || '', venteId: editingPaiement.vente?.id || '' } : {}}
            onSubmit={handleFormSubmit} onCancel={handleFormCancel} submitText={editingPaiement ? 'Mettre à jour' : 'Ajouter'} />
        </div>
      )}
      <ConfirmDialog isOpen={confirm.open} title="Supprimer le paiement" message="Confirmer la suppression ?" onConfirm={handleConfirmDelete} onCancel={() => setConfirm({ open: false, item: null })} />
      <div className="col-span-12">
        <Table data={paiements} columns={columns} loading={loading} title="Liste des paiements" onEdit={handleEdit} onDelete={handleDelete} searchable={true} searchPlaceholder="Rechercher..." emptyMessage="Aucun paiement" pagination={true} pageSize={10} />
      </div>
    </div>
  );
};

export default Paiements;
