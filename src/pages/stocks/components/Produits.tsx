import { Plus } from 'lucide-react';
import Table from '../../../components/Table.tsx';
import Form from '../../../components/Form.tsx';
import ConfirmDialog from '../../../components/ConfirmDialog.tsx';
import NoCasaWarning from '../../../components/NoCasaWarning.tsx';
import { useCasa } from '../../../contexts/CasaContext.tsx';
import { useProduits } from '../hooks/useProduits';

  const Produits = () => {
    const { casaId } = useCasa();
    const {
      produits,
      loading,
      showForm,
      editingProduit,
      confirm,
      setConfirm,
      handleCreate,
      handleEdit,
      handleDelete,
      handleConfirmDelete,
      handleFormSubmit,
      handleFormCancel,
      formFields,
      showUniteForm,
      setShowUniteForm,
      newUnite,
      setNewUnite,
      creatingUnite,
      handleCreateUnite,
      UniteMesureForm,
    } = useProduits();

    const columns = [
      { key: 'id', title: 'ID', width: '80px' },
      { key: 'codeProduit', title: 'Code', width: '150px' },
      { key: 'libelle', title: 'Libellé', width: '250px' },
      { key: 'prixHt', title: 'Prix HT', width: '120px', render: (v: any) => `${v} €` },
      { key: 'typeProduit', title: 'Type', width: '120px' },
      { key: 'categorieDesignation', title: 'Catégorie', width: '150px' },
    ];

    return (
      <div className="grid grid-cols-12 gap-6">
        {!casaId && <NoCasaWarning />}

        <div className="col-span-12">
          <div className="intro-y flex items-center h-10">
            <h2 className="text-lg font-medium truncate mr-5">Gestion des Produits</h2>
            <button
              onClick={handleCreate}
              className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto inline-flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Nouveau Produit</span>
            </button>
          </div>
        </div>

        {showForm && (
          <div className="col-span-12">
            <Form
              title={editingProduit ? 'Modifier le produit' : 'Ajouter un produit'}
              fields={formFields}
              initialData={editingProduit || {}}
              onSubmit={handleFormSubmit}
              onCancel={handleFormCancel}
              submitText={editingProduit ? 'Mettre à jour' : 'Ajouter'}
            />
          </div>
        )}

        {showUniteForm && (
          <UniteMesureForm
            value={newUnite}
            loading={creatingUnite}
            onChange={setNewUnite}
            onSubmit={handleCreateUnite}
            onClose={() => setShowUniteForm(false)}
          />
        )}

        <ConfirmDialog
          isOpen={confirm.open}
          title="Supprimer le produit"
          message={`Êtes-vous sûr de vouloir supprimer "${confirm.item?.libelle}" ? Cette
          action est irréversible.`}
          onConfirm={handleConfirmDelete}
          onCancel={() => setConfirm({ open: false, item: null })}
        />

        <div className="col-span-12">
          <Table
            data={produits}
            columns={columns}
            loading={loading}
            title="Liste des produits"
            onEdit={handleEdit}
            onDelete={handleDelete}
            searchable={true}
            searchPlaceholder="Rechercher un produit..."
            emptyMessage="Aucun produit trouvé"
            pagination={true}
            pageSize={20}
          />
        </div>
      </div>
    );
  };

  export default Produits;