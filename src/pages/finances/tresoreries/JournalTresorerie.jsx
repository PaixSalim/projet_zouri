import React, { useState, useEffect } from 'react';

const JournalTresorerie = () => {
  const { casaId, casa } = useCasa();
  const { load } = useLoadByCasa();
  const toast = useToast();
  const [entries, setEntries] = useState([]);
  const [solde, setSolde] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [confirm, setConfirm] = useState({ open: false, item: null });

  const loadEntries = async () => {
    setLoading(true);
    try {
      const data = await load(() => apiService.getJournalTresorerie(), (id) => apiService.getJournalTresorerieByCasa(id));
      setEntries(data);
    } catch (error) { toast.error('Impossible de charger le journal');
    } finally { setLoading(false); }
  };

  const loadSolde = async () => {
    if (!casaId) return;
    try {
      const data = await apiService.getSoldeTresorerie(casaId);
      setSolde(data);
    } catch {}
  };

  useEffect(() => { loadEntries(); loadSolde(); }, [casaId]);
  useEffect(() => { if (window.feather) window.feather.replace(); }, [showForm, entries]);

  const columns = [
    { key: 'id', title: 'ID', width: '60px' },
    { key: 'casa', title: 'Entreprise', render: (v) => v?.intituleCasa || '-', width: '150px' },
    { key: 'dateOperation', title: 'Date', type: 'datetime', width: '150px' },
    { key: 'type', title: 'Type', width: '80px', render: (v) => {
        const colors = { ENTREE: 'text-green-600', SORTIE: 'text-red-600' };
        return <span className={colors[v] || ''}><strong>{v}</strong></span>;
      }
    },
    { key: 'montant', title: 'Montant', type: 'currency', width: '120px' },
    { key: 'reference', title: 'Référence', width: '150px' },
  ];

  const formFields = [
    { name: 'dateOperation', label: 'Date opération', type: 'date', required: true },
    { name: 'type', label: 'Type', type: 'select', required: true, options: [{ value: 'ENTREE', label: 'Entrée' }, { value: 'SORTIE', label: 'Sortie' }] },
    { name: 'montant', label: 'Montant', type: 'number', required: true, step: '0.01', min: '0', placeholder: '0.00' },
    { name: 'reference', label: 'Référence', type: 'text', placeholder: 'Ex: PAIE-001' },
  ];

  const handleCreate = () => {
    if (!casaId) { toast.warning('Sélectionnez une entreprise'); return; }
    setEditingEntry(null); setShowForm(true);
  };
  const handleEdit = (e) => { setEditingEntry(e); setShowForm(true); };
  const handleDelete = (e) => setConfirm({ open: true, item: e });

  const handleConfirmDelete = async () => {
    try {
      await apiService.deleteJournalTresorerie(confirm.item.id);
      toast.success('Entrée supprimée');
      loadEntries(); loadSolde();
    } catch (error) { toast.error('Erreur');
    } finally { setConfirm({ open: false, item: null }); }
  };

  const handleFormSubmit = async (formData) => {
    try {
      const payload = {
        dateOperation: formData.dateOperation ? new Date(formData.dateOperation).toISOString() : null,
        type: formData.type,
        montant: parseFloat(formData.montant) || 0,
        reference: formData.reference || '',
        casa: casa ? { id: casaId } : null,
      };
      if (editingEntry) {
        await apiService.updateJournalTresorerie(editingEntry.id, payload);
        toast.success('Mise à jour effectuée');
      } else {
        await apiService.createJournalTresorerie(payload);
        toast.success('Opération enregistrée');
      }
      setShowForm(false); setEditingEntry(null); loadEntries(); loadSolde();
    } catch (error) { toast.error("Erreur lors de l'enregistrement"); }
  };

  const handleFormCancel = () => { setShowForm(false); setEditingEntry(null); };

  return (
    <div className="grid grid-cols-12 gap-6">
      {!casaId && <NoCasaWarning />}

      {/* Solde */}
      <div className="col-span-12 lg:col-span-3">
        <div className="intro-y box p-5">
          <div className="text-gray-600 text-xs uppercase tracking-wide">Solde Trésorerie</div>
          <div className={`text-2xl font-medium mt-1 ${solde >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {solde !== null ? `${solde.toLocaleString('fr-FR')} FCFA` : '—'}
          </div>
        </div>
      </div>

      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Journal de Trésorerie</h2>
          <button onClick={handleCreate} className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto">
            <i data-feather="plus" className="w-4 h-4 mr-2"></i>Nouvelle Opération
          </button>
        </div>
      </div>

      {showForm && (
        <div className="col-span-12">
          <Form title={editingEntry ? "Modifier l'opération" : 'Nouvelle opération'} fields={formFields}
            initialData={editingEntry ? { ...editingEntry, dateOperation: editingEntry.dateOperation?.split('T')[0] || '' } : {}}
            onSubmit={handleFormSubmit} onCancel={handleFormCancel} submitText={editingEntry ? 'Mettre à jour' : 'Ajouter'} />
        </div>
      )}

      <ConfirmDialog isOpen={confirm.open} title="Supprimer" message="Confirmer la suppression ?" onConfirm={handleConfirmDelete} onCancel={() => setConfirm({ open: false, item: null })} />

      <div className="col-span-12">
        <Table data={entries} columns={columns} loading={loading} title="Journal de trésorerie" onEdit={handleEdit} onDelete={handleDelete} searchable={true} searchPlaceholder="Rechercher..." emptyMessage="Aucune opération" pagination={true} pageSize={15} />
      </div>
    </div>
  );
};

export default JournalTresorerie;
