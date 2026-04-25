import React, { useState, useEffect } from 'react';
import Table from '../components/Table';
import Form from '../components/Form';
import ConfirmDialog from '../components/ConfirmDialog';
import NoCasaWarning from '../components/NoCasaWarning';
import apiService from '../services/api';
import { useCasa } from '../hooks/useCasa';
import { useLoadByCasa } from '../hooks/useLoadByCasa';
import { useToast } from '../contexts/ToastContext';

const Categories = () => {
  const { casaId, casa } = useCasa();
  const { load } = useLoadByCasa();
  const toast = useToast();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingCategorie, setEditingCategorie] = useState(null);
  const [confirm, setConfirm] = useState({ open: false, item: null });

  const loadCategories = async () => {
    setLoading(true);
    try {
      const data = await load(
        () => apiService.getCategories(),
        (id) => apiService.getCategoriesByCasa(id)
      );
      setCategories(data);
    } catch (error) {
      toast.error('Impossible de charger les catégories');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadCategories(); }, [casaId]);
  useEffect(() => { if (window.feather) window.feather.replace(); }, [showForm, categories]);

  const columns = [
    { key: 'id', title: 'ID', width: '80px' },
    { key: 'codeCategorie', title: 'Code', width: '150px' },
    { key: 'designation', title: 'Désignation', width: '250px' },
    { key: 'casaDTO', title: 'Entreprise', width: '150px', render: (v) => v?.nom || '-' },
  ];

  const formFields = [
    { name: 'codeCategorie', label: 'Code catégorie', type: 'text', required: true, placeholder: 'Ex: CAT-001' },
    { name: 'designation', label: 'Désignation', type: 'text', required: true, placeholder: 'Entrez la désignation', fullWidth: true },
  ];

  const handleCreate = () => {
    if (!casaId) { toast.warning('Sélectionnez une entreprise avant de créer une catégorie'); return; }
    setEditingCategorie(null); setShowForm(true);
  };
  const handleEdit = (cat) => { setEditingCategorie(cat); setShowForm(true); };
  const handleDelete = (cat) => setConfirm({ open: true, item: cat });

  const handleConfirmDelete = async () => {
    try {
      await apiService.deleteCategorie(confirm.item.id);
      toast.success(`Catégorie "${confirm.item.designation}" supprimée`);
      loadCategories();
    } catch (error) {
      toast.error('Erreur lors de la suppression de la catégorie');
    } finally {
      setConfirm({ open: false, item: null });
    }
  };

  const handleFormSubmit = async (formData) => {
    try {
      const payload = { ...formData, casaDTO: casa ? { id: casaId } : null };
      if (editingCategorie) {
        await apiService.updateCategorie(editingCategorie.id, payload);
        toast.success('Catégorie mise à jour avec succès');
      } else {
        await apiService.createCategorie(payload);
        toast.success('Catégorie créée avec succès');
      }
      setShowForm(false);
      setEditingCategorie(null);
      loadCategories();
    } catch (error) {
      toast.error("Erreur lors de l'enregistrement de la catégorie");
    }
  };

  const handleFormCancel = () => { setShowForm(false); setEditingCategorie(null); };

  return (
    <div className="grid grid-cols-12 gap-6">
      {!casaId && <NoCasaWarning />}

      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Gestion des Catégories</h2>
          <button onClick={handleCreate} className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto">
            <i data-feather="plus" className="w-4 h-4 mr-2"></i>
            Nouvelle Catégorie
          </button>
        </div>
      </div>

      {showForm && (
        <div className="col-span-12">
          <Form
            title={editingCategorie ? 'Modifier la catégorie' : 'Ajouter une catégorie'}
            fields={formFields}
            initialData={editingCategorie || {}}
            onSubmit={handleFormSubmit}
            onCancel={handleFormCancel}
            submitText={editingCategorie ? 'Mettre à jour' : 'Ajouter'}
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
          onEdit={handleEdit}
          onDelete={handleDelete}
          searchable={true}
          searchPlaceholder="Rechercher une catégorie..."
          emptyMessage="Aucune catégorie trouvée"
          pagination={true}
          pageSize={10}
        />
      </div>
    </div>
  );
};

export default Categories;
