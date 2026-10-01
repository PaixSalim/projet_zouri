import React, { useState, useEffect } from 'react';

const Receptions = () => {
  const { casaId, casa } = useCasa();
  const { load } = useLoadByCasa();
  const toast = useToast();
  const [receptions, setReceptions] = useState([]);
  const [commandes, setCommandes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirm, setConfirm] = useState({ open: false, item: null });

  const loadData = async () => {
    setLoading(true);
    try { setReceptions(await load(() => apiService.getReceptions(), (id) => apiService.getReceptionsByCasa(id))); } catch (error) { toast.error('Impossible');
    } finally { setLoading(false); }
  };

  const loadCommandes = async () => {
    try { setCommandes(await load(() => apiService.getCommandesFournisseurs(), (id) => apiService.getCommandesFournisseursByCasa(id))); } catch {}
  };

  useEffect(() => { loadData(); loadCommandes(); }, [casaId]);
  useEffect(() => { if (window.feather) window.feather.replace(); }, [showForm, receptions]);

  const columns = [
    { key: 'id', title: 'ID', width: '60px' },
    { key: 'casa', title: 'Entreprise', render: (v) => v?.intituleCasa || '-', width: '150px' },
    { key: 'dateReception', title: 'Date', type: 'datetime', width: '150px' },
    { key: 'commande', title: 'Commande', width: '150px', render: (v) => v?.numCommande || '-' },
  ];

  const formFields = [
    { name: 'dateReception', label: 'Date réception', type: 'date', required: true },
    { name: 'commandeId', label: 'Commande', type: 'select', required: true, options: commandes.map(c => ({ value: c.id, label: c.numCommande || `#${c.id}` })) },
  ];

  const handleCreate = () => { if (!casaId) return; setEditing(null); setShowForm(true); };
  const handleEdit = (r) => { setEditing(r); setShowForm(true); };
  const handleDelete = (r) => setConfirm({ open: true, item: r });

  const hdlConfirmDel = async () => {
    try { await apiService.deleteReception(confirm.item.id); toast.success('Supprimée'); loadData(); } catch { toast.error('Erreur');
    } finally { setConfirm({ open: false, item: null }); }
  };

  const hdlSubmit = async (d) => {
    try {
      const p = { dateReception: d.dateReception ? new Date(d.dateReception).toISOString() : null, commande: d.commandeId ? { id: d.commandeId } : null, casa: casa ? { id: casaId } : null };
      if (editing) { await apiService.updateReception(editing.id, p); toast.success('Mise à jour'); }
      else { await apiService.createReception(p); toast.success('Créée'); }
      setShowForm(false); setEditing(null); loadData();
    } catch (error) { toast.error("Erreur"); }
  };

  return (
    <div className="grid grid-cols-12 gap-6">
      {!casaId && <NoCasaWarning />}
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Réceptions</h2>
          <button onClick={handleCreate} className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto"><i data-feather="plus" className="w-4 h-4 mr-2"></i>Nouvelle</button>
        </div>
      </div>
      {showForm && <div className="col-span-12"><Form title={editing ? 'Modifier' : 'Ajouter'} fields={formFields} initialData={editing ? { ...editing, dateReception: editing.dateReception?.split('T')[0] || '', commandeId: editing.commande?.id || '' } : {}} onSubmit={hdlSubmit} onCancel={() => setShowForm(false)} submitText={editing ? 'Mettre à jour' : 'Ajouter'} /></div>}
      <ConfirmDialog isOpen={confirm.open} title="Supprimer" message="Confirmer ?" onConfirm={hdlConfirmDel} onCancel={() => setConfirm({ open: false, item: null })} />
      <div className="col-span-12"><Table data={receptions} columns={columns} loading={loading} title="Liste" onEdit={handleEdit} onDelete={handleDelete} searchable={true} searchPlaceholder="Rechercher..." emptyMessage="Aucune" pagination={true} pageSize={10} /></div>
    </div>
  );
};

export default Receptions;
