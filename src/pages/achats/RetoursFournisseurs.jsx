import React, { useState, useEffect } from 'react';

const RetoursFournisseurs = () => {
  const { casaId, casa } = useCasa();
  const { load } = useLoadByCasa();
  const toast = useToast();
  const [retours, setRetours] = useState([]);
  const [fournisseurs, setFournisseurs] = useState([]);
  const [produits, setProduits] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirm, setConfirm] = useState({ open: false, item: null });

  const loadData = async () => {
    setLoading(true);
    try { setRetours(await load(() => apiService.getRetoursFournisseurs(), (id) => apiService.getRetoursFournisseursByCasa(id))); } catch (error) { toast.error('Impossible');
    } finally { setLoading(false); }
  };

  const loadRefs = async () => {
    try {
      setFournisseurs(await load(() => apiService.getFournisseurs(), (id) => apiService.getFournisseursByCasa(id)));
      setProduits(await load(() => apiService.getProduits(), (id) => apiService.getProduitsByCasa(id)));
    } catch {}
  };

  useEffect(() => { loadData(); loadRefs(); }, [casaId]);
  useEffect(() => { if (window.feather) window.feather.replace(); }, [showForm, retours]);

  const columns = [
    { key: 'id', title: 'ID', width: '60px' },
    { key: 'casa', title: 'Entreprise', render: (v) => v?.intituleCasa || '-', width: '150px' },
    { key: 'dateRetour', title: 'Date', type: 'datetime', width: '150px' },
    { key: 'fournisseur', title: 'Fournisseur', width: '150px', render: (v) => v?.nomFournisseur || '-' },
    { key: 'produit', title: 'Produit', width: '150px', render: (v) => v?.libelle || '-' },
    { key: 'quantite', title: 'Qté', width: '80px' },
  ];

  const formFields = [
    { name: 'dateRetour', label: 'Date retour', type: 'date', required: true },
    { name: 'fournisseurId', label: 'Fournisseur', type: 'select', required: true, options: fournisseurs.map(f => ({ value: f.id, label: f.nomFournisseur || `#${f.id}` })) },
    { name: 'produitId', label: 'Produit', type: 'select', required: true, options: produits.map(p => ({ value: p.id, label: p.libelle || `#${p.id}` })) },
    { name: 'quantite', label: 'Quantité', type: 'number', required: true, min: '1' },
  ];

  const handleCreate = () => { if (!casaId) return; setEditing(null); setShowForm(true); };
  const handleEdit = (r) => { setEditing(r); setShowForm(true); };
  const handleDelete = (r) => setConfirm({ open: true, item: r });

  const hdlConfirmDel = async () => {
    try { await apiService.deleteRetourFournisseur(confirm.item.id); toast.success('Supprimé'); loadData(); } catch { toast.error('Erreur');
    } finally { setConfirm({ open: false, item: null }); }
  };

  const hdlSubmit = async (d) => {
    try {
      const p = { dateRetour: d.dateRetour ? new Date(d.dateRetour).toISOString() : null, fournisseur: d.fournisseurId ? { id: d.fournisseurId } : null, produit: d.produitId ? { id: d.produitId } : null, quantite: parseInt(d.quantite) || 0, casa: casa ? { id: casaId } : null };
      if (editing) { await apiService.updateRetourFournisseur(editing.id, p); toast.success('Mise à jour'); }
      else { await apiService.createRetourFournisseur(p); toast.success('Créé'); }
      setShowForm(false); setEditing(null); loadData();
    } catch (error) { toast.error("Erreur"); }
  };

  return (
    <div className="grid grid-cols-12 gap-6">
      {!casaId && <NoCasaWarning />}
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Retours Fournisseurs</h2>
          <button onClick={handleCreate} className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto"><i data-feather="plus" className="w-4 h-4 mr-2"></i>Nouveau Retour</button>
        </div>
      </div>
      {showForm && <div className="col-span-12"><Form title={editing ? 'Modifier' : 'Ajouter'} fields={formFields} initialData={editing ? { ...editing, dateRetour: editing.dateRetour?.split('T')[0] || '', fournisseurId: editing.fournisseur?.id || '', produitId: editing.produit?.id || '' } : {}} onSubmit={hdlSubmit} onCancel={() => setShowForm(false)} submitText={editing ? 'Mettre à jour' : 'Ajouter'} /></div>}
      <ConfirmDialog isOpen={confirm.open} title="Supprimer" message="Confirmer ?" onConfirm={hdlConfirmDel} onCancel={() => setConfirm({ open: false, item: null })} />
      <div className="col-span-12"><Table data={retours} columns={columns} loading={loading} title="Liste" onEdit={handleEdit} onDelete={handleDelete} searchable={true} searchPlaceholder="Rechercher..." emptyMessage="Aucun" pagination={true} pageSize={10} /></div>
    </div>
  );
};

export default RetoursFournisseurs;
