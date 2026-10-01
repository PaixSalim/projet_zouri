import React, { useState, useEffect } from 'react';

const FacturesFournisseurs = () => {
  const { casaId, casa } = useCasa();
  const { load } = useLoadByCasa();
  const toast = useToast();
  const [factures, setFactures] = useState([]);
  const [commandes, setCommandes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirm, setConfirm] = useState({ open: false, item: null });

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await load(() => apiService.getFacturesFournisseurs(), (id) => apiService.getFacturesFournisseursByCasa(id));
      setFactures(data);
    } catch (error) { toast.error('Impossible de charger');
    } finally { setLoading(false); }
  };

  const loadCommandes = async () => {
    try { setCommandes(await load(() => apiService.getCommandesFournisseurs(), (id) => apiService.getCommandesFournisseursByCasa(id))); } catch {}
  };

  useEffect(() => { loadData(); loadCommandes(); }, [casaId]);
  useEffect(() => { if (window.feather) window.feather.replace(); }, [showForm, factures]);

  const columns = [
    { key: 'id', title: 'ID', width: '60px' },
    { key: 'casaDTO', title: 'Entreprise', render: (v) => v?.intituleCasa || '-', width: '150px' },
    { key: 'numeroFacture', title: 'N° Facture', width: '150px' },
    { key: 'dateFacture', title: 'Date', type: 'datetime', width: '150px' },
    { key: 'montantTTC', title: 'Montant TTC', type: 'currency', width: '120px' },
    { key: 'commandeFournisseurDTO', title: 'Commande', width: '120px', render: (v) => v?.numCommande || '-' },
  ];

  const formFields = [
    { name: 'numeroFacture', label: 'N° Facture', type: 'text', required: true, placeholder: 'FAC-F-001' },
    { name: 'dateFacture', label: 'Date', type: 'date', required: true },
    { name: 'montantTTC', label: 'Montant TTC', type: 'number', required: true, step: '0.01', min: '0' },
    { name: 'commandeId', label: 'Commande liée', type: 'select', options: [{ value: '', label: 'Aucune' }, ...commandes.map(c => ({ value: c.id, label: c.numCommande || `#${c.id}` }))] },
  ];

  const handleCreate = () => { if (!casaId) return; setEditing(null); setShowForm(true); };
  const handleEdit = (f) => { setEditing(f); setShowForm(true); };
  const handleDelete = (f) => setConfirm({ open: true, item: f });

  const hdlConfirmDel = async () => {
    try { await apiService.deleteFactureFournisseur(confirm.item.id); toast.success('Supprimée'); loadData(); } catch { toast.error('Erreur');
    } finally { setConfirm({ open: false, item: null }); }
  };

  const hdlSubmit = async (d) => {
    try {
      const p = { numeroFacture: d.numeroFacture, dateFacture: d.dateFacture ? new Date(d.dateFacture).toISOString() : null, montantTTC: parseFloat(d.montantTTC) || 0, commandeFournisseurDTO: d.commandeId ? { id: d.commandeId } : null, casaDTO: casa ? { id: casaId } : null };
      if (editing) { await apiService.updateFactureFournisseur(editing.id, p); toast.success('Mise à jour'); }
      else { await apiService.createFactureFournisseur(p); toast.success('Créée'); }
      setShowForm(false); setEditing(null); loadData();
    } catch (error) { toast.error("Erreur"); }
  };

  return (
    <div className="grid grid-cols-12 gap-6">
      {!casaId && <NoCasaWarning />}
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Factures Fournisseurs</h2>
          <button onClick={handleCreate} className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto"><i data-feather="plus" className="w-4 h-4 mr-2"></i>Nouvelle</button>
        </div>
      </div>
      {showForm && <div className="col-span-12"><Form title={editing ? 'Modifier' : 'Ajouter'} fields={formFields} initialData={editing ? { ...editing, dateFacture: editing.dateFacture?.split('T')[0] || '', commandeId: editing.commandeFournisseurDTO?.id || '' } : {}} onSubmit={hdlSubmit} onCancel={() => setShowForm(false)} submitText={editing ? 'Mettre à jour' : 'Ajouter'} /></div>}
      <ConfirmDialog isOpen={confirm.open} title="Supprimer" message="Confirmer ?" onConfirm={hdlConfirmDel} onCancel={() => setConfirm({ open: false, item: null })} />
      <div className="col-span-12"><Table data={factures} columns={columns} loading={loading} title="Liste" onEdit={handleEdit} onDelete={handleDelete} searchable={true} searchPlaceholder="Rechercher..." emptyMessage="Aucune" pagination={true} pageSize={10} /></div>
    </div>
  );
};

export default FacturesFournisseurs;
