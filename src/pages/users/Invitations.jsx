import React, { useState, useEffect } from 'react';

const Invitations = () => {
  const { casaId, casa } = useCasa();
  const { load } = useLoadByCasa();
  const toast = useToast();
  const [invitations, setInvitations] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [confirm, setConfirm] = useState({ open: false, item: null });

  const loadInvitations = async () => {
    setLoading(true);
    try {
      const data = await load(() => apiService.getInvitations(), (id) => apiService.getInvitationsByCasa(id));
      setInvitations(data);
    } catch (error) { toast.error('Impossible de charger les invitations');
    } finally { setLoading(false); }
  };

  const loadRoles = async () => {
    try {
      const data = await load(() => apiService.getRoles(), (id) => []);
      setRoles(data);
    } catch (error) { toast.warning('Impossible de charger les rôles'); }
  };

  useEffect(() => { loadInvitations(); loadRoles(); }, [casaId]);
  useEffect(() => { if (window.feather) window.feather.replace(); }, [showForm, invitations]);

  const columns = [
    { key: 'id', title: 'ID', width: '60px' },
    { key: 'casa', title: 'Entreprise', render: (v) => v?.intituleCasa || '-', width: '150px' },
    { key: 'email', title: 'Email', width: '250px' },
    { key: 'token', title: 'Token', width: '200px', render: (v) => v ? (v.length > 20 ? v.substring(0, 20) + '...' : v) : '-' },
    { key: 'role', title: 'Rôle', width: '120px', render: (v) => v?.libelleRole || '-' },
    { key: 'accepte', title: 'Accepté', width: '90px', render: (v) => v ? 'Oui' : 'Non' },
    { key: 'expiration', title: 'Expiration', type: 'datetime', width: '160px' },
  ];

  const formFields = [
    { name: 'email', label: 'Email', type: 'email', required: true, placeholder: 'exemple@domaine.com', fullWidth: true },
    { name: 'roleId', label: 'Rôle', type: 'select', required: true, options: roles.map(r => ({ value: r.id, label: r.libelleRole })) },
  ];

  const handleCreate = () => {
    if (!casaId) { toast.warning('Sélectionnez une entreprise'); return; }
    setShowForm(true);
  };
  const handleDelete = (invitation) => setConfirm({ open: true, item: invitation });

  const handleConfirmDelete = async () => {
    try {
      await apiService.deleteInvitation(confirm.item.id);
      toast.success('Invitation supprimée');
      loadInvitations();
    } catch (error) { toast.error('Erreur');
    } finally { setConfirm({ open: false, item: null }); }
  };

  const handleFormSubmit = async (formData) => {
    try {
      const payload = {
        email: formData.email,
        role: { id: formData.roleId },
        casa: casa ? { id: casaId } : null,
      };
      await apiService.createInvitation(payload);
      toast.success('Invitation créée');
      setShowForm(false); loadInvitations();
    } catch (error) { toast.error("Erreur lors de l'enregistrement"); }
  };

  const handleFormCancel = () => setShowForm(false);

  return (
    <div className="grid grid-cols-12 gap-6">
      {!casaId && <NoCasaWarning />}
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Gestion des Invitations</h2>
          <button onClick={handleCreate} className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto">
            <i data-feather="plus" className="w-4 h-4 mr-2"></i>Nouvelle Invitation
          </button>
        </div>
      </div>
      {showForm && (
        <div className="col-span-12">
          <Form title="Ajouter une invitation" fields={formFields}
            initialData={{}}
            onSubmit={handleFormSubmit} onCancel={handleFormCancel} submitText="Ajouter" />
        </div>
      )}
      <ConfirmDialog isOpen={confirm.open} title="Supprimer l'invitation" message="Confirmer la suppression ?" onConfirm={handleConfirmDelete} onCancel={() => setConfirm({ open: false, item: null })} />
      <div className="col-span-12">
        <Table data={invitations} columns={columns} loading={loading} title="Liste des invitations" onDelete={handleDelete} searchable={true} searchPlaceholder="Rechercher..." emptyMessage="Aucune invitation" pagination={true} pageSize={10} />
      </div>
    </div>
  );
};

export default Invitations;
