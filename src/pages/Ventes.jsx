import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import ConfirmDialog from '../components/ConfirmDialog';
import apiService from '../services/api';
import Table from '../components/Table';
import Form from '../components/Form';

const Ventes = () => {
  const { hasPermission } = useAuth();
  const toast = useToast();
  const [ventes, setVentes] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingVente, setEditingVente] = useState(null);
  const [confirm, setConfirm] = useState({ open: false, item: null });
  const [formData, setFormData] = useState({
    reference: '',
    dateVente: new Date().toISOString().split('T')[0],
    clientId: '',
    montantTotal: 0,
    montantHt: 0,
    tva: 0,
    statut: 'EN_ATTENTE',
    modePaiement: 'ESPECE',
    notes: ''
  });

  // Charger les ventes et clients
  const loadData = async () => {
    try {
      const [ventesData, clientsData] = await Promise.all([
        apiService.getVentes(),
        apiService.getClients()
      ]);
      setVentes(ventesData);
      setClients(clientsData);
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
  }, [ventes, showForm]);

  // Colonnes du tableau
  const columns = [
    { key: 'id', label: 'ID' },
    { key: 'reference', label: 'Référence' },
    { 
      key: 'client', 
      label: 'Client',
      render: (client) => client?.nomClient || 'N/A'
    },
    { 
      key: 'dateVente', 
      label: 'Date vente',
      render: (date) => new Date(date).toLocaleDateString('fr-FR')
    },
    { 
      key: 'montantHt', 
      label: 'Montant HT',
      render: (montant) => `${montant?.toLocaleString('fr-FR')} FCFA`
    },
    { 
      key: 'tva', 
      label: 'TVA',
      render: (montant) => `${montant?.toLocaleString('fr-FR')} FCFA`
    },
    { 
      key: 'montantTotal', 
      label: 'Montant TTC',
      render: (montant) => `${montant?.toLocaleString('fr-FR')} FCFA`
    },
    { 
      key: 'modePaiement', 
      label: 'Mode paiement',
      render: (mode) => {
        const labels = {
          'ESPECE': 'Espèce',
          'CARTE': 'Carte bancaire',
          'VIREMENT': 'Virement',
          'CHEQUE': 'Chèque',
          'MOBILE_MONEY': 'Mobile Money'
        };
        return labels[mode] || mode;
      }
    },
    { 
      key: 'statut', 
      label: 'Statut',
      render: (statut) => {
        const colors = {
          'EN_ATTENTE': 'bg-yellow-100 text-yellow-800',
          'PAYEE': 'bg-green-100 text-green-800',
          'ANNULEE': 'bg-red-100 text-red-800',
          'REMBOURSEE': 'bg-orange-100 text-orange-800'
        };
        const labels = {
          'EN_ATTENTE': 'En attente',
          'PAYEE': 'Payée',
          'ANNULEE': 'Annulée',
          'REMBOURSEE': 'Remboursée'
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
      placeholder: 'Entrez la référence de la vente'
    },
    {
      name: 'clientId',
      label: 'Client',
      type: 'select',
      required: true,
      options: clients.map(c => ({ value: c.id, label: c.nomClient }))
    },
    {
      name: 'dateVente',
      label: 'Date vente',
      type: 'date',
      required: true
    },
    {
      name: 'montantHt',
      label: 'Montant HT',
      type: 'number',
      required: true,
      step: '0.01',
      min: '0',
      onChange: (value) => {
        const ht = parseFloat(value) || 0;
        const tva = ht * 0.18; // TVA 18%
        const ttc = ht + tva;
        setFormData(prev => ({
          ...prev,
          montantHt: ht,
          tva: tva,
          montantTotal: ttc
        }));
      }
    },
    {
      name: 'tva',
      label: 'TVA',
      type: 'number',
      required: true,
      step: '0.01',
      min: '0',
      readOnly: true
    },
    {
      name: 'montantTotal',
      label: 'Montant TTC',
      type: 'number',
      required: true,
      step: '0.01',
      min: '0',
      readOnly: true
    },
    {
      name: 'modePaiement',
      label: 'Mode paiement',
      type: 'select',
      required: true,
      options: [
        { value: 'ESPECE', label: 'Espèce' },
        { value: 'CARTE', label: 'Carte bancaire' },
        { value: 'VIREMENT', label: 'Virement' },
        { value: 'CHEQUE', label: 'Chèque' },
        { value: 'MOBILE_MONEY', label: 'Mobile Money' }
      ]
    },
    {
      name: 'statut',
      label: 'Statut',
      type: 'select',
      required: true,
      options: [
        { value: 'EN_ATTENTE', label: 'En attente' },
        { value: 'PAYEE', label: 'Payée' },
        { value: 'ANNULEE', label: 'Annulée' },
        { value: 'REMBOURSEE', label: 'Remboursée' }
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
      onClick: (vente) => {
        setEditingVente(vente);
        setFormData({
          ...vente,
          clientId: vente.client?.id || ''
        });
        setShowForm(true);
      },
      show: hasPermission('VENTE_UPDATE')
    },
    {
      icon: 'file-text',
      label: 'Facture',
      color: 'text-green-600 hover:text-green-800',
      onClick: (vente) => {
        toast.info('Fonctionnalité de génération de facture bientôt disponible');
      },
      show: hasPermission('FACTURE_CREATE')
    },
    {
      icon: 'trash-2',
      label: 'Supprimer',
      color: 'text-red-600 hover:text-red-800',
      onClick: async (vente) => {
        setConfirm({ open: true, item: vente });
      },
      show: hasPermission('VENTE_DELETE')
    }
  ];

  // Soumission du formulaire
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = {
        ...formData,
        montantHt: parseFloat(formData.montantHt),
        tva: parseFloat(formData.tva),
        montantTotal: parseFloat(formData.montantTotal)
      };
      if (editingVente) {
        await apiService.updateVente(editingVente.id, data);
        toast.success('Vente mise à jour avec succès');
      } else {
        await apiService.createVente(data);
        toast.success('Vente créée avec succès');
      }
      setShowForm(false);
      setEditingVente(null);
      setFormData({ reference: '', dateVente: new Date().toISOString().split('T')[0], clientId: '', montantTotal: 0, montantHt: 0, tva: 0, statut: 'EN_ATTENTE', modePaiement: 'ESPECE', notes: '' });
      loadData();
    } catch (error) {
      toast.error('Erreur lors de la sauvegarde de la vente');
    }
  };

  if (!hasPermission('VENTE_READ')) {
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
        title="Supprimer la vente"
        message={`Êtes-vous sûr de vouloir supprimer la vente "${confirm.item?.reference}" ? Cette action est irréversible.`}
        onConfirm={async () => {
          try {
            await apiService.deleteVente(confirm.item.id);
            toast.success(`Vente "${confirm.item.reference}" supprimée`);
            loadData();
          } catch (error) {
            toast.error('Erreur lors de la suppression de la vente');
          } finally {
            setConfirm({ open: false, item: null });
          }
        }}
        onCancel={() => setConfirm({ open: false, item: null })}
      />
      {/* Header */}
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Ventes</h2>
          {hasPermission('VENTE_CREATE') && (
            <button
              onClick={() => {
                setEditingVente(null);
                setFormData({
                  reference: '',
                  dateVente: new Date().toISOString().split('T')[0],
                  clientId: '',
                  montantTotal: 0,
                  montantHt: 0,
                  tva: 0,
                  statut: 'EN_ATTENTE',
                  modePaiement: 'ESPECE',
                  notes: ''
                });
                setShowForm(true);
              }}
              className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto"
            >
              <i data-feather="plus" className="w-4 h-4 mr-2"></i>
              Nouvelle vente
            </button>
          )}
        </div>
      </div>

      {/* Tableau */}
      <div className="col-span-12">
        <Table
          data={ventes}
          columns={columns}
          actions={actions}
          loading={loading}
          title="Liste des ventes"
          searchable={true}
          searchPlaceholder="Rechercher une vente..."
          emptyMessage="Aucune vente trouvée"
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
                {editingVente ? 'Modifier la vente' : 'Nouvelle vente'}
              </h2>
              <button
                onClick={() => setShowForm(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <i data-feather="x" className="w-5 h-5"></i>
              </button>
            </div>
            <Form
              fields={formFields}
              data={formData}
              onChange={setFormData}
              onSubmit={handleSubmit}
              submitLabel={editingVente ? 'Mettre à jour' : 'Créer'}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default Ventes;
