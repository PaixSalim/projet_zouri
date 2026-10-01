import React, { useState, useEffect } from 'react';

const STATUTS = ['BROUILLON', 'ENVOYE', 'ACCEPTE', 'REFUSE', 'CONVERTI', 'EXPIRE'];

const BilanMensuel = () => {
  const { casaId, casa } = useCasa();
  const { load } = useLoadByCasa();
  const toast = useToast();
  const [devis, setBilanMensuel] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingBilanMensuel, setEditingBilanMensuel] = useState(null);
  const [confirm, setConfirm] = useState({ open: false, item: null });

  const loadBilanMensuel = async () => {
    setLoading(true);
    try {
      const data = await load(() => apiService.getBilanMensuel(), (id) => apiService.getBilanMensuelByCasa(id));
      setBilanMensuel(data);
    } catch (error) {
      toast.error('Impossible de charger les devis');
    } finally {
      setLoading(false);
    }
  };

  const loadClients = async () => {
    try {
      setClients(await load(() => apiService.getClients(), (id) => apiService.getClientsByCasa(id)));
    } catch (error) {
      toast.warning('Impossible de charger les clients');
    }
  };

  useEffect(() => { loadBilanMensuel(); loadClients(); }, [casaId]);
  useEffect(() => { if (window.feather) window.feather.replace(); }, [showForm, devis]);

  const columns = [
    { key: 'id', title: 'ID', width: '60px' },
    { key: 'casaDTO', title: 'Entreprise', render: (v) => v?.intituleCasa || '-', width: '150px' },
    { key: 'numeroBilanMensuel', title: 'N° BilanMensuel', width: '150px' },
    { key: 'dateCreation', title: 'Date création', type: 'datetime', width: '150px' },
    { key: 'dateExpiration', title: 'Expire le', type: 'date', width: '120px' },
    { key: 'montantTotal', title: 'Montant', type: 'currency', width: '120px' },
    { key: 'statut', title: 'Statut', width: '110px', render: (v) => {
        const colors = { BROUILLON: 'text-gray-500', ENVOYE: 'text-blue-600', ACCEPTE: 'text-green-600', REFUSE: 'text-red-500', CONVERTI: 'text-purple-600', EXPIRE: 'text-yellow-600' };
        return <span className={colors[v] || ''}>{v || '-'}</span>;
      }
    },
    { key: 'clientDTO', title: 'Client', width: '150px', render: (v) => v?.nomClient || v?.emailClient || '-' },
  ];

  const formFields = [
    { name: 'numeroBilanMensuel', label: 'N° BilanMensuel', type: 'text', required: true, placeholder: 'Ex: DEV-001' },
    { name: 'dateExpiration', label: 'Date expiration', type: 'date', required: true },
    { name: 'montantTotal', label: 'Montant total', type: 'number', required: true, step: '0.01', min: '0', placeholder: '0.00' },
    { name: 'statut', label: 'Statut', type: 'select', required: true, options: STATUTS.map(s => ({ value: s, label: s })) },
    { name: 'clientId', label: 'Client', type: 'select', required: true, options: clients.map(c => ({ value: c.id, label: c.nomClient || c.emailClient || `#${c.id}` })) },
  ];

  const handleCreate = () => {
    if (!casaId) { toast.warning('Sélectionnez une entreprise'); return; }
    setEditingBilanMensuel(null); setShowForm(true);
  };
  const handleEdit = (d) => { setEditingBilanMensuel(d); setShowForm(true); };
  const handleDelete = (d) => setConfirm({ open: true, item: d });

  const handleConfirmDelete = async () => {
    try {
      await apiService.deleteBilanMensuel(confirm.item.id);
      toast.success('BilanMensuel supprimé');
      loadBilanMensuel();
    } catch (error) {
      toast.error('Erreur lors de la suppression');
    } finally {
      setConfirm({ open: false, item: null });
    }
  };

  const handleFormSubmit = async (formData) => {
    try {
      const payload = {
        numeroBilanMensuel: formData.numeroBilanMensuel,
        dateExpiration: formData.dateExpiration ? new Date(formData.dateExpiration).toISOString() : null,
        montantTotal: parseFloat(formData.montantTotal) || 0,
        statut: formData.statut,
        clientDTO: formData.clientId ? { id: formData.clientId } : null,
        casaDTO: casa ? { id: casaId } : null,
      };
      if (editingBilanMensuel) {
        await apiService.updateBilanMensuel(editingBilanMensuel.id, payload);
        toast.success('BilanMensuel mis à jour');
      } else {
        await apiService.createBilanMensuel(payload);
        toast.success('BilanMensuel créé');
      }
      setShowForm(false);
      setEditingBilanMensuel(null);
      loadBilanMensuel();
    } catch (error) {
      toast.error("Erreur lors de l'enregistrement");
    }
  };

  const handleFormCancel = () => { setShowForm(false); setEditingBilanMensuel(null); };

  return (
    <div className="grid grid-cols-12 gap-6">
      {!casaId && <NoCasaWarning />}

      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Gestion des BilanMensuel</h2>
          <button onClick={handleCreate} className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto">
            <i data-feather="plus" className="w-4 h-4 mr-2"></i>Nouveau BilanMensuel
          </button>
        </div>
      </div>

      {showForm && (
        <div className="col-span-12">
          <Form
            title={editingBilanMensuel ? 'Modifier le devis' : 'Ajouter un devis'}
            fields={formFields}
            initialData={editingBilanMensuel ? {
              ...editingBilanMensuel,
              dateExpiration: editingBilanMensuel.dateExpiration?.split('T')[0] || '',
              clientId: editingBilanMensuel.clientDTO?.id || '',
            } : {}}
            onSubmit={handleFormSubmit}
            onCancel={handleFormCancel}
            submitText={editingBilanMensuel ? 'Mettre à jour' : 'Ajouter'}
          />
        </div>
      )}

      <ConfirmDialog
        isOpen={confirm.open}
        title="Supprimer le devis"
        message={`Êtes-vous sûr de vouloir supprimer le devis "${confirm.item?.numeroBilanMensuel}" ?`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirm({ open: false, item: null })}
      />

      <div className="col-span-12">
        <Table
          data={devis}
          columns={columns}
          loading={loading}
          title="Liste des devis"
          onEdit={handleEdit}
          onDelete={handleDelete}
          searchable={true}
          searchPlaceholder="Rechercher un devis..."
          emptyMessage="Aucun devis trouvé"
          pagination={true}
          pageSize={10}
        />
      </div>
    </div>
  );
};

export default BilanMensuel;
