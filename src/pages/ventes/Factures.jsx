import React, { useState, useEffect } from 'react';

const ETATS = ['BROUILLON', 'EMISE', 'PAYEE', 'ANNULEE'];

const Factures = () => {
  const { casaId, casa } = useCasa();
  const { load } = useLoadByCasa();
  const toast = useToast();
  const [factures, setFactures] = useState([]);
  const [ventes, setVentes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingFacture, setEditingFacture] = useState(null);
  const [confirm, setConfirm] = useState({ open: false, item: null });

  const loadFactures = async () => {
    setLoading(true);
    try {
      const data = await load(() => apiService.getFactures(), (id) => apiService.getFacturesByCasa(id));
      setFactures(data);
    } catch (error) {
      toast.error('Impossible de charger les factures');
    } finally {
      setLoading(false);
    }
  };

  const loadVentes = async () => {
    try {
      setVentes(await load(() => apiService.getVentes(), (id) => apiService.getVentesByCasa(id)));
    } catch (error) {
      toast.warning('Impossible de charger les ventes');
    }
  };

  useEffect(() => { loadFactures(); loadVentes(); }, [casaId]);
  useEffect(() => { if (window.feather) window.feather.replace(); }, [showForm, factures]);

  const columns = [
    { key: 'id', title: 'ID', width: '60px' },
    { key: 'casa', title: 'Entreprise', render: (v) => v?.intituleCasa || '-', width: '150px' },
    { key: 'numFacture', title: 'N° Facture', width: '150px' },
    { key: 'dateFacture', title: 'Date', type: 'datetime', width: '150px' },
    { key: 'montantTTC', title: 'Montant TTC', type: 'currency', width: '120px' },
    { key: 'etat', title: 'Statut', width: '120px', render: (v) => {
        const colors = { BROUILLON: 'text-gray-500', EMISE: 'text-blue-600', PAYEE: 'text-green-600', ANNULEE: 'text-red-500' };
        return <span className={colors[v] || ''}>{v || '-'}</span>;
      }
    },
    { key: 'vente', title: 'Vente', width: '120px', render: (v) => v?.codeVente || '-' },
  ];

  const formFields = [
    { name: 'numFacture', label: 'N° Facture', type: 'text', required: true, placeholder: 'Ex: FAC-001' },
    { name: 'dateFacture', label: 'Date facture', type: 'date', required: true },
    { name: 'montantTTC', label: 'Montant TTC', type: 'number', required: true, step: '0.01', min: '0', placeholder: '0.00' },
    { name: 'etat', label: 'État', type: 'select', required: true, options: ETATS.map(e => ({ value: e, label: e })) },
    { name: 'venteId', label: 'Vente liée', type: 'select', options: [{ value: '', label: 'Aucune' }, ...ventes.map(v => ({ value: v.id, label: v.codeVente || `#${v.id}` }))] },
  ];

  const handleCreate = () => {
    if (!casaId) { toast.warning('Sélectionnez une entreprise'); return; }
    setEditingFacture(null); setShowForm(true);
  };
  const handleEdit = (f) => { setEditingFacture(f); setShowForm(true); };
  const handleDelete = (f) => setConfirm({ open: true, item: f });

  const handleConfirmDelete = async () => {
    try {
      await apiService.deleteFacture(confirm.item.id);
      toast.success('Facture supprimée');
      loadFactures();
    } catch (error) {
      toast.error('Erreur lors de la suppression');
    } finally {
      setConfirm({ open: false, item: null });
    }
  };

  const handleFormSubmit = async (formData) => {
    try {
      const payload = {
        numFacture: formData.numFacture,
        dateFacture: formData.dateFacture ? new Date(formData.dateFacture).toISOString() : null,
        montantTTC: parseFloat(formData.montantTTC) || 0,
        etat: formData.etat,
        vente: formData.venteId ? { id: formData.venteId } : null,
        casa: casa ? { id: casaId } : null,
      };
      if (editingFacture) {
        await apiService.updateFacture(editingFacture.id, payload);
        toast.success('Facture mise à jour');
      } else {
        await apiService.createFacture(payload);
        toast.success('Facture créée');
      }
      setShowForm(false);
      setEditingFacture(null);
      loadFactures();
    } catch (error) {
      toast.error("Erreur lors de l'enregistrement");
    }
  };

  const handleFormCancel = () => { setShowForm(false); setEditingFacture(null); };

  const handleChangerStatut = async (facture, nouvelEtat) => {
    try {
      await apiService.updateFactureStatut(facture.id, nouvelEtat);
      toast.success(`Statut changé à ${nouvelEtat}`);
      loadFactures();
    } catch (error) {
      toast.error('Erreur lors du changement de statut');
    }
  };

  return (
    <div className="grid grid-cols-12 gap-6">
      {!casaId && <NoCasaWarning />}

      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Gestion des Factures</h2>
          <button onClick={handleCreate} className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto">
            <i data-feather="plus" className="w-4 h-4 mr-2"></i>Nouvelle Facture
          </button>
        </div>
      </div>

      {showForm && (
        <div className="col-span-12">
          <Form
            title={editingFacture ? 'Modifier la facture' : 'Ajouter une facture'}
            fields={formFields}
            initialData={editingFacture ? {
              ...editingFacture,
              dateFacture: editingFacture.dateFacture?.split('T')[0] || '',
              venteId: editingFacture.vente?.id || '',
            } : {}}
            onSubmit={handleFormSubmit}
            onCancel={handleFormCancel}
            submitText={editingFacture ? 'Mettre à jour' : 'Ajouter'}
          />
        </div>
      )}

      <ConfirmDialog
        isOpen={confirm.open}
        title="Supprimer la facture"
        message={`Êtes-vous sûr de vouloir supprimer la facture "${confirm.item?.numFacture}" ?`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirm({ open: false, item: null })}
      />

      <div className="col-span-12">
        <Table
          data={factures}
          columns={columns}
          loading={loading}
          title="Liste des factures"
          onEdit={handleEdit}
          onDelete={handleDelete}
          searchable={true}
          searchPlaceholder="Rechercher une facture..."
          emptyMessage="Aucune facture trouvée"
          pagination={true}
          pageSize={10}
        />
      </div>
    </div>
  );
};

export default Factures;
