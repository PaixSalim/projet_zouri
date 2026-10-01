import React, { useState, useEffect, useCallback } from 'react';


const Ventes = () => {
  const { hasPermission } = useAuth();
  const toast = useToast();
  const { casaId, casa } = useCasa();
  const { load } = useLoadByCasa();
  const [ventes, setVentes] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingVente, setEditingVente] = useState(null);
  const [confirm, setConfirm] = useState({ open: false, item: null });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [ventesData, clientsData] = await Promise.all([
        load(
          () => apiService.getVentes(),
          (id) => apiService.getVentesByCasa(id)
        ),
        load(
          () => apiService.getClients(),
          (id) => apiService.getClientsByCasa(id)
        ),
      ]);
      setVentes(ventesData);
      setClients(clientsData);
    } catch (error) {
      toast.error('Erreur lors du chargement des données');
    } finally {
      setLoading(false);
    }
  }, [casaId]);

  useEffect(() => { loadData(); }, [loadData]);
  useEffect(() => { if (window.feather) window.feather.replace(); }, [ventes, showForm]);

  const columns = [
    { key: 'id', title: 'ID' },
    { key: 'casa', title: 'Entreprise', render: (v) => v?.intituleCasa || '-', width: '150px' },
    { key: 'reference', title: 'Référence' },
    {
      key: 'client',
      title: 'Client',
      render: (client) => client?.nomClient || 'N/A'
    },
    {
      key: 'dateVente',
      title: 'Date vente',
      render: (date) => date ? new Date(date).toLocaleDateString('fr-FR') : '-'
    },
    {
      key: 'montantHt',
      title: 'Montant HT',
      render: (montant) => montant != null ? `${montant.toLocaleString('fr-FR')} FCFA` : '-'
    },
    {
      key: 'tva',
      title: 'TVA',
      render: (montant) => montant != null ? `${montant.toLocaleString('fr-FR')} FCFA` : '-'
    },
    {
      key: 'montantTotal',
      title: 'Montant TTC',
      render: (montant) => montant != null ? `${montant.toLocaleString('fr-FR')} FCFA` : '-'
    },
    {
      key: 'modePaiement',
      title: 'Mode paiement',
      render: (mode) => {
        const labels = {
          'ESPECES': 'Espèces',
          'CARTE_BANCAIRE': 'Carte bancaire',
          'VIREMENT': 'Virement',
          'CHEQUE': 'Chèque',
          'MOBILE_MONEY': 'Mobile Money'
        };
        return labels[mode] || mode;
      }
    },
    {
      key: 'statut',
      title: 'Statut',
      render: (statut) => {
        const colors = {
          'EN_ATTENTE': 'bg-yellow-100 text-yellow-800',
          'EN_COURS': 'bg-blue-100 text-blue-800',
          'PAYEE': 'bg-green-100 text-green-800',
          'ANNULEE': 'bg-red-100 text-red-800',
          'REMBOURSEE': 'bg-orange-100 text-orange-800'
        };
        const labels = {
          'EN_ATTENTE': 'En attente',
          'EN_COURS': 'En cours',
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
      min: '0'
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
        { value: 'ESPECES', label: 'Espèces' },
        { value: 'CARTE_BANCAIRE', label: 'Carte bancaire' },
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

  const handleFormSubmit = async (formData) => {
    try {
      const data = {
        dateVente: formData.dateVente ? new Date(formData.dateVente).toISOString() : null,
        detailVente: formData.notes || '',
        montantHt: parseFloat(formData.montantHt || 0),
        tva: parseFloat(formData.tva || 0),
        montantTotal: parseFloat(formData.montantTotal || 0),
        statutVente: formData.statut,
        modePaiement: formData.modePaiement,
        client: formData.clientId ? { id: formData.clientId } : null,
        casa: casa ? { id: casaId } : null,
      };
      if (editingVente) {
        await apiService.updateVente(editingVente.id, data);
        toast.success('Vente mise à jour avec succès');
      } else {
        data.codeVente = formData.reference;
        await apiService.createVente(data);
        toast.success('Vente créée avec succès');
      }
      setShowForm(false);
      setEditingVente(null);
      loadData();
    } catch (error) {
      toast.error('Erreur lors de la sauvegarde de la vente');
    }
  };

  const getInitialData = () => {
    if (editingVente) {
      return {
        reference: editingVente.codeVente || '',
        clientId: editingVente.client?.id || '',
        dateVente: editingVente.dateVente
          ? new Date(editingVente.dateVente).toISOString().split('T')[0]
          : new Date().toISOString().split('T')[0],
        montantTotal: editingVente.montantTotal || 0,
        montantHt: editingVente.montantHt || 0,
        tva: editingVente.tva || 0,
        statut: editingVente.statutVente || 'EN_ATTENTE',
        modePaiement: editingVente.modePaiement || 'ESPECES',
        notes: editingVente.detailVente || '',
      };
    }
    return {
      reference: '',
      dateVente: new Date().toISOString().split('T')[0],
      clientId: '',
      montantTotal: 0,
      montantHt: 0,
      tva: 0,
      statut: 'EN_ATTENTE',
      modePaiement: 'ESPECES',
      notes: ''
    };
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

      {!casaId && <NoCasaWarning />}

      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Ventes</h2>
          {hasPermission('VENTE_CREATE') && (
            <button
              onClick={() => {
                setEditingVente(null);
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

      <div className="col-span-12">
        <Table
          data={ventes}
          columns={columns}
          loading={loading}
          title="Liste des ventes"
          onEdit={hasPermission('VENTE_UPDATE') ? (vente) => { setEditingVente(vente); setShowForm(true); } : null}
          onDelete={hasPermission('VENTE_DELETE') ? (vente) => setConfirm({ open: true, item: vente }) : null}
          searchable={true}
          searchPlaceholder="Rechercher une vente..."
          emptyMessage="Aucune vente trouvée"
          pagination={true}
          pageSize={15}
        />
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-2xl max-h-screen overflow-y-auto intro-y">
            <div className="flex justify-between items-center mb-5 pb-4 border-b border-gray-100">
              <h2 className="text-lg font-medium text-gray-800">
                {editingVente ? 'Modifier la vente' : 'Nouvelle vente'}
              </h2>
              <button
                onClick={() => { setShowForm(false); setEditingVente(null); }}
                className="text-gray-400 hover:text-gray-600"
              >
                <i data-feather="x" className="w-5 h-5"></i>
              </button>
            </div>
            <Form
              fields={formFields}
              initialData={getInitialData()}
              onSubmit={handleFormSubmit}
              onCancel={() => { setShowForm(false); setEditingVente(null); }}
              submitText={editingVente ? 'Mettre à jour' : 'Créer'}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default Ventes;
