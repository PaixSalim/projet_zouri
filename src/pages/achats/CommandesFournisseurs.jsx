import React, { useState, useEffect, useCallback } from 'react';


const CommandesFournisseurs = () => {
  const { hasPermission } = useAuth();
  const toast = useToast();
  const { casaId, casa } = useCasa();
  const { load } = useLoadByCasa();
  const [commandes, setCommandes] = useState([]);
  const [fournisseurs, setFournisseurs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingCommande, setEditingCommande] = useState(null);
  const [confirm, setConfirm] = useState({ open: false, item: null });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [commandesData, fournisseursData] = await Promise.all([
        load(
          () => apiService.getCommandesFournisseurs(),
          (id) => apiService.getCommandesFournisseursByCasa(id)
        ),
        load(
          () => apiService.getFournisseurs(),
          (id) => apiService.getFournisseursByCasa(id)
        ),
      ]);
      setCommandes(commandesData);
      setFournisseurs(fournisseursData);
    } catch (error) {
      toast.error('Erreur lors du chargement des données');
    } finally {
      setLoading(false);
    }
  }, [casaId]);

  useEffect(() => { loadData(); }, [loadData]);
  useEffect(() => { if (window.feather) window.feather.replace(); }, [commandes, showForm]);

  const columns = [
    { key: 'id', title: 'ID' },
    { key: 'casa', title: 'Entreprise', render: (v) => v?.intituleCasa || '-', width: '150px' },
    { key: 'reference', title: 'Référence' },
    {
      key: 'fournisseur',
      title: 'Fournisseur',
      render: (fournisseur) => fournisseur?.nomFournisseur || 'N/A'
    },
    {
      key: 'dateCommande',
      title: 'Date commande',
      render: (date) => date ? new Date(date).toLocaleDateString('fr-FR') : '-'
    },
    {
      key: 'dateLivraisonPrev',
      title: 'Livraison prévue',
      render: (date) => date ? new Date(date).toLocaleDateString('fr-FR') : 'N/A'
    },
    {
      key: 'montantTotal',
      title: 'Montant total',
      render: (montant) => montant != null ? `${montant.toLocaleString('fr-FR')} FCFA` : '-'
    },
    {
      key: 'statut',
      title: 'Statut',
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

  const handleFormSubmit = async (formData) => {
    try {
      const data = {
        ...formData,
        montantTotal: parseFloat(formData.montantTotal),
        casaDTO: casa ? { id: casaId } : null,
      };
      if (editingCommande) {
        await apiService.updateCommandeFournisseur(editingCommande.id, data);
        toast.success('Commande mise à jour avec succès');
      } else {
        await apiService.createCommandeFournisseur(data);
        toast.success('Commande créée avec succès');
      }
      setShowForm(false);
      setEditingCommande(null);
      loadData();
    } catch (error) {
      toast.error('Erreur lors de la sauvegarde de la commande');
    }
  };

  const getInitialData = () => {
    if (editingCommande) {
      return {
        ...editingCommande,
        fournisseurId: editingCommande.fournisseur?.id || '',
        dateCommande: editingCommande.dateCommande
          ? new Date(editingCommande.dateCommande).toISOString().split('T')[0]
          : new Date().toISOString().split('T')[0],
        dateLivraisonPrev: editingCommande.dateLivraisonPrev
          ? new Date(editingCommande.dateLivraisonPrev).toISOString().split('T')[0]
          : '',
      };
    }
    return {
      reference: '',
      dateCommande: new Date().toISOString().split('T')[0],
      dateLivraisonPrev: '',
      montantTotal: 0,
      statut: 'EN_ATTENTE',
      fournisseurId: '',
      notes: ''
    };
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

      {!casaId && <NoCasaWarning />}

      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Commandes Fournisseurs</h2>
          {hasPermission('COMMANDE_FOURNISSEUR_CREATE') && (
            <button
              onClick={() => {
                setEditingCommande(null);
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

      <div className="col-span-12">
        <Table
          data={commandes}
          columns={columns}
          loading={loading}
          title="Liste des commandes fournisseurs"
          onEdit={hasPermission('COMMANDE_FOURNISSEUR_UPDATE') ? (commande) => { setEditingCommande(commande); setShowForm(true); } : null}
          onDelete={hasPermission('COMMANDE_FOURNISSEUR_DELETE') ? (commande) => setConfirm({ open: true, item: commande }) : null}
          searchable={true}
          searchPlaceholder="Rechercher une commande..."
          emptyMessage="Aucune commande trouvée"
          pagination={true}
          pageSize={15}
        />
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-2xl max-h-screen overflow-y-auto intro-y">
            <div className="flex justify-between items-center mb-5 pb-4 border-b border-gray-100">
              <h2 className="text-lg font-medium text-gray-800">
                {editingCommande ? 'Modifier la commande' : 'Nouvelle commande fournisseur'}
              </h2>
              <button onClick={() => { setShowForm(false); setEditingCommande(null); }} className="text-gray-400 hover:text-gray-600">
                <i data-feather="x" className="w-5 h-5"></i>
              </button>
            </div>
            <Form
              fields={formFields}
              initialData={getInitialData()}
              onSubmit={handleFormSubmit}
              onCancel={() => { setShowForm(false); setEditingCommande(null); }}
              submitText={editingCommande ? 'Mettre à jour' : 'Créer'}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default CommandesFournisseurs;
