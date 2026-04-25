import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import ConfirmDialog from '../components/ConfirmDialog';
import apiService from '../services/api';
import Table from '../components/Table';
import Form from '../components/Form';

const MouvementsStock = () => {
  const { hasPermission } = useAuth();
  const toast = useToast();
  const [mouvements, setMouvements] = useState([]);
  const [produits, setProduits] = useState([]);
  const [entrepots, setEntrepots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingMouvement, setEditingMouvement] = useState(null);
  const [confirm, setConfirm] = useState({ open: false, item: null });
  const [formData, setFormData] = useState({
    reference: '',
    dateMouvement: new Date().toISOString().split('T')[0],
    produitId: '',
    entrepotId: '',
    quantite: 0,
    typeMouvement: 'ENTREE',
    motif: '',
    coutUnitaire: 0,
    coutTotal: 0
  });

  // Charger les données
  const loadData = async () => {
    try {
      const [mouvementsData, produitsData] = await Promise.all([
        apiService.getMouvementsStock(),
        apiService.getProduits()
      ]);
      setMouvements(mouvementsData);
      setProduits(produitsData);
      setEntrepots([{ id: 1, nomEntrepot: 'Entrepôt principal' }]);
    } catch (error) {
      toast.error('Erreur lors du chargement des données');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Initialiser Feather Icons
  useEffect(() => {
    if (window.feather) {
      window.feather.replace();
    }
  }, [mouvements, showForm]);

  // Colonnes du tableau
  const columns = [
    { key: 'id', label: 'ID' },
    { key: 'reference', label: 'Référence' },
    { 
      key: 'dateMouvement', 
      label: 'Date',
      render: (date) => new Date(date).toLocaleDateString('fr-FR')
    },
    { 
      key: 'produit', 
      label: 'Produit',
      render: (produit) => produit?.libelle || 'N/A'
    },
    { 
      key: 'entrepot', 
      label: 'Entrepôt',
      render: (entrepot) => entrepot?.nomEntrepot || 'N/A'
    },
    { 
      key: 'quantite', 
      label: 'Quantité',
      render: (quantite, row) => (
        <span className={row.typeMouvement === 'ENTREE' ? 'text-green-600' : 'text-red-600'}>
          {row.typeMouvement === 'ENTREE' ? '+' : '-'}{quantite}
        </span>
      )
    },
    { 
      key: 'typeMouvement', 
      label: 'Type',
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
      label: 'Coût unitaire',
      render: (cout) => `${cout?.toLocaleString('fr-FR')} FCFA`
    },
    { 
      key: 'coutTotal', 
      label: 'Coût total',
      render: (cout) => `${cout?.toLocaleString('fr-FR')} FCFA`
    },
    { key: 'motif', label: 'Motif' }
  ];

  // Champs du formulaire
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
      min: '1',
      onChange: (value) => {
        const quantite = parseFloat(value) || 0;
        const coutUnitaire = parseFloat(formData.coutUnitaire) || 0;
        const coutTotal = quantite * coutUnitaire;
        setFormData(prev => ({
          ...prev,
          quantite: quantite,
          coutTotal: coutTotal
        }));
      }
    },
    {
      name: 'coutUnitaire',
      label: 'Coût unitaire',
      type: 'number',
      required: true,
      step: '0.01',
      min: '0',
      onChange: (value) => {
        const coutUnitaire = parseFloat(value) || 0;
        const quantite = parseFloat(formData.quantite) || 0;
        const coutTotal = quantite * coutUnitaire;
        setFormData(prev => ({
          ...prev,
          coutUnitaire: coutUnitaire,
          coutTotal: coutTotal
        }));
      }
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

  // Actions du tableau
  const actions = [
    {
      icon: 'edit-2',
      label: 'Modifier',
      color: 'text-blue-600 hover:text-blue-800',
      onClick: (mouvement) => {
        setEditingMouvement(mouvement);
        setFormData({
          ...mouvement,
          produitId: mouvement.produit?.id || '',
          entrepotId: mouvement.entrepot?.id || ''
        });
        setShowForm(true);
      },
      show: hasPermission('MOUVEMENT_STOCK_UPDATE')
    },
    {
      icon: 'trash-2',
      label: 'Supprimer',
      color: 'text-red-600 hover:text-red-800',
      onClick: async (mouvement) => {
        setConfirm({ open: true, item: mouvement });
      },
      show: hasPermission('MOUVEMENT_STOCK_DELETE')
    }
  ];

  // Soumission du formulaire
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = { ...formData, quantite: parseFloat(formData.quantite), coutUnitaire: parseFloat(formData.coutUnitaire), coutTotal: parseFloat(formData.coutTotal) };
      if (editingMouvement) {
        await apiService.updateMouvementStock(editingMouvement.id, data);
        toast.success('Mouvement mis à jour avec succès');
      } else {
        await apiService.createMouvementStock(data);
        toast.success('Mouvement de stock créé avec succès');
      }
      setShowForm(false);
      setEditingMouvement(null);
      setFormData({ reference: '', dateMouvement: new Date().toISOString().split('T')[0], produitId: '', entrepotId: '', quantite: 0, typeMouvement: 'ENTREE', motif: '', coutUnitaire: 0, coutTotal: 0 });
      loadData();
    } catch (error) {
      toast.error('Erreur lors de la sauvegarde du mouvement');
    }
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
      {/* Header */}
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Mouvements de Stock</h2>
          {hasPermission('MOUVEMENT_STOCK_CREATE') && (
            <button
              onClick={() => {
                setEditingMouvement(null);
                setFormData({ reference: '', dateMouvement: new Date().toISOString().split('T')[0], produitId: '', entrepotId: '', quantite: 0, typeMouvement: 'ENTREE', motif: '', coutUnitaire: 0, coutTotal: 0 });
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

      {/* Tableau */}
      <div className="col-span-12">
        <Table
          data={mouvements}
          columns={columns}
          actions={actions}
          loading={loading}
          title="Liste des mouvements de stock"
          searchable={true}
          searchPlaceholder="Rechercher un mouvement..."
          emptyMessage="Aucun mouvement trouvé"
          pagination={true}
          pageSize={15}
        />
      </div>

      {/* Modal Formulaire */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-2xl max-h-screen overflow-y-auto intro-y">
            <div className="flex justify-between items-center mb-5 pb-4 border-b border-gray-100">
              <h2 className="text-lg font-medium text-gray-800">
                {editingMouvement ? 'Modifier le mouvement' : 'Nouveau mouvement de stock'}
              </h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600">
                <i data-feather="x" className="w-5 h-5"></i>
              </button>
            </div>
            <Form fields={formFields} data={formData} onChange={setFormData} onSubmit={handleSubmit} submitLabel={editingMouvement ? 'Mettre à jour' : 'Créer'} />
          </div>
        </div>
      )}
    </div>
  );
};

export default MouvementsStock;
