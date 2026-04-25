import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import ConfirmDialog from '../components/ConfirmDialog';
import apiService from '../services/api';
import Table from '../components/Table';
import Form from '../components/Form';

const CommandesFournisseurs = () => {
  const { hasPermission } = useAuth();
  const toast = useToast();
  const [commandes, setCommandes] = useState([]);
  const [fournisseurs, setFournisseurs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingCommande, setEditingCommande] = useState(null);
  const [confirm, setConfirm] = useState({ open: false, item: null });
  const [formData, setFormData] = useState({
    reference: '',
    dateCommande: new Date().toISOString().split('T')[0],
    dateLivraisonPrev: '',
    montantTotal: 0,
    statut: 'EN_ATTENTE',
    fournisseurId: '',
    notes: ''
  });

  // Charger les commandes et fournisseurs
  const loadData = async () => {
    try {
      const [commandesData, fournisseursData] = await Promise.all([
        apiService.getCommandesFournisseurs(),
        apiService.getFournisseurs()
      ]);
      setCommandes(commandesData);
      setFournisseurs(fournisseursData);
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
  }, [commandes, showForm]);

  // Colonnes du tableau
  const columns = [
    { key: 'id', label: 'ID' },
    { key: 'reference', label: 'Référence' },
    { 
      key: 'fournisseur', 
      label: 'Fournisseur',
      render: (fournisseur) => fournisseur?.nomFournisseur || 'N/A'
    },
    { 
      key: 'dateCommande', 
      label: 'Date commande',
      render: (date) => new Date(date).toLocaleDateString('fr-FR')
    },
    { 
      key: 'dateLivraisonPrev', 
      label: 'Livraison prévue',
      render: (date) => date ? new Date(date).toLocaleDateString('fr-FR') : 'N/A'
    },
    { 
      key: 'montantTotal', 
      label: 'Montant total',
      render: (montant) => `${montant?.toLocaleString('fr-FR')} FCFA`
    },
    { 
      key: 'statut', 
      label: 'Statut',
      render: (statut) => {
        const colors = {
          'EN_ATTENTE': 'bg-yellow-100 text-yellow-800',
          'CONFIRMEE': 'bg-blue-100 text-blue-800',
          'LIVREE': 'bg-green-100 text-green-800',
          'ANNULEE': 'bg-red-100 text-red-800'
        };
        const labels = {
          'EN_ATTENTE': 'En attente',
          'CONFIRMEE': 'Confirmée',
          'LIVREE': 'Livrée',
          'ANNULEE': 'Annulée'
        };
        return (
          <span className={`px-2 py-1 text-xs rounded-full ${colors[statut] || 'bg-gray-100 text-gray-800'}`}>
            {labels[statut] || statut}
          </span>
        );
      }
    }
  ];

  // Champs du formulaire
  const formFields = [
    {
      name: 'reference',
      label: 'Référence',
      type: 'text',
      required: true,
      placeholder: 'Entrez la référence de la commande'
    },
    {
      name: 'fournisseurId',
      label: 'Fournisseur',
      type: 'select',
      required: true,
      options: fournisseurs.map(f => ({ value: f.id, label: f.nomFournisseur }))
    },
    {
      name: 'dateCommande',
      label: 'Date commande',
      type: 'date',
      required: true
    },
    {
      name: 'dateLivraisonPrev',
      label: 'Date livraison prévue',
      type: 'date'
    },
    {
      name: 'montantTotal',
      label: 'Montant total',
      type: 'number',
      required: true,
      step: '0.01',
      min: '0'
    },
    {
      name: 'statut',
      label: 'Statut',
      type: 'select',
      required: true,
      options: [
        { value: 'EN_ATTENTE', label: 'En attente' },
        { value: 'CONFIRMEE', label: 'Confirmée' },
        { value: 'LIVREE', label: 'Livrée' },
        { value: 'ANNULEE', label: 'Annulée' }
      ]
    },
    {
      name: 'notes',
      label: 'Notes',
      type: 'textarea',
      rows: 3,
      placeholder: 'Notes supplémentaires...'
    }
  ];

  // Actions du tableau
  const actions = [
    {
      icon: 'edit-2',
      label: 'Modifier',
      color: 'text-blue-600 hover:text-blue-800',
      onClick: (commande) => {
        setEditingCommande(commande);
        setFormData({
          ...commande,
          fournisseurId: commande.fournisseur?.id || ''
        });
        setShowForm(true);
      },
      show: hasPermission('COMMANDE_FOURNISSEUR_UPDATE')
    },
    {
      icon: 'trash-2',
      label: 'Supprimer',
      color: 'text-red-600 hover:text-red-800',
      onClick: async (commande) => {
        setConfirm({ open: true, item: commande });
      },
      show: hasPermission('COMMANDE_FOURNISSEUR_DELETE')
    }
  ];

  // Soumission du formulaire
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = { ...formData, montantTotal: parseFloat(formData.montantTotal) };
      if (editingCommande) {
        await apiService.updateCommandeFournisseur(editingCommande.id, data);
        toast.success('Commande mise à jour avec succès');
      } else {
        await apiService.createCommandeFournisseur(data);
        toast.success('Commande créée avec succès');
      }
      setShowForm(false);
      setEditingCommande(null);
      setFormData({ reference: '', dateCommande: new Date().toISOString().split('T')[0], dateLivraisonPrev: '', montantTotal: 0, statut: 'EN_ATTENTE', fournisseurId: '', notes: '' });
      loadData();
    } catch (error) {
      toast.error('Erreur lors de la sauvegarde de la commande');
    }
  };

  if (!hasPermission('COMMANDE_FOURNISSEUR_READ')) {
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
        title="Supprimer la commande"
        message={`Êtes-vous sûr de vouloir supprimer la commande "${confirm.item?.reference}" ? Cette action est irréversible.`}
        onConfirm={async () => {
          try {
            await apiService.deleteCommandeFournisseur(confirm.item.id);
            toast.success(`Commande "${confirm.item.reference}" supprimée`);
            loadData();
          } catch (error) {
            toast.error('Erreur lors de la suppression de la commande');
          } finally {
            setConfirm({ open: false, item: null });
          }
        }}
        onCancel={() => setConfirm({ open: false, item: null })}
      />
      {/* Header */}
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Commandes Fournisseurs</h2>
          {hasPermission('COMMANDE_FOURNISSEUR_CREATE') && (
            <button
              onClick={() => {
                setEditingCommande(null);
                setFormData({ reference: '', dateCommande: new Date().toISOString().split('T')[0], dateLivraisonPrev: '', montantTotal: 0, statut: 'EN_ATTENTE', fournisseurId: '', notes: '' });
                setShowForm(true);
              }}
              className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto"
            >
              <i data-feather="plus" className="w-4 h-4 mr-2"></i>
              Nouvelle commande
            </button>
          )}
        </div>
      </div>

      {/* Tableau */}
      <div className="col-span-12">
        <Table
          data={commandes}
          columns={columns}
          actions={actions}
          loading={loading}
          title="Liste des commandes fournisseurs"
          searchable={true}
          searchPlaceholder="Rechercher une commande..."
          emptyMessage="Aucune commande trouvée"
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
                {editingCommande ? 'Modifier la commande' : 'Nouvelle commande fournisseur'}
              </h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600">
                <i data-feather="x" className="w-5 h-5"></i>
              </button>
            </div>
            <Form fields={formFields} data={formData} onChange={setFormData} onSubmit={handleSubmit} submitLabel={editingCommande ? 'Mettre à jour' : 'Créer'} />
          </div>
        </div>
      )}
    </div>
  );
};

export default CommandesFournisseurs;
