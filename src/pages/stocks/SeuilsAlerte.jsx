import React, { useState, useEffect } from 'react';

const SeuilsAlerte = () => {
  const { casaId, casa } = useCasa();
  const { load } = useLoadByCasa();
  const toast = useToast();
  const [seuils, setSeuils] = useState([]);
  const [produits, setProduits] = useState([]);
  const [entrepots, setEntrepots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingSeuil, setEditingSeuil] = useState(null);
  const [confirm, setConfirm] = useState({ open: false, item: null });

  const loadSeuils = async () => {
    setLoading(true);
    try {
      const data = await load(() => apiService.getSeuils(), (id) => apiService.getSeuilsByCasa(id));
      setSeuils(data);
    } catch (error) {
      toast.error('Impossible de charger les seuils d\'alerte');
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

  useEffect(() => { loadSeuils(); loadProduits(); loadEntrepots(); }, [casaId]);
  useEffect(() => { if (window.feather) window.feather.replace(); }, [showForm, seuils]);

  const columns = [
    { key: 'id', title: 'ID', width: '60px' },
    { key: 'casaDTO', title: 'Entreprise', render: (v) => v?.intituleCasa || '-', width: '150px' },
    { key: 'produitDTO', title: 'Produit', width: '200px', render: (v) => v?.libelle || '-' },
    { key: 'entrepotDTO', title: 'Entrepôt', width: '150px', render: (v) => v?.nomEntrepot || 'Tous' },
    { key: 'seuilMinimum', title: 'Seuil min', width: '100px' },
    { key: 'seuilCritique', title: 'Seuil critique', width: '100px' },
    { key: 'notificationEmail', title: 'Notification', width: '100px', render: (v) => v ? 'Oui' : 'Non' },
  ];

  const formFields = [
    {
      name: 'produitDTO', label: 'Produit', type: 'select', required: true,
      options: produits.map(p => ({ value: p.id, label: `${p.libelle} (${p.codeProduit || ''})` })),
      // Le Form component renvoie la valeur sélectionnée, on la transforme en objet
    },
    {
      name: 'entrepotDTO', label: 'Entrepôt', type: 'select', required: false,
      options: [{ value: '', label: 'Tous les entrepôts' }, ...entrepots.map(e => ({ value: e.id, label: e.nomEntrepot }))],
    },
    { name: 'seuilMinimum', label: 'Seuil minimum', type: 'number', required: true, min: '0', placeholder: 'Ex: 10' },
    { name: 'seuilCritique', label: 'Seuil critique', type: 'number', required: true, min: '0', placeholder: 'Ex: 5' },
    { name: 'notificationEmail', label: 'Notification par email', type: 'checkbox' },
  ];

  const handleCreate = () => {
    if (!casaId) { toast.warning('Sélectionnez une entreprise'); return; }
    setEditingSeuil(null); setShowForm(true);
  };
  const handleEdit = (s) => { setEditingSeuil(s); setShowForm(true); };
  const handleDelete = (s) => setConfirm({ open: true, item: s });

  const handleConfirmDelete = async () => {
    try {
      await apiService.deleteSeuil(confirm.item.id);
      toast.success('Seuil d\'alerte supprimé');
      loadSeuils();
    } catch (error) {
      toast.error('Erreur lors de la suppression');
    } finally {
      setConfirm({ open: false, item: null });
    }
  };

  const handleFormSubmit = async (formData) => {
    try {
      const payload = {
        seuilMinimum: formData.seuilMinimum,
        seuilCritique: formData.seuilCritique,
        notificationEmail: formData.notificationEmail || false,
        produitDTO: formData.produitDTO ? { id: formData.produitDTO } : null,
        entrepotDTO: formData.entrepotDTO ? { id: formData.entrepotDTO } : null,
        casaDTO: casa ? { id: casaId } : null,
      };
      if (editingSeuil) {
        await apiService.updateSeuil(editingSeuil.id, payload);
        toast.success('Seuil mis à jour avec succès');
      } else {
        await apiService.createSeuil(payload);
        toast.success('Seuil d\'alerte créé avec succès');
      }
      setShowForm(false);
      setEditingSeuil(null);
      loadSeuils();
    } catch (error) {
      toast.error("Erreur lors de l'enregistrement");
    }
  };

  const handleFormCancel = () => { setShowForm(false); setEditingSeuil(null); };

  return (
    <div className="grid grid-cols-12 gap-6">
      {!casaId && <NoCasaWarning />}

      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Seuils d'Alerte de Stock</h2>
          <button onClick={handleCreate} className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto">
            <i data-feather="plus" className="w-4 h-4 mr-2"></i>
            Nouveau Seuil
          </button>
        </div>
      </div>

      {showForm && (
        <div className="col-span-12">
          <Form
            title={editingSeuil ? 'Modifier le seuil' : 'Ajouter un seuil d\'alerte'}
            fields={formFields}
            initialData={editingSeuil ? {
              ...editingSeuil,
              produitDTO: editingSeuil.produitDTO?.id || '',
              entrepotDTO: editingSeuil.entrepotDTO?.id || '',
            } : {}}
            onSubmit={handleFormSubmit}
            onCancel={handleFormCancel}
            submitText={editingSeuil ? 'Mettre à jour' : 'Ajouter'}
          />
        </div>
      )}

      <ConfirmDialog
        isOpen={confirm.open}
        title="Supprimer le seuil"
        message={`Êtes-vous sûr de vouloir supprimer ce seuil d'alerte ?`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirm({ open: false, item: null })}
      />

      <div className="col-span-12">
        <Table
          data={seuils}
          columns={columns}
          loading={loading}
          title="Liste des seuils d'alerte"
          onEdit={handleEdit}
          onDelete={handleDelete}
          searchable={true}
          searchPlaceholder="Rechercher..."
          emptyMessage="Aucun seuil d'alerte trouvé"
          pagination={true}
          pageSize={10}
        />
      </div>
    </div>
  );
};

export default SeuilsAlerte;
