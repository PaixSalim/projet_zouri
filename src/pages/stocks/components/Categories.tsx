import React from 'react';
import { Plus } from 'lucide-react';
import Table, { Column } from '../../../components/Table.tsx';
import Form from '../../../components/Form.tsx';
import ConfirmDialog from '../../../components/ConfirmDialog.tsx';
import { useCasa } from '../../../hooks/useCasa.ts';
import { useAuth } from '../../../contexts/AuthContext.tsx';
import { useCategories } from '../hooks/useCategories';
import type { CategorieDTO } from '../types/categorie';

const Categories: React.FC = () => {
  const { casaId } = useCasa();
  const { hasPermission } = useAuth();
  const canCreate = hasPermission('CATEGORIE_CREATE');
  const canUpdate = hasPermission('CATEGORIE_UPDATE');
  const canDelete = hasPermission('CATEGORIE_DELETE');
  const {
    categories,
    loading,
    showForm,
    editingCategorie,
    confirm,
    setConfirm,
    handleCreate,
    handleEdit,
    handleDelete,
    handleConfirmDelete,
    handleFormSubmit,
    handleFormCancel,
    formFields,
    errors,
  } = useCategories();

  const columns: Column<CategorieDTO>[] = [
    { key: 'id', title: 'ID', width: '70px' },
    { key: 'codeCategorie', title: 'Code', width: '200px' },
    { key: 'designation', title: 'Désignation', width: '300px' },
  ];

  return (
    <div className="grid grid-cols-12 gap-6">
      {casaId == null && (
        <div className="col-span-12 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          Sélectionnez une entreprise dans la barre supérieure pour gérer ses catégories.
        </div>
      )}

      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Gestion des Catégories</h2>
          {canCreate && (
            <button
              type="button"
              onClick={handleCreate}
              disabled={casaId == null}
              className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto inline-flex items-center gap-2 disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              <span>Nouvelle Catégorie</span>
            </button>
          )}
        </div>
      </div>

      {showForm && (
        <div className="col-span-12">
          <Form
            title={editingCategorie ? 'Modifier la catégorie' : 'Ajouter une catégorie'}
            fields={formFields}
            initialData={(editingCategorie || {}) as Record<string, unknown>}
            onSubmit={(data) => handleFormSubmit(data as unknown as Parameters<typeof handleFormSubmit>[0])}
            onCancel={handleFormCancel}
            submitText={editingCategorie ? 'Mettre à jour' : 'Ajouter'}
            errors={errors}
          />
        </div>
      )}

      <ConfirmDialog
        isOpen={confirm.open}
        title="Supprimer la catégorie"
        message={`Êtes-vous sûr de vouloir supprimer "${confirm.item?.designation}" ? Cette action est irréversible.`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirm({ open: false, item: null })}
      />

      <div className="col-span-12">
        <Table
          data={categories}
          columns={columns}
          loading={loading}
          title="Liste des catégories"
          onEdit={canUpdate ? handleEdit : undefined}
          onDelete={canDelete ? handleDelete : undefined}
          showActions={canUpdate || canDelete}
          searchable={true}
          searchPlaceholder="Rechercher une catégorie..."
          emptyMessage="Aucune catégorie trouvée"
          pagination={true}
          pageSize={20}
        />
      </div>
    </div>
  );
};

export default Categories;