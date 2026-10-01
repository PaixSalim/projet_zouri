import React, { useState, useEffect } from 'react';

const Stocks = () => {
  const { casaId, casa } = useCasa();
  const { load } = useLoadByCasa();
  const toast = useToast();
  const [stocks, setStocks] = useState([]);
  const [produits, setProduits] = useState([]);
  const [entrepots, setEntrepots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [formMode, setFormMode] = useState(null);
  const [editingStock, setEditingStock] = useState(null);
  const [confirm, setConfirm] = useState({ open: false, item: null });

  const loadStocks = async () => {
    setLoading(true);
    try {
      const data = await load(() => apiService.getStocks(), (id) => apiService.getStocksByCasa(id));
      setStocks(data);
    } catch (error) {
      toast.error('Impossible de charger les stocks');
    } finally {
      setLoading(false);
    }
  };

  const loadProduits = async () => {
    try {
      const data = await load(() => apiService.getProduits(), (id) => apiService.getProduitsByCasa(id));
      setProduits(data);
    } catch (error) {
      toast.warning('Impossible de charger les produits');
    }
  };

  const loadEntrepots = async () => {
    try {
      const data = await load(() => apiService.getEntrepots(), (id) => apiService.getEntrepotsByCasa(id));
      setEntrepots(data);
    } catch (error) {
      toast.warning('Impossible de charger les entrepôts');
    }
  };

  useEffect(() => { loadStocks(); loadProduits(); loadEntrepots(); }, [casaId]);
  useEffect(() => { if (window.feather) window.feather.replace(); }, [showForm, stocks]);

  const columns = [
    { key: 'id', title: 'ID', width: '60px' },
    { key: 'casaDTO', title: 'Entreprise', render: (v) => v?.intituleCasa || '-', width: '150px' },
    { key: 'produit', title: 'Produit', width: '200px', render: (v) => v?.libelle || '-' },
    { key: 'quantite', title: 'Quantité', width: '100px', render: (v) => v ?? 0 },
    { key: 'locationStock', title: 'Emplacement', width: '150px', render: (v) => {
        if (!v) return '—';
        const loc = v.nom || v.description || `#${v.id}`;
        const entrepot = v.entrepot?.nomEntrepot;
        return entrepot ? `${loc} (${entrepot})` : loc;
      }
    },
  ];

  const mouvementFields = (mode) => {
    const isTransfert = mode === 'transfert';
    const fields = [
      {
        name: 'produitId', label: 'Produit', type: 'select', required: true,
        options: produits.map(p => ({ value: p.id, label: `${p.libelle} (${p.codeProduit || ''})` })),
      },
      {
        name: 'quantite', label: 'Quantité', type: 'number', required: true, min: '1', placeholder: '0',
      },
      {
        name: 'typeMvstock', label: 'Type de mouvement', type: 'select', required: true,
        options: mode === 'entree'
          ? [{ value: 'RECEPTION', label: 'Réception fournisseur' }, { value: 'RETOUR_CLIENT', label: 'Retour client' }, { value: 'INVENTAIRE_PLUS', label: 'Ajustement positif' }, { value: 'PRODUCTION', label: 'Production' }]
          : mode === 'sortie'
          ? [{ value: 'VENTE', label: 'Vente client' }, { value: 'RETOUR_FOURNISSEUR', label: 'Retour fournisseur' }, { value: 'CONSOMMATION', label: 'Consommation interne' }, { value: 'SORTIE_GLOBALE', label: 'Sortie globale' }, { value: 'INVENTAIRE_MOINS', label: 'Ajustement négatif' }]
          : [{ value: 'TRANSFERT', label: 'Transfert interne' }],
      },
    ];
    if (!isTransfert) {
      fields.push({
        name: 'locationId', label: 'Emplacement (optionnel)', type: 'select', required: false,
        options: [{ value: '', label: 'Aucun' }, ...entrepots.flatMap(e => {
          const locs = [{ value: `entrepot_${e.id}`, label: `${e.nomEntrepot} (entrepôt)` }];
          return locs;
        })],
      });
    } else {
      fields.push({
        name: 'sourceLocationId', label: 'Emplacement source', type: 'select', required: true,
        options: [{ value: '', label: 'Sélectionner...' }, ...entrepots.flatMap(e => [
          { value: `entrepot_${e.id}`, label: `${e.nomEntrepot} (entrepôt)` },
        ])],
      });
      fields.push({
        name: 'destinationLocationId', label: 'Emplacement destination', type: 'select', required: true,
        options: [{ value: '', label: 'Sélectionner...' }, ...entrepots.flatMap(e => [
          { value: `entrepot_${e.id}`, label: `${e.nomEntrepot} (entrepôt)` },
        ])],
      });
    }
    return fields;
  };

  const handleEntree = () => { if (!casaId) { toast.warning('Sélectionnez une entreprise'); return; } setFormMode('entree'); setEditingStock(null); setShowForm(true); };
  const handleSortie = () => { if (!casaId) { toast.warning('Sélectionnez une entreprise'); return; } setFormMode('sortie'); setEditingStock(null); setShowForm(true); };
  const handleTransfert = () => { if (!casaId) { toast.warning('Sélectionnez une entreprise'); return; } setFormMode('transfert'); setEditingStock(null); setShowForm(true); };

  const handleDelete = (stock) => setConfirm({ open: true, item: stock });

  const handleConfirmDelete = async () => {
    try {
      await apiService.deleteStock(confirm.item.id);
      toast.success('Stock supprimé');
      loadStocks();
    } catch (error) {
      toast.error('Erreur lors de la suppression');
    } finally {
      setConfirm({ open: false, item: null });
    }
  };

  const handleFormSubmit = async (formData) => {
    try {
      const extractId = (val) => {
        if (!val || val === '') return undefined;
        if (typeof val === 'string' && val.startsWith('entrepot_')) {
          const id = parseInt(val.replace('entrepot_', ''), 10);
          return isNaN(id) ? undefined : id;
        }
        return typeof val === 'string' ? parseInt(val, 10) || val : val;
      };
      if (formMode === 'entree') {
        await apiService.entreeStock(formData.produitId, extractId(formData.locationId), formData.quantite, formData.typeMvstock);
        toast.success('Entrée de stock effectuée');
      } else if (formMode === 'sortie') {
        await apiService.sortieStock(formData.produitId, extractId(formData.locationId), formData.quantite, formData.typeMvstock);
        toast.success('Sortie de stock effectuée');
      } else if (formMode === 'transfert') {
        await apiService.transfertStock(formData.produitId, extractId(formData.sourceLocationId), extractId(formData.destinationLocationId), formData.quantite, formData.typeMvstock);
        toast.success('Transfert de stock effectué');
      }
      setShowForm(false);
      setFormMode(null);
      loadStocks();
    } catch (error) {
      toast.error("Erreur lors de l'opération");
    }
  };

  const handleFormCancel = () => { setShowForm(false); setFormMode(null); };

  const titles = { entree: 'Entrée de stock', sortie: 'Sortie de stock', transfert: 'Transfert de stock' };

  return (
    <div className="grid grid-cols-12 gap-6">
      {!casaId && <NoCasaWarning />}

      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Niveaux de Stock</h2>
          <div className="ml-auto flex gap-2">
            <button onClick={handleEntree} className="button text-white bg-green-600 shadow-md hover:bg-green-700">
              <i data-feather="plus-circle" className="w-4 h-4 mr-2"></i>Entrée
            </button>
            <button onClick={handleSortie} className="button text-white bg-red-600 shadow-md hover:bg-red-700">
              <i data-feather="minus-circle" className="w-4 h-4 mr-2"></i>Sortie
            </button>
            <button onClick={handleTransfert} className="button text-white bg-blue-600 shadow-md hover:bg-blue-700">
              <i data-feather="refresh-cw" className="w-4 h-4 mr-2"></i>Transfert
            </button>
          </div>
        </div>
      </div>

      {showForm && (
        <div className="col-span-12">
          <Form
            title={titles[formMode]}
            fields={mouvementFields(formMode)}
            initialData={{}}
            onSubmit={handleFormSubmit}
            onCancel={handleFormCancel}
            submitText="Valider"
          />
        </div>
      )}

      <ConfirmDialog
        isOpen={confirm.open}
        title="Supprimer le stock"
        message={`Êtes-vous sûr de vouloir supprimer ce stock ?`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirm({ open: false, item: null })}
      />

      <div className="col-span-12">
        <Table
          data={stocks}
          columns={columns}
          loading={loading}
          title="Liste des stocks"
          onDelete={handleDelete}
          searchable={true}
          searchPlaceholder="Rechercher un stock..."
          emptyMessage="Aucun stock trouvé"
          pagination={true}
          pageSize={15}
        />
      </div>
    </div>
  );
};

export default Stocks;
