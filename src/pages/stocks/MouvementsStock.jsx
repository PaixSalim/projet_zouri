import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useToast } from '../../contexts/ToastContext.tsx';
import ConfirmDialog from '../../components/ConfirmDialog.tsx';
import NoCasaWarning from '../../components/NoCasaWarning.tsx';
import { useCasa } from '../../hooks/useCasa.ts';
import { useLoadByCasa } from '../../hooks/useLoadByCasa.ts';
import Table from '../../components/Table.tsx';
import Form from '../../components/Form.tsx';

const MouvementsStock = () => {
  const { hasPermission } = useAuth();
  const toast = useToast();
  const { casaId, casa } = useCasa();
  const { load } = useLoadByCasa();
  const [mouvements, setMouvements] = useState([]);
  const [produits, setProduits] = useState([]);
  const [entrepots, setEntrepots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingMouvement, setEditingMouvement] = useState(null);
  const [confirm, setConfirm] = useState({ open: false, item: null });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [mouvementsData, produitsData, entrepotsData] = await Promise.all([
        load(
          () => apiService.getMouvementsStock(),
          (id) => apiService.getMouvementsStockByCasa(id)
        ),
        load(
          () => apiService.getProduits(),
          (id) => apiService.getProduitsByCasa(id)
        ),
        apiService.getEntrepots(),
      ]);
      setMouvements(mouvementsData);
      setProduits(produitsData);
      setEntrepots(entrepotsData);
    } catch (error) {
      toast.error('Erreur lors du chargement des données');
    } finally {
      setLoading(false);
    }
  }, [casaId]);

  useEffect(() => { loadData(); }, [loadData]);
  useEffect(() => { if (window.feather) window.feather.replace(); }, [mouvements, showForm]);

  const columns = [
    { key: 'id', title: 'ID' },
    { key: 'casaDTO', title: 'Entreprise', render: (v) => v?.intituleCasa || '-', width: '150px' },
    { key: 'reference', title: 'Référence' },
    {
      key: 'dateMouvement',
      title: 'Date',
      render: (date) => date ? new Date(date).toLocaleDateString('fr-FR') : '-'
    },
    {
      key: 'produit',
      title: 'Produit',
      render: (produit) => produit?.libelle || 'N/A'
    },
    {
      key: 'entrepot',
      title: 'Entrepôt',
      render: (entrepot) => entrepot?.nomEntrepot || 'N/A'
    },
    {
      key: 'quantite',
      title: 'Quantité',
      render: (quantite, row) => (
        <span className={row.typeMouvement === 'ENTREE' ? 'text-green-600' : 'text-red-600'}>
          {row.typeMouvement === 'ENTREE' ? '+' : '-'}{quantite}
        </span>
      )
    },
    {
      key: 'typeMouvement',
      title: 'Type',
      render: (type) => {
        const colors = {
          'ENTREE': 'bg-green-100 text-green-800',
          'SORTIE': 'bg-red-100 text-red-800',
          'TRANSFERT': 'bg-blue-100 text-blue-800',
          'RETOUR': 'bg-orange-100 text-orange-800'
        };
        const labels = {
          'ENTREE': 'Entrée',
          'SORTIE': 'Sortie',
          'TRANSFERT': 'Transfert',
          'RETOUR': 'Retour'
        };
        return (
          <span className={`px-2 py-1 text-xs rounded-full ${colors[type] || 'bg-gray-100 text-gray-800'}`}>
            {labels[type] || type}
          </span>
        );
      }
    },
    {
      key: 'coutUnitaire',
      title: 'Coût unitaire',
      render: (cout) => cout != null ? `${cout.toLocaleString('fr-FR')} FCFA` : '-'
    },
    {
      key: 'coutTotal',
      title: 'Coût total',
      render: (cout) => cout != null ? `${cout.toLocaleString('fr-FR')} FCFA` : '-'
    },
    { key: 'motif', title: 'Motif' }
  ];

  const formFields = [
    {
      name: 'reference',
      label: 'Référence',
      type: 'text',
      required: true,
      placeholder: 'Entrez la référence du mouvement'
    },
    {
      name: 'produitId',
      label: 'Produit',
      type: 'select',
      required: true,
      options: produits.map(p => ({ value: p.id, label: p.libelle }))
    },
    {
      name: 'entrepotId',
      label: 'Entrepôt',
      type: 'select',
      required: true,
      options: entrepots.map(e => ({ value: e.id, label: e.nomEntrepot }))
    },
    {
      name: 'dateMouvement',
      label: 'Date mouvement',
      type: 'date',
      required: true
    },
    {
      name: 'typeMouvement',
      label: 'Type mouvement',
      type: 'select',
      required: true,
      options: [
        { value: 'ENTREE', label: 'Entrée de stock' },
        { value: 'SORTIE', label: 'Sortie de stock' },
        { value: 'TRANSFERT', label: 'Transfert' },
        { value: 'RETOUR', label: 'Retour' }
      ]
    },
    {
      name: 'quantite',
      label: 'Quantité',
      type: 'number',
      required: true,
      step: '1',
      min: '1'
    },
    {
      name: 'coutUnitaire',
      label: 'Coût unitaire',
      type: 'number',
      required: true,
      step: '0.01',
      min: '0'
    },
    {
      name: 'coutTotal',
      label: 'Coût total',
      type: 'number',
      required: true,
      step: '0.01',
      min: '0',
      readOnly: true
    },
    {
      name: 'motif',
      label: 'Motif',
      type: 'textarea',
      rows: 3,
      placeholder: 'Motif du mouvement...'
    }
  ];

  const handleFormSubmit = async (formData) => {
    try {
      const data = {
        ...formData,
        quantite: parseFloat(formData.quantite),
        coutUnitaire: parseFloat(formData.coutUnitaire),
        coutTotal: parseFloat(formData.coutTotal),
        casaDTO: casa ? { id: casaId } : null,
      };
      if (editingMouvement) {
        await apiService.updateMouvementStock(editingMouvement.id, data);
        toast.success('Mouvement mis à jour avec succès');
      } else {
        await apiService.createMouvementStock(data);
        toast.success('Mouvement de stock créé avec succès');
      }
      setShowForm(false);
      setEditingMouvement(null);
      loadData();
    } catch (error) {
      toast.error('Erreur lors de la sauvegarde du mouvement');
    }
  };

  const getInitialData = () => {
    if (editingMouvement) {
      return {
        ...editingMouvement,
        produitId: editingMouvement.produit?.id || '',
        entrepotId: editingMouvement.entrepot?.id || '',
        dateMouvement: editingMouvement.dateMouvement
          ? new Date(editingMouvement.dateMouvement).toISOString().split('T')[0]
          : new Date().toISOString().split('T')[0],
      };
    }
    return {
      reference: '',
      dateMouvement: new Date().toISOString().split('T')[0],
      produitId: '',
      entrepotId: '',
      quantite: 0,
      typeMouvement: 'ENTREE',
      motif: '',
      coutUnitaire: 0,
      coutTotal: 0
    };
  };

  if (!hasPermission('MOUVEMENT_STOCK_READ')) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <i data-feather="lock" className="w-12 h-12 mx-auto text-gray-400 mb-4"></i>
          <p className="text-gray-500">Vous n'avez pas les permissions pour accéder à cette page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-12 gap-6">
      <ConfirmDialog
        isOpen={confirm.open}
        title="Supprimer le mouvement"
        message="Êtes-vous sûr de vouloir supprimer ce mouvement de stock ? Cette action est irréversible."
        onConfirm={async () => {
          try {
            await apiService.deleteMouvementStock(confirm.item.id);
            toast.success('Mouvement de stock supprimé');
            loadData();
          } catch (error) {
            toast.error('Erreur lors de la suppression du mouvement');
          } finally {
            setConfirm({ open: false, item: null });
          }
        }}
        onCancel={() => setConfirm({ open: false, item: null })}
      />

      {!casaId && <NoCasaWarning />}

      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Mouvements de Stock</h2>
          {hasPermission('MOUVEMENT_STOCK_CREATE') && (
            <button
              onClick={() => {
                setEditingMouvement(null);
                setShowForm(true);
              }}
              className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto"
            >
              <i data-feather="plus" className="w-4 h-4 mr-2"></i>
              Nouveau mouvement
            </button>
          )}
        </div>
      </div>

      <div className="col-span-12">
        <Table
          data={mouvements}
          columns={columns}
          loading={loading}
          title="Liste des mouvements de stock"
          onEdit={hasPermission('MOUVEMENT_STOCK_UPDATE') ? (mouvement) => { setEditingMouvement(mouvement); setShowForm(true); } : null}
          onDelete={hasPermission('MOUVEMENT_STOCK_DELETE') ? (mouvement) => setConfirm({ open: true, item: mouvement }) : null}
          searchable={true}
          searchPlaceholder="Rechercher un mouvement..."
          emptyMessage="Aucun mouvement trouvé"
          pagination={true}
          pageSize={15}
        />
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-2xl max-h-screen overflow-y-auto intro-y">
            <div className="flex justify-between items-center mb-5 pb-4 border-b border-gray-100">
              <h2 className="text-lg font-medium text-gray-800">
                {editingMouvement ? 'Modifier le mouvement' : 'Nouveau mouvement de stock'}
              </h2>
              <button onClick={() => { setShowForm(false); setEditingMouvement(null); }} className="text-gray-400 hover:text-gray-600">
                <i data-feather="x" className="w-5 h-5"></i>
              </button>
            </div>
            <Form
              fields={formFields}
              initialData={getInitialData()}
              onSubmit={handleFormSubmit}
              onCancel={() => { setShowForm(false); setEditingMouvement(null); }}
              submitText={editingMouvement ? 'Mettre à jour' : 'Créer'}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default MouvementsStock;
