import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import CategoryTree from './CategoryTree';
import Form from './Form';
import ConfirmDialog from './ConfirmDialog';
import { useCategories } from '../hooks/useCategories';

const Categories: React.FC = () => {
  const {
    categories,
    treeData,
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

  const [expandedNodes, setExpandedNodes] = useState<Set<number>>(new Set());

  const toggleNode = (id: number) => {
    setExpandedNodes((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  return (
    <div className="grid grid-cols-12 gap-6">
      {/* Header */}
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Gestion des Catégories</h2>
          <button
            onClick={handleCreate}
            className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto"
          >
            <Plus className="w-4 h-4 mr-2" />
            Nouvelle Catégorie
          </button>
        </div>
      </div>

      {/* Formulaire */}
      {showForm && (
        <div className="col-span-12">
          <Form
            title={editingCategorie ? 'Modifier la catégorie' : 'Ajouter une catégorie'}
            fields={formFields}
            initialData={(editingCategorie || { parentId: null }) as unknown as Record<string, unknown>}
            onSubmit={(data) => handleFormSubmit(data as unknown as Parameters<typeof handleFormSubmit>[0])}
            onCancel={handleFormCancel}
            submitText={editingCategorie ? 'Mettre à jour' : 'Ajouter'}
            errors={errors}
          />
        </div>
      )}

      {/* Dialogue de confirmation */}
      <ConfirmDialog
        isOpen={confirm.open}
        title="Supprimer la catégorie"
        message={`Êtes-vous sûr de vouloir supprimer "${confirm.item?.designation}" ? Cette action est irréversible.`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirm({ open: false, item: null })}
      />

      {/* Arborescence des catégories */}
      <div className="col-span-12">
        <div className="box p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium text-gray-700">Arborescence des catégories</h3>
            {loading && (
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-theme-1" />
            )}
          </div>

          {loading ? (
            <div className="text-center py-10">
              <p className="text-gray-500">Chargement des catégories...</p>
            </div>
          ) : treeData.length === 0 ? (
            <div className="text-center py-10 text-gray-500">
              <p>Aucune catégorie trouvée</p>
            </div>
          ) : (
            <CategoryTree
              categories={treeData}
              onEdit={handleEdit}
              onDelete={handleDelete}
              expandedNodes={expandedNodes}
              onToggleNode={toggleNode}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default Categories;